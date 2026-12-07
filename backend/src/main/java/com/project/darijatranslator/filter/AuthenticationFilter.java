package com.project.darijatranslator.filter;

import jakarta.annotation.Priority;
import jakarta.ws.rs.Priorities;
import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.Provider;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.Map;

/**
 * HTTP Basic authentication implemented as a Jakarta RESTful Web Services filter.
 * It runs before TranslatorResource.translate(): if the credentials are missing or wrong,
 * the request is aborted with 401 and the resource method is never called.
 */
@Provider
@Priority(Priorities.AUTHENTICATION)
public class AuthenticationFilter implements ContainerRequestFilter {

    // Demo credentials for the course project.
    private static final String USERNAME = "admin";
    private static final String PASSWORD = "darija123";

    @Override
    public void filter(ContainerRequestContext requestContext) {
        // CORS preflight requests never carry credentials, let them through.
        if ("OPTIONS".equalsIgnoreCase(requestContext.getMethod())) {
            return;
        }

        String header = requestContext.getHeaderString(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith("Basic ")) {
            reject(requestContext);
            return;
        }

        try {
            // Header looks like: "Basic YWRtaW46ZGFyaWphMTIz"  (Base64 of "admin:darija123")
            String decoded = new String(
                    Base64.getDecoder().decode(header.substring(6).trim()), StandardCharsets.UTF_8);
            int colon = decoded.indexOf(':');
            if (colon > 0
                    && sameText(decoded.substring(0, colon), USERNAME)
                    && sameText(decoded.substring(colon + 1), PASSWORD)) {
                return; // authenticated: continue to the resource method
            }
        } catch (IllegalArgumentException e) {
            // the value was not valid Base64: fall through and reject
        }
        reject(requestContext);
    }

    private static boolean sameText(String a, String b) {
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }

    private static void reject(ContainerRequestContext requestContext) {
        requestContext.abortWith(
                Response.status(Response.Status.UNAUTHORIZED)
                        .header(HttpHeaders.WWW_AUTHENTICATE, "Basic realm=\"Darija Translator\"")
                        .type(MediaType.APPLICATION_JSON)
                        .entity(Map.of("error", "Missing or invalid credentials"))
                        .build());
    }
}
