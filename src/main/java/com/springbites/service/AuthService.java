package com.springbites.service;

import com.springbites.dto.AuthRequest;
import com.springbites.dto.AuthResponse;
import com.springbites.dto.RegisterRequest;
import com.springbites.entity.Role;
import com.springbites.entity.User;
import com.springbites.exception.ConflictException;
import com.springbites.exception.InvalidCredentialsException;
import com.springbites.repository.UserRepository;
import com.springbites.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthResponse register(RegisterRequest request) {
        String email = normalise(request.getEmail());

        if (userRepository.findByEmail(email).isPresent()) {
            throw new ConflictException("This email is already registered. Log in instead");
        }

        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER);
        userRepository.save(user);

        return respond("Account created", user);
    }

    public AuthResponse login(AuthRequest request) {
        // Same message for "no such user" and "wrong password", so nobody can test which emails exist
        User user = userRepository.findByEmail(normalise(request.getEmail()))
                .filter(u -> passwordEncoder.matches(request.getPassword(), u.getPassword()))
                .orElseThrow(InvalidCredentialsException::new);

        return respond("Login successful", user);
    }

    private AuthResponse respond(String message, User user) {
        String role = user.getRole().name();
        return new AuthResponse(message, jwtUtil.generateToken(user.getEmail(), role), user.getEmail(), role);
    }

    private String normalise(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
