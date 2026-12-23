package com.aps.vitalpair.entitlement;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.post;
import static com.github.tomakehurst.wiremock.client.WireMock.urlPathEqualTo;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;

import com.aps.vitalpair.config.AiAllowanceProperties;
import com.aps.vitalpair.entitlement.domain.exception.AiAllowanceUsedException;
import com.aps.vitalpair.entitlement.domain.model.AiUse;
import com.aps.vitalpair.entitlement.domain.port.in.AiAllowanceUseCase;
import com.aps.vitalpair.support.AbstractIntegrationTest;
import com.aps.vitalpair.support.WireMockSupport;
import com.aps.vitalpair.user.domain.model.Goal;

/**
 * The monthly allowance of the paid AI features, against the real database and a stubbed
 * Anthropic.
 *
 * <p>What it has to prove is money: a person past the allowance reaches nothing paid, a
 * failed call does not cost the person a use, and two requests at once cannot both take the
 * last one. The allowance is filled by writing the counter directly, so a test of the
 * sixtieth photo does not have to send fifty-nine first.
 */
class AiAllowanceIT extends AbstractIntegrationTest {

    private static final String MESSAGES = WireMockSupport.ANTHROPIC_PREFIX + "/v1/messages";
    private static final String TINY_IMAGE = "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA==";

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private AiAllowanceProperties limits;

    @Autowired
    private AiAllowanceUseCase allowance;

