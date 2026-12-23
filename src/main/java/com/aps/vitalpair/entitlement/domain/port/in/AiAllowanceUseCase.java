package com.aps.vitalpair.entitlement.domain.port.in;

import java.util.UUID;
import java.util.function.Supplier;

import com.aps.vitalpair.entitlement.domain.exception.AiAllowanceUsedException;
import com.aps.vitalpair.entitlement.domain.model.AiUse;

/**
 * The monthly allowance of each paid AI feature, per person.
 *
 * <p>The plan has a fixed price and covers both members of a pair, so what one person can
 * spend on the model in a month needs a ceiling. Access (who has the plan) stays in
 * {@link AiEntitlementUseCase}; this only counts.
 */
public interface AiAllowanceUseCase {

    /**
     * Reserves one use of {@code use} for this month, runs {@code call}, and gives the use back
     * when the call throws.
     *
     * <p>Wrap only the call to the model, after the access check and after every validation
     * that can refuse the request, so a refusal never costs the person a use. The reservation
     * is committed before the call starts: two requests at once cannot both take the last use.
     *
     * @throws AiAllowanceUsedException when this month's allowance is already used, before
     *     {@code call} runs
     */
    <T> T spend(UUID userId, AiUse use, Supplier<T> call);
}
