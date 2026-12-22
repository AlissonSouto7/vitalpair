package com.aps.vitalpair.shared.ratelimit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import jakarta.servlet.FilterChain;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * The ceilings the filter applies, and where they come from.
 *
 * <p>{@code RateLimitIT} proves the limit works end to end at its production value. What is
 * left to pin is that login and registration read their ceiling from configuration: the
 * browser suite raises them for its own run, and if that binding quietly stopped working the
 * suite would go back to failing at random on a limit nobody changed.
 */
class RateLimitFilterTest {

    private final RateLimiter rateLimiter = mock(RateLimiter.class);

    /** The limit the filter reports for a route, read off the header a client sees. */
    private String limitFor(String uri, int loginPerMinute, int registerPerMinute) throws Exception {
        return limitFor(uri, loginPerMinute, registerPerMinute, 30);
    }

    private String limitFor(String uri, int loginPerMinute, int registerPerMinute, int refreshPerMinute)
            throws Exception {
        when(rateLimiter.check(any(), anyString())).thenReturn(new RateLimitResult(true, 1, null));
        RateLimitFilter filter = new RateLimitFilter(
                rateLimiter, new ObjectMapper(), loginPerMinute, registerPerMinute, refreshPerMinute);

        MockHttpServletRequest request = new MockHttpServletRequest("POST", uri);
        MockHttpServletResponse response = new MockHttpServletResponse();
        filter.doFilter(request, response, mock(FilterChain.class));

        return response.getHeader("X-RateLimit-Limit");
    }

    @Test
    @DisplayName("login and registration use the configured ceiling")
    void loginAndRegistrationUseTheConfiguredCeiling() throws Exception {
        assertThat(limitFor("/api/v1/auth/login", 60, 30)).isEqualTo("60");
        assertThat(limitFor("/api/v1/auth/register", 60, 30)).isEqualTo("30");
        // Refresh is the one the browser suite runs out of first: every screen it opens
        // renews the session, so the ceiling is reached at roughly one per page load.
        assertThat(limitFor("/api/v1/auth/refresh", 60, 30, 200)).isEqualTo("200");
    }

    @Test
    @DisplayName("the shipped defaults are the ones production runs with")
    void theShippedDefaultsAreTheOnesProductionRunsWith() throws Exception {
        // The numbers in the @Value defaults. A change to them is a change to what protects
        // the login form, so it should not pass unnoticed.
        assertThat(limitFor("/api/v1/auth/login", 10, 5)).isEqualTo("10");
        assertThat(limitFor("/api/v1/auth/register", 10, 5)).isEqualTo("5");
        assertThat(limitFor("/api/v1/auth/refresh", 10, 5, 30)).isEqualTo("30");
    }

    @Test
    @DisplayName("the other routes keep the limits written in the code")
    void theOtherRoutesKeepTheLimitsWrittenInTheCode() throws Exception {
        // Only the three the browser suite exhausts are configurable, and deliberately so:
        // every extra knob is another way to ship production with a limit somebody loosened
        // for a test.
        assertThat(limitFor("/api/v1/auth/forgot-password", 60, 30)).isEqualTo("3");
        assertThat(limitFor("/api/v1/meal-plan/generate", 60, 30)).isEqualTo("5");
    }

    @Test
    @DisplayName("a route with no policy carries no limit headers")
    void aRouteWithNoPolicyCarriesNoLimitHeaders() throws Exception {
        assertThat(limitFor("/api/v1/dashboard", 10, 5)).isNull();
    }

    /** The limit reported for a method and path, or null when no policy matched. */
    private String limitFor(String method, String uri) throws Exception {
        when(rateLimiter.check(any(), anyString())).thenReturn(new RateLimitResult(true, 1, null));
        RateLimitFilter filter = new RateLimitFilter(rateLimiter, new ObjectMapper(), 10, 5, 30);

        MockHttpServletRequest request = new MockHttpServletRequest(method, uri);
        MockHttpServletResponse response = new MockHttpServletResponse();
        filter.doFilter(request, response, mock(FilterChain.class));

        return response.getHeader("X-RateLimit-Limit");
    }

    @Test
    @DisplayName("a trailing slash no longer slips past the limit")
    void aTrailingSlashNoLongerSlipsPastTheLimit() throws Exception {
        // The bug: "/api/v1/auth/login/" matched no key and went through unlimited. It must be
        // read as the same route as "/api/v1/auth/login".
        assertThat(limitFor("POST", "/api/v1/auth/login/")).isEqualTo("10");
    }

    @Test
    @DisplayName("a doubled separator no longer slips past the limit")
    void aDoubledSeparatorNoLongerSlipsPastTheLimit() throws Exception {
        assertThat(limitFor("POST", "/api/v1//meal-plan/generate")).isEqualTo("5");
    }

    @Test
    @DisplayName("the barcode lookup is limited despite the code in its path")
    void theBarcodeLookupIsLimitedDespiteTheCodeInItsPath() throws Exception {
        // No fixed key can name a path that ends in an arbitrary code, so this one is matched by
        // prefix. Without it the outbound lookup had no ceiling at all.
        assertThat(limitFor("GET", "/api/v1/nutrition/foods/barcode/7891000100103"))
                .isEqualTo("60");
    }

    @Test
    @DisplayName("the public invite preview is limited per address despite the code in its path")
    void theInvitePreviewIsLimitedDespiteTheCodeInItsPath() throws Exception {
        // Anyone can call it without signing in, and each answer says whether a code exists and
        // whose it is. Matched by prefix for the same reason as the barcode lookup.
        assertThat(limitFor("GET", "/api/v1/pair/invite/K7Q29FMX")).isEqualTo("30");
        // Creating a new code is a different route and keeps having no ceiling of its own.
        assertThat(limitFor("POST", "/api/v1/pair/invite")).isNull();
    }

    @Test
    @DisplayName("normalizePath collapses the forms a policy key is not written in")
    void normalizePathCollapsesTheFormsAPolicyKeyIsNotWrittenIn() {
        assertThat(RateLimitFilter.normalizePath("/api/v1/auth/login/")).isEqualTo("/api/v1/auth/login");
        assertThat(RateLimitFilter.normalizePath("/api/v1//auth/login")).isEqualTo("/api/v1/auth/login");
        assertThat(RateLimitFilter.normalizePath("/api/v1/auth/login?x=1")).isEqualTo("/api/v1/auth/login");
        assertThat(RateLimitFilter.normalizePath("/")).isEqualTo("/");
    }
}
