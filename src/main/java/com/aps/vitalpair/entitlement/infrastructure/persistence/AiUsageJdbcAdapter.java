package com.aps.vitalpair.entitlement.infrastructure.persistence;

import java.time.LocalDate;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.aps.vitalpair.entitlement.domain.model.AiUse;
import com.aps.vitalpair.entitlement.domain.port.out.AiUsageRepositoryPort;

/**
 * The {@code ai_usage} counter in plain SQL, because the reservation is one statement JPA has
 * no way to say: insert or increment, but only while below the limit, and report whether it
 * happened.
 *
 * <p>Postgres locks the row for the conflicting update and re-checks the {@code WHERE} against
 * the latest committed value, so two reservations racing for the last use see each other and
 * only one returns a row. {@code REQUIRES_NEW} commits each statement on its own: the meal and
 * workout services call this from inside their own transaction, which stays open for the whole
 * model call.
 */
@Component
public class AiUsageJdbcAdapter implements AiUsageRepositoryPort {

    private static final String RESERVE =
            """
            INSERT INTO ai_usage (user_id, period, kind, used) VALUES (?, ?, ?, 1)
            ON CONFLICT (user_id, period, kind)
            DO UPDATE SET used = ai_usage.used + 1 WHERE ai_usage.used < ?
            RETURNING used
            """;

    private static final String RELEASE =
            """
            UPDATE ai_usage SET used = used - 1
            WHERE user_id = ? AND period = ? AND kind = ? AND used > 0
            """;

    private final JdbcTemplate jdbc;

    public AiUsageJdbcAdapter(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public boolean tryReserve(UUID userId, LocalDate period, AiUse use, int limit) {
        // The first insert of the month writes 1 without consulting the limit, which is why the
        // limit is at least 1 (AiAllowanceProperties refuses to start otherwise).
        return !jdbc.queryForList(RESERVE, Integer.class, userId, period, use.name(), limit)
                .isEmpty();
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void release(UUID userId, LocalDate period, AiUse use) {
        jdbc.update(RELEASE, userId, period, use.name());
    }
}
