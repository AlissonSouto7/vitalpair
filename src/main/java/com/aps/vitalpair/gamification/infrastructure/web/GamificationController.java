package com.aps.vitalpair.gamification.infrastructure.web;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aps.vitalpair.gamification.domain.port.in.GetBadgeCatalogUseCase;
import com.aps.vitalpair.gamification.domain.port.in.GetCompetitionUseCase;
import com.aps.vitalpair.gamification.domain.port.in.GetLevelUseCase;
import com.aps.vitalpair.gamification.domain.port.in.GetStreaksUseCase;
import com.aps.vitalpair.gamification.domain.port.in.GetUserBadgesUseCase;
import com.aps.vitalpair.shared.security.AuthenticatedUser;
import com.aps.vitalpair.shared.web.ApiResponse;
import com.aps.vitalpair.shared.web.StandardApiResponses;
import com.aps.vitalpair.user.domain.port.in.UserDayUseCase;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Gamification", description = "Streaks, the score against the partner, and badges.")
@RestController
@RequestMapping("/api/v1/gamification")
public class GamificationController {

    /**
     * How many closed weeks come back with the scoreboard.
     *
     * <p>Three months of them. Far enough back to show a run, short enough that the screen
     * does not need paging for something nobody scrolls.
     */
    private static final int HISTORY_WEEKS = 12;

    private final GetStreaksUseCase getStreaksUseCase;
    private final GetLevelUseCase getLevelUseCase;
    private final GetCompetitionUseCase getCompetitionUseCase;
    private final GetUserBadgesUseCase getUserBadgesUseCase;
    private final GetBadgeCatalogUseCase getBadgeCatalogUseCase;
    private final UserDayUseCase userDayUseCase;

    public GamificationController(
            GetStreaksUseCase getStreaksUseCase,
            GetLevelUseCase getLevelUseCase,
            GetCompetitionUseCase getCompetitionUseCase,
            GetUserBadgesUseCase getUserBadgesUseCase,
            GetBadgeCatalogUseCase getBadgeCatalogUseCase,
            UserDayUseCase userDayUseCase) {
        this.getStreaksUseCase = getStreaksUseCase;
        this.getLevelUseCase = getLevelUseCase;
        this.getCompetitionUseCase = getCompetitionUseCase;
        this.getUserBadgesUseCase = getUserBadgesUseCase;
        this.getBadgeCatalogUseCase = getBadgeCatalogUseCase;
        this.userDayUseCase = userDayUseCase;
    }

    @StandardApiResponses
    @Operation(
            summary = "The caller's streaks",
            description =
                    "Current and record streak per type (meals, activities). Only the first record of a type per day advances a streak. Each one also says whether it already counts today and whether today is the day it breaks, judged against the caller's own date rather than the device's.")
    @GetMapping("/streaks")
    public ResponseEntity<ApiResponse<List<StreakResponse>>> streaks(
            @AuthenticationPrincipal AuthenticatedUser principal) {
        // O dia da própria pessoa, lido uma vez: todas as sequências têm de ser julgadas
        // contra a mesma data, senão duas respostas da mesma chamada podem discordar.
        LocalDate today = userDayUseCase.today(principal.userId());
        List<StreakResponse> streaks = getStreaksUseCase.getStreaks(principal.userId()).stream()
                .map(streak -> StreakResponse.from(streak, today))
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(streaks));
    }

    @StandardApiResponses
    @Operation(
            summary = "The caller's level",
            description =
                    "Summed from the points ledger, which is append-only and keeps everything since the first log. Not from the season: a level is the effort somebody accumulated, and it must not reset when a season closes or when they change partner.")
    @GetMapping("/level")
    public ResponseEntity<ApiResponse<LevelResponse>> level(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ResponseEntity.ok(ApiResponse.ok(LevelResponse.from(getLevelUseCase.getLevel(principal.userId()))));
    }

    @StandardApiResponses
    @Operation(
            summary = "This week's scoreboard",
            description =
                    "Both members' points for the current week, Monday to Sunday, and the leader. A tie has no winner. Meals are worth 10 points, activities 15, every seventh consecutive day 50 more. The closed weeks come with it, most recent first, each already said from the caller's side as yours, theirs and WON/LOST/TIED.")
    @GetMapping("/competition")
    public ResponseEntity<ApiResponse<CompetitionResponse>> competition(
            @AuthenticationPrincipal AuthenticatedUser principal) {
        var score = getCompetitionUseCase.getCurrentCompetition(principal.userId());
        var history = getCompetitionUseCase.getHistory(principal.userId(), HISTORY_WEEKS);
        return ResponseEntity.ok(ApiResponse.ok(CompetitionResponse.from(score, history)));
    }

    @StandardApiResponses
    @Operation(
            summary = "Badges the caller has earned",
            description = "Each with the moment it was earned. Badges are awarded once and never revoked.")
    @GetMapping("/badges")
    public ResponseEntity<ApiResponse<List<EarnedBadgeResponse>>> badges(
            @AuthenticationPrincipal AuthenticatedUser principal) {
        List<EarnedBadgeResponse> badges = getUserBadgesUseCase.getUserBadges(principal.userId()).stream()
                .map(EarnedBadgeResponse::from)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(badges));
    }

    @StandardApiResponses
    @Operation(summary = "Every badge that exists", description = "The global catalogue, independent of the caller.")
    @GetMapping("/badges/catalog")
    public ResponseEntity<ApiResponse<List<BadgeResponse>>> badgeCatalog() {
        List<BadgeResponse> catalog = getBadgeCatalogUseCase.getCatalog().stream()
                .map(BadgeResponse::from)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(catalog));
    }
}
