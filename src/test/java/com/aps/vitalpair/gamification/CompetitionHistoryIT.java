package com.aps.vitalpair.gamification;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

import com.aps.vitalpair.support.AbstractIntegrationTest;
import com.fasterxml.jackson.databind.JsonNode;

/**
 * The closed weeks that come with the scoreboard.
 *
 * <p>The stored row holds positions in the pair, not people, so the defect worth guarding
 * against is one partner reading the other's score as their own. Both sides are asked for
 * the same week and must see it mirrored.
 */
class CompetitionHistoryIT extends AbstractIntegrationTest {

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    @DisplayName("a closed week reaches both partners, each from their own side")
    void aClosedWeekReachesBothPartnersFromTheirOwnSide() {
        Session inviter = register("Inviter");
        Session joiner = pairUp(inviter, register("Joiner"));
        LocalDate lastWeek = thisMonday().minusWeeks(1);
        closeWeek(inviter, lastWeek, 120, 80);

        JsonNode mine = history(inviter);
        assertThat(mine).hasSize(1);
        assertThat(mine.get(0).path("weekStart").asText()).isEqualTo(lastWeek.toString());
        assertThat(mine.get(0).path("yours").asInt()).isEqualTo(120);
        assertThat(mine.get(0).path("theirs").asInt()).isEqualTo(80);
        assertThat(mine.get(0).path("outcome").asText()).isEqualTo("WON");

        JsonNode theirs = history(joiner);
        assertThat(theirs).hasSize(1);
        assertThat(theirs.get(0).path("yours").asInt()).isEqualTo(80);
        assertThat(theirs.get(0).path("theirs").asInt()).isEqualTo(120);
        assertThat(theirs.get(0).path("outcome").asText()).isEqualTo("LOST");
    }

    @Test
    @DisplayName("the history stops at twelve weeks, most recent first")
    void theHistoryStopsAtTwelveWeeks() {
        Session inviter = register("Veteran");
        pairUp(inviter, register("Partner"));
        LocalDate monday = thisMonday();
        for (int week = 1; week <= 14; week++) {
            closeWeek(inviter, monday.minusWeeks(week), 10, 10);
        }

        JsonNode weeks = history(inviter);

        assertThat(weeks).hasSize(12);
        assertThat(weeks.get(0).path("weekStart").asText())
                .isEqualTo(monday.minusWeeks(1).toString());
        assertThat(weeks.get(11).path("weekStart").asText())
                .isEqualTo(monday.minusWeeks(12).toString());
    }

    @Test
    @DisplayName("somebody without a closed week gets an empty list, not a missing field")
    void nobodyGetsAMissingField() {
        JsonNode weeks = history(register("Fresh"));

        assertThat(weeks.isArray()).isTrue();
        assertThat(weeks).isEmpty();
    }

    private JsonNode history(Session session) {
        return data(httpGet("/api/v1/gamification/competition", session)).path("history");
    }

    private LocalDate thisMonday() {
        return LocalDate.now(ZoneId.of("America/Sao_Paulo")).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    }

    private void closeWeek(Session member, LocalDate weekStart, int user1Score, int user2Score) {
        jdbc.update(
                "insert into competition_scores (id, tenant_id, week_start, user1_score, user2_score)"
                        + " select gen_random_uuid(), tenant_id, ?, ?, ? from users where id = ?",
                weekStart,
                user1Score,
                user2Score,
                member.userId());
    }
}
