package com.aps.vitalpair.shared.ratelimit;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.aps.vitalpair.shared.security.AuthenticatedUser;
import com.aps.vitalpair.shared.web.ApiError;
import com.aps.vitalpair.shared.web.ApiErrors;
import com.aps.vitalpair.shared.web.ApiResponse;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Applies per-route request limits before a request reaches a controller.
 *
 * <p>Two kinds of endpoint need this. Authentication endpoints are unauthenticated and
 * guessable, so without a limit a password list can be worked through at network speed.
 * The AI endpoints each cost money at Anthropic, so without a limit one account, or one
 * stolen token, can run up an unbounded bill.
 *
 * <p>SecurityConfig places it after the JWT filter so the per-user policies can see who
 * is calling. It is a @Component only so Spring builds it; registering it in the security
 * chain is what decides when it runs. The
 * response reuses the standard {@link ApiResponse} envelope, because a client that suddenly
 * receives a differently-shaped body on 429 will fail to parse it.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    /** The barcode lookup carries its code in the path, so it is matched by this prefix. */
    private static final String BARCODE_PREFIX = "/api/v1/nutrition/foods/barcode/";

    private static final RateLimitPolicy BARCODE_POLICY =
            RateLimitPolicy.perUser("foodbarcode", 60, Duration.ofMinutes(1));

    /**
     * The invite preview is public and answers whether a code exists and whose it is, so it is
     * limited per address. Thirty a minute is far above what a person opening a link needs.
     */
    private static final String INVITE_PREVIEW_PREFIX = "/api/v1/pair/invite/";

    private static final RateLimitPolicy INVITE_PREVIEW_POLICY =
            RateLimitPolicy.perIp("invitepreview", 30, Duration.ofMinutes(1));

    private final Map<String, RateLimitPolicy> policies;
    private final RateLimiter rateLimiter;
    private final ObjectMapper objectMapper;

    /**
     * Limits are deliberately generous for a person and restrictive for a script.
     *
     * <p>Login at 10 a minute is far more than anyone types and far less than a useful
     * guessing rate. Password reset and resend are lower because each one sends an e-mail,
     * so the abuse is mailbox flooding as much as account guessing. Plan generation is
     * capped hourly because each call is a paid request that takes around 20 seconds.
     *
     * <p>Login, registration and refresh read their ceiling from configuration, defaulting
     * to those same numbers, so nothing changes unless something says otherwise. The browser
     * suite is why: it runs serially from one address, and every screen it opens renews the
     * session, so it competes with itself for an allowance sized for one human being.
     * Refresh is the one that runs out first, at roughly one per page load. Raising the
     * three for that job keeps the tests honest about everything else instead of deleting
     * the ones that do not fit; {@code RateLimitIT} proves the mechanism at the shipped
     * numbers, so the guard is still tested.
     */
    public RateLimitFilter(
            RateLimiter rateLimiter,
            ObjectMapper objectMapper,
            @Value("${vitalpair.ratelimit.login-per-minute:10}") int loginPerMinute,
            @Value("${vitalpair.ratelimit.register-per-minute:5}") int registerPerMinute,
            @Value("${vitalpair.ratelimit.refresh-per-minute:30}") int refreshPerMinute) {
        this.rateLimiter = rateLimiter;
        this.objectMapper = objectMapper;
        this.policies = Map.ofEntries(
                Map.entry(
                        "POST /api/v1/auth/login",
                        RateLimitPolicy.perIp("login", loginPerMinute, Duration.ofMinutes(1))),
                Map.entry(
                        "POST /api/v1/auth/register",
                        RateLimitPolicy.perIp("register", registerPerMinute, Duration.ofMinutes(1))),
                Map.entry(
                        "POST /api/v1/auth/oauth2/google", RateLimitPolicy.perIp("google", 10, Duration.ofMinutes(1))),
                Map.entry(
                        "POST /api/v1/auth/refresh",
                        RateLimitPolicy.perIp("refresh", refreshPerMinute, Duration.ofMinutes(1))),
                Map.entry(
                        "POST /api/v1/auth/forgot-password",
                        RateLimitPolicy.perIp("forgot", 3, Duration.ofMinutes(10))),
                Map.entry(
                        "POST /api/v1/auth/resend-verification",
                        RateLimitPolicy.perIp("resend", 3, Duration.ofMinutes(10))),
                Map.entry("POST /api/v1/nutrition/photo", RateLimitPolicy.perUser("photo", 20, Duration.ofHours(1))),
                // Each search and barcode lookup is an outbound call to Open Food Facts. Counting
                // per user keeps one account from turning the API into an unmetered proxy, which is
                // the only cost here: the calls are free and answer from a cache when they repeat.
                Map.entry(
                        "GET /api/v1/nutrition/foods/search",
                        RateLimitPolicy.perUser("foodsearch", 60, Duration.ofMinutes(1))),
                Map.entry(
                        "POST /api/v1/meal-plan/generate", RateLimitPolicy.perUser("mealplan", 5, Duration.ofHours(1))),
                Map.entry(
                        "POST /api/v1/workout-plan/generate",
                        RateLimitPolicy.perUser("workoutplan", 5, Duration.ofHours(1))),
                Map.entry("POST /api/v1/meal-plan/swap", RateLimitPolicy.perUser("mealswap", 20, Duration.ofHours(1))),
                // Each upload decodes and re-encodes an image, which is the most CPU a
                // single request in this application spends. Ten an hour is far more than
                // anyone changing their photo needs and little enough that one account
                // cannot keep a core busy.
                Map.entry("PUT /api/v1/users/me/avatar", RateLimitPolicy.perUser("avatar", 10, Duration.ofHours(1))));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        RateLimitPolicy policy = resolvePolicy(request);
        if (policy == null) {
            chain.doFilter(request, response);
            return;
        }

        String identity = identify(request, policy);
        RateLimitResult result = rateLimiter.check(policy, identity);

        response.setHeader("X-RateLimit-Limit", String.valueOf(policy.limit()));
        response.setHeader("X-RateLimit-Remaining", String.valueOf(result.remaining()));

        if (result.allowed()) {
            chain.doFilter(request, response);
            return;
        }

        writeTooManyRequests(request, response, result.retryAfter());
    }

    /**
     * Finds the policy for a request, matching on a normalised path rather than the raw URI.
     *
     * <p>The raw {@code getRequestURI()} let a caller slip a limited endpoint: a trailing slash
     * or a doubled separator produced a string that no key matched, and the request went through
     * unlimited. The auth routes keep a coarser guard at the edge either way, but the AI and
     * search endpoints have only this one, so the normalisation is what closes the gap for them.
     *
     * <p>The barcode lookup and the invite preview are matched by prefix: their code is part of
     * the path, so no fixed key can name it. Every other endpoint is matched exactly.
     */
    private RateLimitPolicy resolvePolicy(HttpServletRequest request) {
        String path = normalizePath(request.getRequestURI());
        if ("GET".equals(request.getMethod()) && path.startsWith(BARCODE_PREFIX)) {
            return BARCODE_POLICY;
        }
        if ("GET".equals(request.getMethod()) && path.startsWith(INVITE_PREVIEW_PREFIX)) {
            return INVITE_PREVIEW_POLICY;
        }
        return policies.get(request.getMethod() + " " + path);
    }

    /**
     * Collapses the path to the one form a policy key is written in: no trailing slash (except
     * the root), and no empty segments from doubled or dangling separators.
     */
    static String normalizePath(String uri) {
        String path = uri;
        int query = path.indexOf('?');
        if (query >= 0) {
            path = path.substring(0, query);
        }
        path = path.replaceAll("/{2,}", "/");
        if (path.length() > 1 && path.endsWith("/")) {
            path = path.substring(0, path.length() - 1);
        }
        return path;
    }

    /**
     * Resolves who is calling: the authenticated user when the policy is per-user, the
     * client IP otherwise.
     *
     * <p>A per-user policy that finds no authenticated user falls back to the IP rather
     * than to a shared bucket. Without that, every anonymous caller would share one
     * allowance and the first of them would lock out the rest.
     */
    private String identify(HttpServletRequest request, RateLimitPolicy policy) {
        if (policy.perUser()) {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof AuthenticatedUser user) {
                return "user:" + user.userId();
            }
        }
        return "ip:" + request.getRemoteAddr();
    }

    private void writeTooManyRequests(HttpServletRequest request, HttpServletResponse response, Duration retryAfter)
            throws IOException {
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(retryAfter.toSeconds()));

        ApiError error = ApiErrors.of(HttpStatus.TOO_MANY_REQUESTS, request);
        ApiResponse<ApiError> body = ApiResponse.fail(
                "Muitas tentativas. Tente de novo em %d segundos.".formatted(retryAfter.toSeconds()), error);

        objectMapper.writeValue(response.getOutputStream(), body);
    }
}
