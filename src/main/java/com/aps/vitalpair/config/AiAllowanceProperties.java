package com.aps.vitalpair.config;

import jakarta.validation.constraints.Min;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Monthly allowance of each paid AI feature, per person (prefix {@code vitalpair.ai.allowance}).
 *
 * <p>The defaults in {@code application.yaml} come from the price: at R$ 19,90 a month for the
 * pair, both members using every allowance in full still leave the subscription above cost.
 * The arithmetic is in {@code docs/features/premium.md}.
 */
@Validated
@ConfigurationProperties(prefix = "vitalpair.ai.allowance")
public record AiAllowanceProperties(
        @Min(1) int mealPlan, @Min(1) int workoutPlan, @Min(1) int mealSwap, @Min(1) int mealPhoto) {}
