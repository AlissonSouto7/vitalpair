package com.aps.vitalpair.entitlement.application.service;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;
import java.util.function.Supplier;

import org.springframework.stereotype.Service;

import com.aps.vitalpair.config.AiAllowanceProperties;
import com.aps.vitalpair.entitlement.domain.exception.AiAllowanceUsedException;
import com.aps.vitalpair.entitlement.domain.model.AiUse;
import com.aps.vitalpair.entitlement.domain.port.in.AiAllowanceUseCase;
import com.aps.vitalpair.entitlement.domain.port.out.AiUsageRepositoryPort;
import com.aps.vitalpair.shared.exception.ResourceNotFoundException;
import com.aps.vitalpair.user.domain.port.out.UserRepositoryPort;

/**
 * Applies the rule in {@link AiAllowanceUseCase}: one use reserved before the call, given back
 * when the call fails.
 *
 * <p>The month is the person's calendar month, in their own zone, so the allowance comes back
 * at midnight on the first where they live, not at 21:00 the day before as it would in UTC.
 *
 * <p>A failed call gives the use back because the person got nothing for it. That includes a
 * failure after the model answered (an answer that does not parse): the money is spent either
 * way, and charging the person for our parse error would be charging them for our bug.
 */
@Service
public class AiAllowanceService implements AiAllowanceUseCase {

    private final AiUsageRepositoryPort usageRepository;
    private final UserRepositoryPort userRepository;
    private final AiAllowanceProperties limits;
    private final Clock clock;

    public AiAllowanceService(
            AiUsageRepositoryPort usageRepository,
            UserRepositoryPort userRepository,
            AiAllowanceProperties limits,
            Clock clock) {
        this.usageRepository = usageRepository;
        this.userRepository = userRepository;
        this.limits = limits;
        this.clock = clock;
    }

    @Override
    public <T> T spend(UUID userId, AiUse use, Supplier<T> call) {
        ZoneId zone = userRepository
                .findById(userId)
                .orElseThrow(() -> ResourceNotFoundException.of("Usuário", userId))
                .zone();
        LocalDate period = LocalDate.now(clock.withZone(zone)).withDayOfMonth(1);
        int limit = limitOf(use);

        if (!usageRepository.tryReserve(userId, period, use, limit)) {
            LocalDate resetsOn = period.plusMonths(1);
            long wait = Duration.between(
                            clock.instant(), resetsOn.atStartOfDay(zone).toInstant())
                    .toSeconds();
            throw new AiAllowanceUsedException(use, limit, resetsOn, Math.max(1, wait));
        }

        try {
            return call.get();
        } catch (RuntimeException e) {
            // The period reserved, not today's: a call that started on the 31st and failed
            // after midnight gives back the use it took, not one from the new month.
            usageRepository.release(userId, period, use);
            throw e;
        }
    }

    private int limitOf(AiUse use) {
        return switch (use) {
            case MEAL_PLAN -> limits.mealPlan();
            case WORKOUT_PLAN -> limits.workoutPlan();
            case MEAL_SWAP -> limits.mealSwap();
            case MEAL_PHOTO -> limits.mealPhoto();
        };
    }
}
