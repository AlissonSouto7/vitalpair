package com.aps.vitalpair.mealvision.application.service;

import org.springframework.stereotype.Service;

import com.aps.vitalpair.entitlement.domain.model.AiUse;
import com.aps.vitalpair.entitlement.domain.port.in.AiAllowanceUseCase;
import com.aps.vitalpair.entitlement.domain.port.in.AiEntitlementUseCase;
import com.aps.vitalpair.mealvision.domain.model.MealPhotoAnalysis;
import com.aps.vitalpair.mealvision.domain.port.in.AnalyzeMealPhotoUseCase;
import com.aps.vitalpair.mealvision.domain.port.out.MealPhotoAnalyzerPort;

/**
 * Orchestrates the photo analysis use case: checks that the person may use it, counts the use
 * against the month's allowance, then delegates to the model port. Nothing else is persisted.
 */
@Service
public class MealVisionService implements AnalyzeMealPhotoUseCase {

    private final MealPhotoAnalyzerPort analyzer;
    private final AiEntitlementUseCase aiEntitlement;
    private final AiAllowanceUseCase aiAllowance;

    public MealVisionService(
            MealPhotoAnalyzerPort analyzer, AiEntitlementUseCase aiEntitlement, AiAllowanceUseCase aiAllowance) {
        this.analyzer = analyzer;
        this.aiEntitlement = aiEntitlement;
        this.aiAllowance = aiAllowance;
    }

    @Override
    public MealPhotoAnalysis analyze(Command command) {
        // Before the image is even looked at: a person without the plan should hear about
        // the plan, not about their allowance.
        aiEntitlement.requireAiAccess(command.userId());
        return aiAllowance.spend(
                command.userId(), AiUse.MEAL_PHOTO, () -> analyzer.analyze(command.imageBase64(), command.mediaType()));
    }
}
