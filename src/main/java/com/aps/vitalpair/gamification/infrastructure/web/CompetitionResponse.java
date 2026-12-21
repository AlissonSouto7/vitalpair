package com.aps.vitalpair.gamification.infrastructure.web;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import com.aps.vitalpair.gamification.application.dto.WeekResult;
import com.aps.vitalpair.gamification.domain.model.CompetitionScore;

/**
 * The scoreboard: this week as it has always been returned, plus the weeks already closed.
 *
 * <p>The current week keeps {@code user1Score} and {@code user2Score} because clients read
 * them today and the field names are the contract. The history does not repeat that mistake:
 * each closed week says {@code yours} and {@code theirs}, decided on the server, so a screen
 * cannot show the two numbers the wrong way round.
 */
public record CompetitionResponse(
        LocalDate weekStart, int user1Score, int user2Score, UUID winnerId, List<WeekRow> history) {

    /**
     * A closed week, from the caller's side.
     *
     * @param outcome WON, LOST or TIED. A word rather than an id, so nothing has to be
     *     compared on the client to know how the week went.
     */
    public record WeekRow(LocalDate weekStart, int yours, int theirs, String outcome) {}

    public static CompetitionResponse from(CompetitionScore score, List<WeekResult> history) {
        return new CompetitionResponse(
                score.getWeekStart(),
                score.getUser1Score(),
                score.getUser2Score(),
                score.getWinnerId(),
                history.stream()
                        .map(w -> new WeekRow(
                                w.weekStart(),
                                w.yours(),
                                w.theirs(),
                                w.outcome().name()))
                        .toList());
    }
}
