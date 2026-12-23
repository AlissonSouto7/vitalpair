package com.aps.vitalpair.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.autoconfigure.validation.ValidationAutoConfiguration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;

/**
 * A limit of 0 would break the reservation, whose first insert of the month writes 1 without
 * consulting the limit. The application has to refuse to start with one, not discover it on
 * the first paid call.
 */
class AiAllowancePropertiesTest {

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(ValidationAutoConfiguration.class))
            .withUserConfiguration(Enable.class);

    @Test
    void theShippedShapeOfLimitsStarts() {
        runner.withPropertyValues(limits(5))
                .run(context -> assertThat(context).hasNotFailed().hasSingleBean(AiAllowanceProperties.class));
    }

    @Test
    void aLimitOfZeroStopsTheApplicationFromStarting() {
        runner.withPropertyValues(limits(0))
                .run(context -> assertThat(context).hasFailed().getFailure().hasStackTraceContaining("mealPhoto"));
    }

    private static String[] limits(int photo) {
        return new String[] {
            "vitalpair.ai.allowance.meal-plan=5",
            "vitalpair.ai.allowance.workout-plan=5",
            "vitalpair.ai.allowance.meal-swap=30",
            "vitalpair.ai.allowance.meal-photo=" + photo
        };
    }

    @Configuration
    @EnableConfigurationProperties(AiAllowanceProperties.class)
    static class Enable {}
}