    @Test
    void aPersonWhoUsedTheMonthsPhotosIsRefusedBeforeAnythingIsSent() {
        Session user = premium("Spent");
        setUsed(user, AiUse.MEAL_PHOTO, limits.mealPhoto());

        ResponseEntity<String> response = sendPhoto(user);

        assertThat(response.getStatusCode()).as(response.getBody()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
        assertThat(body(response).path("message").asText())
                .contains(limits.mealPhoto() + " fotos de prato")
                .contains("Libera de novo em " + firstOfNextMonth(user));
        long retryAfter = Long.parseLong(response.getHeaders().getFirst(HttpHeaders.RETRY_AFTER));
        assertThat(retryAfter).as("seconds until the next month").isPositive().isLessThanOrEqualTo(31L * 24 * 3600);
        assertThat(WireMockSupport.server().getAllServeEvents())
                .as("nothing should have been sent to the paid API")
                .isEmpty();
    }

    @Test
    void theLastUseOfTheMonthIsServedAndCounted() {
        Session user = premium("LastOne");
        setUsed(user, AiUse.MEAL_PHOTO, limits.mealPhoto() - 1);
        stubFixture("anthropic/meal-photo.json");

        assertThat(sendPhoto(user).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(used(user, AiUse.MEAL_PHOTO)).isEqualTo(limits.mealPhoto());
        assertThat(sendPhoto(user).getStatusCode()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
    }

    @Test
    void eachFeatureHasItsOwnAllowance() {
        Session user = premium("Separate");
        setUsed(user, AiUse.MEAL_PHOTO, limits.mealPhoto());
        stubFixture("anthropic/workout-week.json");

        ResponseEntity<String> workout = httpPost("/api/v1/workout-plan/generate", null, user);

        assertThat(workout.getStatusCode()).as(workout.getBody()).isEqualTo(HttpStatus.OK);
        assertThat(used(user, AiUse.WORKOUT_PLAN)).isEqualTo(1);
    }

    @Test
    void aFailedCallGivesTheUseBack() {
        Session user = premium("Unlucky");
        WireMockSupport.server()
                .stubFor(post(urlPathEqualTo(MESSAGES)).willReturn(aResponse().withStatus(529)));

        ResponseEntity<String> response = httpPost("/api/v1/workout-plan/generate", null, user);

        assertThat(response.getStatusCode().is5xxServerError())
                .as(response.getBody())
                .isTrue();
        assertThat(used(user, AiUse.WORKOUT_PLAN))
                .as("the person got nothing for it")
                .isZero();
    }

    @Test
    void aRequestTheServiceRefusesCostsNoUse() {
        // A premium account with no profile: the meal plan refuses for the missing calorie
        // target, before the model is called, and the refusal must not count.
        Session user = register("NoProfile");
        grantPremium(user);

        ResponseEntity<String> response = httpPost("/api/v1/meal-plan/generate", null, user);

        assertThat(response.getStatusCode().is4xxClientError())
                .as(response.getBody())
                .isTrue();
        assertThat(used(user, AiUse.MEAL_PLAN)).isZero();
    }

    /**
     * Two requests for the last use, the second fired from inside the first while the model
     * call is still running. Deterministic, unlike two threads racing: if the reservation
     * were not committed before the call, or not conditional, the inner one would pass.
     */
    @Test
    void aSecondRequestDuringTheFirstCannotTakeTheLastUse() {
        Session user = premium("Racer");
        setUsed(user, AiUse.MEAL_SWAP, limits.mealSwap() - 1);

        String outer = allowance.spend(user.userId(), AiUse.MEAL_SWAP, () -> {
            assertThatThrownBy(() -> allowance.spend(user.userId(), AiUse.MEAL_SWAP, () -> "inner"))
                    .isInstanceOf(AiAllowanceUsedException.class);
            return "outer";
        });

        assertThat(outer).isEqualTo("outer");
        assertThat(used(user, AiUse.MEAL_SWAP)).isEqualTo(limits.mealSwap());
    }

    /**
     * The same race with real threads: eight requests released at once for the one use left.
     * Complements the deterministic test above, which proves the order of commit and call;
     * this one proves the database statement itself under contention.
     */
    @Test
    void eightSimultaneousRequestsForTheLastUseLetExactlyOneThrough() throws Exception {
        Session user = premium("Crowd");
        setUsed(user, AiUse.MEAL_SWAP, limits.mealSwap() - 1);
        int requests = 8;
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger served = new AtomicInteger();
        AtomicInteger refused = new AtomicInteger();
        ExecutorService pool = Executors.newFixedThreadPool(requests);
        try {
            List<Future<?>> done = new ArrayList<>();
            for (int i = 0; i < requests; i++) {
                done.add(pool.submit(() -> {
                    start.await();
                    try {
                        allowance.spend(user.userId(), AiUse.MEAL_SWAP, served::incrementAndGet);
                    } catch (AiAllowanceUsedException e) {
                        refused.incrementAndGet();
                    }
                    return null;
                }));
            }
            start.countDown();
            for (Future<?> f : done) {
                f.get(30, TimeUnit.SECONDS);
            }
        } finally {
            pool.shutdownNow();
        }

        assertThat(served.get()).as("served").isEqualTo(1);
        assertThat(refused.get()).as("refused").isEqualTo(requests - 1);
        assertThat(used(user, AiUse.MEAL_SWAP)).isEqualTo(limits.mealSwap());
    }

    @Test
    void joiningAPairNeitherResetsNorMovesTheAllowance() {
        Session payer = premium("Payer");
        Session partner = register("Partner");
        setUsed(payer, AiUse.MEAL_PHOTO, limits.mealPhoto());

        pairUp(payer, partner);
        Session payerPaired = login(payer.email(), PASSWORD);

        assertThat(sendPhoto(payerPaired).getStatusCode()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
        assertThat(used(partner, AiUse.MEAL_PHOTO))
                .as("the partner starts at zero")
                .isZero();
    }

    private Session premium(String name) {
        Session session = register(name);
        completeProfile(session, Goal.LOSE_WEIGHT);
        grantPremium(session);
        return session;
    }

    private ResponseEntity<String> sendPhoto(Session user) {
        return httpPost("/api/v1/nutrition/photo", Map.of("imageBase64", TINY_IMAGE, "mediaType", "image/jpeg"), user);
    }

    private void stubFixture(String file) {
        WireMockSupport.server()
                .stubFor(post(urlPathEqualTo(MESSAGES))
                        .willReturn(aResponse()
                                .withStatus(200)
                                .withHeader("Content-Type", "application/json")
                                .withBodyFile(file)));
    }

    private ZoneId zoneOf(Session user) {
        return ZoneId.of(jdbc.queryForObject("select time_zone from users where id = ?", String.class, user.userId()));
    }

    private LocalDate period(Session user) {
        return LocalDate.now(zoneOf(user)).withDayOfMonth(1);
    }

    private String firstOfNextMonth(Session user) {
        LocalDate next = period(user).plusMonths(1);
        return String.format("%02d/%02d", next.getDayOfMonth(), next.getMonthValue());
    }

    private void setUsed(Session user, AiUse use, int used) {
        jdbc.update(
                "insert into ai_usage (user_id, period, kind, used) values (?, ?, ?, ?)",
                user.userId(),
                period(user),
                use.name(),
                used);
    }

    private int used(Session user, AiUse use) {
        List<Integer> rows = jdbc.queryForList(
                "select used from ai_usage where user_id = ? and period = ? and kind = ?",
                Integer.class,
                user.userId(),
                period(user),
                use.name());
        return rows.isEmpty() ? 0 : rows.get(0);
    }
}
