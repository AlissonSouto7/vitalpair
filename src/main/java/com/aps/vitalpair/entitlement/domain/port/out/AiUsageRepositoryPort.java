package com.aps.vitalpair.entitlement.domain.port.out;

import java.time.LocalDate;
import java.util.UUID;

import com.aps.vitalpair.entitlement.domain.model.AiUse;

/**
 * The monthly counter of paid AI calls. Each method commits on its own, whatever transaction
 * the caller is in: a reservation must be visible to a concurrent request before the model
 * call starts, and a release must survive the caller's rollback.
 */
public interface AiUsageRepositoryPort {

    /**
     * Adds one use when the count for this person, month and feature is below {@code limit}.
     *
     * @return whether the use was reserved; false means the allowance was already used
     */
    boolean tryReserve(UUID userId, LocalDate period, AiUse use, int limit);

    /** Gives back one use reserved earlier for the same person, month and feature. */
    void release(UUID userId, LocalDate period, AiUse use);
}
