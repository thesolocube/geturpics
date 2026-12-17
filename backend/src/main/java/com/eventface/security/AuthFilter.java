package com.eventface.security;

import com.eventface.entity.User;
import com.eventface.entity.UserStatus;
import com.eventface.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class AuthFilter extends OncePerRequestFilter {

    public static final String CURRENT_USER_ATTR = "currentUser";

    private final TokenService tokenService;
    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        if (HttpMethod.OPTIONS.matches(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        User currentUser = resolveUser(request).orElse(null);
        if (currentUser != null) {
            request.setAttribute(CURRENT_USER_ATTR, currentUser);
        }

        String path = request.getRequestURI();
        String method = request.getMethod();

        if (path.startsWith("/api/v1/admin")) {
            if (currentUser == null) {
                sendError(response, HttpServletResponse.SC_UNAUTHORIZED, "Authentification administrateur requise.");
                return;
            }
            if (!"ROLE_ADMIN".equals(currentUser.getRole())) {
                sendError(response, HttpServletResponse.SC_FORBIDDEN, "Accès réservé aux administrateurs.");
                return;
            }
        } else if (requiresApprovedPhotographer(path, method)) {
            if (currentUser == null) {
                sendError(response, HttpServletResponse.SC_UNAUTHORIZED, "Veuillez vous connecter en tant que photographe autorisé.");
                return;
            }
            if (currentUser.getStatus() != UserStatus.APPROVED) {
                String msg = currentUser.getStatus() == UserStatus.PENDING
                        ? "Votre compte photographe est en attente de validation par un administrateur."
                        : "Votre accès photographe a été refusé ou révoqué.";
                sendError(response, HttpServletResponse.SC_FORBIDDEN, msg);
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private boolean requiresApprovedPhotographer(String path, String method) {
        if (path.equals("/api/v1/events") && HttpMethod.POST.matches(method)) {
            return true;
        }
        if (path.equals("/api/v1/events/my") && HttpMethod.GET.matches(method)) {
            return true;
        }
        if (path.equals("/api/v1/photos/upload-url") && HttpMethod.POST.matches(method)) {
            return true;
        }
        if (path.equals("/api/v1/photos/confirm") && HttpMethod.POST.matches(method)) {
            return true;
        }
        return false;
    }

    private Optional<User> resolveUser(HttpServletRequest request) {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith("Bearer ")) {
            return Optional.empty();
        }
        String token = header.substring(7).trim();
        Optional<UUID> userId = tokenService.verifyAndExtractUserId(token);
        return userId.flatMap(userRepository::findById);
    }

    private void sendError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        String escaped = message.replace("\"", "\\\"");
        response.getWriter().write("{\"message\":\"" + escaped + "\"}");
    }
}
