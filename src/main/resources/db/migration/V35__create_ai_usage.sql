-- How many times each person used each paid AI feature in a calendar month.
--
-- WHY: every paid feature is a call to the model that costs money, and the hourly rate limit
-- alone let one account spend about R$ 106 a day (measured against the limits in
-- RateLimitFilter and the price per call on 2026-12-23). The plan covers the pair for a fixed
-- monthly price, so the monthly use of each person needs a ceiling the price can carry.
--
-- WHY user_id AND NO tenant_id: the allowance belongs to the person, not to the pair. Joining
-- or leaving a pair must neither reset it nor move it, so the row is keyed by the person alone
-- and stays out of the tenant migration list.
--
-- WHY A COUNTER AND NOT ONE ROW PER CALL: the reservation is a single conditional upsert
-- (increment only while below the limit), which is what makes two simultaneous requests
-- unable to pass the limit together. A row per call would need a lock or a count-then-insert.
CREATE TABLE ai_usage (
    user_id UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,

    -- First day of the month, in the person's own zone.
    period  DATE        NOT NULL,

    -- MEAL_PLAN, WORKOUT_PLAN, MEAL_SWAP or MEAL_PHOTO (AiUse in the entitlement feature).
    kind    VARCHAR(32) NOT NULL,

    used    INTEGER     NOT NULL CHECK (used >= 0),

    PRIMARY KEY (user_id, period, kind)
);

COMMENT ON TABLE ai_usage IS
    'Paid AI calls per person, month and feature. The reservation increments only while below the limit.';
