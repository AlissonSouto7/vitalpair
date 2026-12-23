package com.aps.vitalpair.entitlement.domain.exception;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import com.aps.vitalpair.entitlement.domain.model.AiUse;

/**
 * The person has the plan and has used this month's allowance of one AI feature.
 *
 * <p>Mapped to HTTP 429 with {@code Retry-After} set to the start of the next month: not 402,
 * which says "this needs a plan" to someone who already pays. The message is what the person
 * sees, and it says when the allowance comes back. The wait is computed where the clock is,
 * so the web layer needs none.
 */
public class AiAllowanceUsedException extends RuntimeException {

    private static final DateTimeFormatter DAY_MONTH = DateTimeFormatter.ofPattern("dd/MM");

    private final long retryAfterSeconds;

    public AiAllowanceUsedException(AiUse use, int limit, LocalDate resetsOn, long retryAfterSeconds) {
        // Worded so no article or participle has to agree with the noun: "fotos" and "trocas"
        // are feminine, "cardápios" and "treinos" are not.
        super("Chegou ao limite do mês: " + limit + " " + use.pluralLabel() + ". Libera de novo em "
                + resetsOn.format(DAY_MONTH) + ".");
        this.retryAfterSeconds = retryAfterSeconds;
    }

    /** Seconds until midnight on the first of next month in the person's zone, at least 1. */
    public long retryAfterSeconds() {
        return retryAfterSeconds;
    }
}
