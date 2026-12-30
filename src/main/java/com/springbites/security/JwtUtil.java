package com.springbites.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.Duration;
import java.util.Date;

@Slf4j
@Component
public class JwtUtil {

    public record TokenUser(String email, String role) {}

    private final Key key;
    private final Duration lifetime;

    public JwtUtil(
            @Value("${app.jwt.secret:}") String secret,
            @Value("${app.jwt.lifetime:24h}") Duration lifetime
    ) {
        this.lifetime = lifetime;
        if (secret.isBlank()) {
            log.warn("JWT_SECRET is not set: using a random key, so everyone is logged out on restart");
            this.key = Keys.secretKeyFor(SignatureAlgorithm.HS256);
        } else {
            // Throws at startup if the secret is shorter than 32 bytes
            this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        }
    }

    public String generateToken(String email, String role) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .setSubject(email)
                .claim("role", role)
                .setIssuedAt(new Date(now))
                .setExpiration(new Date(now + lifetime.toMillis()))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /** Checks the signature and expiry, then reads the user. Throws JwtException if either is wrong. */
    public TokenUser parse(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
        return new TokenUser(claims.getSubject(), claims.get("role", String.class));
    }
}
