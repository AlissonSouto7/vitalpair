package com.aps.vitalpair.entitlement.domain.model;

/**
 * The paid AI features, one per call that costs money. Each has its own monthly allowance,
 * because their prices differ by an order of magnitude: a weekly meal plan costs about as
 * much as six photos.
 *
 * <p>The names are stored in {@code ai_usage.kind}; renaming one orphans its rows.
 */
public enum AiUse {
    MEAL_PLAN("cardápios"),
    WORKOUT_PLAN("treinos"),
    MEAL_SWAP("trocas de refeição"),
    MEAL_PHOTO("fotos de prato");

    private final String pluralLabel;

    AiUse(String pluralLabel) {
        this.pluralLabel = pluralLabel;
    }

    /** How the person reads it in the message that says the allowance is used up. */
    public String pluralLabel() {
        return pluralLabel;
    }
}
