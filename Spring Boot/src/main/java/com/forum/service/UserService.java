package com.forum.service;

import com.forum.model.Role;
import com.forum.model.User;
import com.forum.repository.DiscussionRepository;
import com.forum.repository.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final DiscussionRepository discussionRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(
            UserRepository userRepository,
            DiscussionRepository discussionRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.discussionRepository = discussionRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String username = requireText(request.username(), "Username is required");
        String email = requireText(request.email(), "Email is required").toLowerCase();
        String password = requireText(request.password(), "Password is required");

        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username already taken");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already registered");
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setName(blankToNull(request.name()) == null ? username : request.name().trim());
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(Role.USER);
        userRepository.save(user);

        return new AuthResponse(jwtService.generateToken(user), toResponse(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = requireText(request.email(), "Email is required").toLowerCase();
        String password = requireText(request.password(), "Password is required");
        User user =
                userRepository
                        .findByEmailIgnoreCase(email)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        return new AuthResponse(jwtService.generateToken(user), toResponse(user));
    }

    @Transactional(readOnly = true)
    public UserResponse profile(String authorization) {
        return toResponse(currentUser(authorization));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listAll(String authorization) {
        ensureAdmin(currentUser(authorization));
        return userRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public UserResponse create(String authorization, CreateUserRequest request) {
        ensureAdmin(currentUser(authorization));
        String username = requireText(request.username(), "Username is required");
        String email = requireText(request.email(), "Email is required").toLowerCase();
        String password = requireText(request.password(), "Password is required");

        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username already taken");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already registered");
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setName(blankToNull(request.name()) == null ? username : request.name().trim());
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(parseRole(request.role()));
        return toResponse(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public UserResponse getById(String authorization, Long id) {
        User current = currentUser(authorization);
        User user =
                userRepository
                        .findById(id)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (!current.isAdmin() && !current.getId().equals(id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own profile");
        }
        return toResponse(user);
    }

    @Transactional
    public UserResponse update(String authorization, Long id, UserUpdateRequest request) {
        User current = currentUser(authorization);
        User user =
                userRepository
                        .findById(id)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (!current.isAdmin() && !current.getId().equals(id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only update your own profile");
        }

        if (request.username() != null && !request.username().isBlank()) {
            if (!user.getUsername().equalsIgnoreCase(request.username())
                    && userRepository.existsByUsernameIgnoreCase(request.username())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username already taken");
            }
            user.setUsername(request.username().trim());
        }
        if (request.email() != null && !request.email().isBlank()) {
            if (!user.getEmail().equalsIgnoreCase(request.email())
                    && userRepository.existsByEmailIgnoreCase(request.email())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already registered");
            }
            user.setEmail(request.email().trim().toLowerCase());
        }
        if (request.name() != null && !request.name().isBlank()) {
            user.setName(request.name().trim());
        }
        if (request.password() != null && !request.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.password()));
        }
        if (current.isAdmin() && request.role() != null && !request.role().isBlank()) {
            user.setRole(parseRole(request.role()));
        } else if (current.isAdmin() && request.roles() != null && !request.roles().isEmpty()) {
            user.setRole(parseRole(request.roles().get(0)));
        }

        return toResponse(user);
    }

    @Transactional
    public void delete(String authorization, Long id) {
        ensureAdmin(currentUser(authorization));
        if (!userRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        userRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public User currentUser(String authorization) {
        String token = bearerToken(authorization);
        if (token == null || !jwtService.validateToken(token)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required");
        }
        String principal = jwtService.extractUsername(token);
        return userRepository
                .findByUsernameIgnoreCase(principal)
                .or(() -> userRepository.findByEmailIgnoreCase(principal))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required"));
    }

    @Transactional(readOnly = true)
    public User currentUserOrNull(String authorization) {
        String token = bearerToken(authorization);
        if (token == null || !jwtService.validateToken(token)) {
            return null;
        }
        String principal = jwtService.extractUsername(token);
        return userRepository.findByUsernameIgnoreCase(principal)
                .or(() -> userRepository.findByEmailIgnoreCase(principal))
                .orElse(null);
    }

    public void ensureAdmin(User user) {
        if (user == null || !user.isAdmin()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
    }

    private UserResponse toResponse(User user) {
        long postCount = user.getId() == null ? 0 : discussionRepository.countByAuthorId(user.getId());
        String roleName = user.roleName();
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getName(),
                user.getCreatedAt(),
                user.effectiveRole().name(),
                List.of(roleName),
                postCount);
    }

    private static String bearerToken(String authorization) {
        if (authorization == null || authorization.isBlank()) {
            return null;
        }
        if (authorization.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return authorization.substring(7).trim();
        }
        return authorization.trim();
    }

    private static Role parseRole(String value) {
        if (value == null || value.isBlank()) {
            return Role.USER;
        }
        String normalized = value.trim().toUpperCase();
        if (normalized.equals("1")) {
            return Role.USER;
        }
        if (normalized.equals("2")) {
            return Role.ADMIN;
        }
        if (normalized.startsWith("ROLE_")) {
            normalized = normalized.substring(5);
        }
        try {
            return Role.valueOf(normalized);
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid role: " + value);
        }
    }

    private static String requireText(String value, String message) {
        String trimmed = blankToNull(value);
        if (trimmed == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
        return trimmed;
    }

    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    public record RegisterRequest(@NotBlank String username, @Email @NotBlank String email, @NotBlank String password, String name) {}

    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}

    public record CreateUserRequest(
            @NotBlank String username,
            @Email @NotBlank String email,
            @NotBlank String password,
            String name,
            String role) {}

    public record UserUpdateRequest(
            String username, String email, String name, String password, String role, List<String> roles) {}

    public record AuthResponse(String token, UserResponse user) {}

    public record UserResponse(
            Long id,
            String username,
            String email,
            String name,
            java.time.Instant createdAt,
            String role,
            List<String> roles,
            long postCount) {}

    public record MessageResponse(String message) {}
}
