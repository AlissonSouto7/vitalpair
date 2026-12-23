package com.aps.vitalpair.entitlement.application.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.aps.vitalpair.config.AiAllowanceProperties;
import com.aps.vitalpair.entitlement.domain.exception.AiAllowanceUsedException;
import com.aps.vitalpair.entitlement.domain.model.AiUse;
import com.aps.vitalpair.entitlement.domain.port.out.AiUsageRepositoryPort;
import com.aps.vitalpair.user.domain.model.User;
import com.aps.vitalpair.user.domain.port.out.UserRepositoryPort;

/**
 * The month of the allowance is the person's month. The integration test runs at whatever
 * moment the build runs; these pin the clock at the edges, where a UTC month and a Brazilian
 * one disagree for three hours every month.
 */
@ExtendWith(MockitoExtension.class)
class AiAllowanceServiceTest {

    private static final ZoneId SAO_PAULO = ZoneId.of("America/Sao_Paulo");

    /** 23:30 on 31 December in São Paulo, already 1 January in UTC. */
    private static final Instant NEW_YEARS_EVE_LATE = Instant.parse("2027-01-01T02:30:00Z");

    private static final AiAllowanceProperties LIMITS = new AiAllowanceProperties(5, 5, 30, 60);

    @Mock
    private AiUsageRepositoryPort usage;

    @Mock
    private UserRepositoryPort users;

    private final UUID userId = UUID.randomUUID();

    @Test
    void theMonthIsTheOneWhereThePersonLivesNotUtcs() {
        givenUserIn(SAO_PAULO);
        when(usage.tryReserve(any(), any(), any(), anyInt())).thenReturn(true);

        service(NEW_YEARS_EVE_LATE).spend(userId, AiUse.MEAL_PHOTO, () -> "ok");

        verify(usage).tryReserve(userId, LocalDate.of(2026, 12, 1), AiUse.MEAL_PHOTO, 60);
    }

    @Test
    void eachFeatureIsCheckedAgainstItsOwnLimit() {
        givenUserIn(SAO_PAULO);
        when(usage.tryReserve(any(), any(), any(), anyInt())).thenReturn(true);
        AiAllowanceService service = service(NEW_YEARS_EVE_LATE);

        service.spend(userId, AiUse.MEAL_PLAN, () -> "ok");
        service.spend(userId, AiUse.MEAL_SWAP, () -> "ok");

        verify(usage).tryReserve(userId, LocalDate.of(2026, 12, 1), AiUse.MEAL_PLAN, 5);
        verify(usage).tryReserve(userId, LocalDate.of(2026, 12, 1), AiUse.MEAL_SWAP, 30);
    }

    @Test
    void aUsedAllowanceSaysWhenItComesBackAndNeverCallsTheModel() {
        givenUserIn(SAO_PAULO);
        when(usage.tryReserve(any(), any(), any(), anyInt())).thenReturn(false);
        Runnable model = mock(Runnable.class);

        assertThatThrownBy(() -> service(NEW_YEARS_EVE_LATE).spend(userId, AiUse.MEAL_PHOTO, () -> {
                    model.run();
                    return "never";
                }))
                .isInstanceOf(AiAllowanceUsedException.class)
                .hasMessage("Chegou ao limite do mês: 60 fotos de prato. Libera de novo em 01/01.")
                .satisfies(e -> assertThat(((AiAllowanceUsedException) e).retryAfterSeconds())
                        .as("30 minutes to midnight on 1 January in São Paulo")
                        .isEqualTo(30 * 60));
        verify(model, never()).run();
    }

    @Test
    void aFailedCallGivesBackTheUseOfTheMonthItWasTakenFrom() {
        givenUserIn(SAO_PAULO);
        when(usage.tryReserve(any(), any(), any(), anyInt())).thenReturn(true);
        IllegalStateException failure = new IllegalStateException("model down");

        assertThatThrownBy(() -> service(NEW_YEARS_EVE_LATE).spend(userId, AiUse.WORKOUT_PLAN, () -> {
                    throw failure;
                }))
                .isSameAs(failure);
        verify(usage).release(userId, LocalDate.of(2026, 12, 1), AiUse.WORKOUT_PLAN);
    }

    @Test
    void aSuccessfulCallKeepsTheUse() {
        givenUserIn(SAO_PAULO);
        when(usage.tryReserve(any(), any(), any(), anyInt())).thenReturn(true);

        assertThat(service(NEW_YEARS_EVE_LATE).spend(userId, AiUse.MEAL_PLAN, () -> "plan"))
                .isEqualTo("plan");
        verify(usage, never()).release(any(), any(), any());
    }

    private AiAllowanceService service(Instant now) {
        return new AiAllowanceService(usage, users, LIMITS, Clock.fixed(now, ZoneOffset.UTC));
    }

    private void givenUserIn(ZoneId zone) {
        User user = mock(User.class);
        when(user.zone()).thenReturn(zone);
        when(users.findById(userId)).thenReturn(Optional.of(user));
    }
}
