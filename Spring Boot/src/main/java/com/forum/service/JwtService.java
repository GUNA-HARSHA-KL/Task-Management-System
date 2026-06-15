package com.forum.service;

import com.forum.config.JwtProperties;
import com.forum.model.Role;
import com.forum.model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey key;
    private final long expirationMs;

    public JwtService(JwtProperties properties) {
        this.key = Keys.hmacShaKeyFor(
                properties.secret().getBytes(StandardCharsets.UTF_8));
        this.expirationMs = properties.expirationMs();
    }

    public String generateToken(User user) {
        Instant now = Instant.now();

        return Jwts.builder()
                .subject(user.getUsername())
                .claim("role", user.roleName())
                .claim("roleId", user.effectiveRole().ordinal())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(expirationMs)))
                .signWith(key)
                .compact();
    }

    public boolean validateToken(String token) {
        try {
            return !isExpired(token);
        } catch (Exception ex) {
            return false;
        }
    }

    public String extractUsername(String token) {
        return claims(token).getSubject();
    }

    public Role extractRole(String token) {
        String role = claims(token).get("role", String.class);

        if ("ROLE_ADMIN".equals(role) || "ADMIN".equals(role)) {
            return Role.ADMIN;
        }

        return Role.USER;
    }

    public boolean isExpired(String token) {
        Date expiration = claims(token).getExpiration();
        return expiration == null || expiration.before(new Date());
    }

    private Claims claims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}