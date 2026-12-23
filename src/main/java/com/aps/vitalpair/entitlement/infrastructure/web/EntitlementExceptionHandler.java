package com.aps.vitalpair.entitlement.infrastructure.web;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.aps.vitalpair.entitlement.domain.exception.AiAccessRequiredException;
import com.aps.vitalpair.entitlement.domain.exception.AiAllowanceUsedException;
import com.aps.vitalpair.shared.web.ApiError;
import com.aps.vitalpair.shared.web.ApiErrors;
import com.aps.vitalpair.shared.web.ApiResponse;

/**
 * HTTP translation of the entitlement exceptions, in the same {@link ApiResponse} envelope as
 * every other error. A missing plan is 402: the one status that says "this costs money"
 * rather than "you are forbidden" or "we are down". A used allowance is 429, the status the
 * rate limiter already sends, with {@code Retry-After} counting to the next month.
 */
@RestControllerAdvice
public class EntitlementExceptionHandler {

    @ExceptionHandler(AiAccessRequiredException.class)
    public ResponseEntity<ApiResponse<ApiError>> handleAiAccessRequired(
            AiAccessRequiredException ex, HttpServletRequest request) {
        return ApiErrors.response(HttpStatus.PAYMENT_REQUIRED, ex.getMessage(), request);
    }

    @ExceptionHandler(AiAllowanceUsedException.class)
    public ResponseEntity<ApiResponse<ApiError>> handleAiAllowanceUsed(
            AiAllowanceUsedException ex, HttpServletRequest request) {
        ResponseEntity<ApiResponse<ApiError>> response =
                ApiErrors.response(HttpStatus.TOO_MANY_REQUESTS, ex.getMessage(), request);
        return ResponseEntity.status(response.getStatusCode())
                .header(HttpHeaders.RETRY_AFTER, String.valueOf(ex.retryAfterSeconds()))
                .body(response.getBody());
    }
}
