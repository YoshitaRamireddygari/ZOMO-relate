package com.relate.backend.controller;

import com.relate.backend.dto.AuthResponse;
import com.relate.backend.dto.LoginRequest;
import com.relate.backend.dto.RegisterRequest;
import com.relate.backend.dto.TokenRefreshRequest;
import com.relate.backend.entity.Profile;
import com.relate.backend.entity.User;
import com.relate.backend.exception.BadRequestException;
import com.relate.backend.repository.RefreshTokenRepository;
import com.relate.backend.repository.UserRepository;
import com.relate.backend.response.ApiResponse;
import com.relate.backend.security.JwtUtils;
import com.relate.backend.service.RefreshTokenService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final RefreshTokenService refreshTokenService;
    private final RefreshTokenRepository refreshTokenRepository;

    @Autowired
    public AuthController(AuthenticationManager authenticationManager,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtUtils jwtUtils,
                          RefreshTokenService refreshTokenService,
                          RefreshTokenRepository refreshTokenRepository) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.refreshTokenService = refreshTokenService;
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> registerUser(@Valid @RequestBody RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username is already taken!");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already in use!");
        }

        // Create User
        User user = new User();
        user.setUsername(request.getUsername().toLowerCase().trim());
        user.setEmail(request.getEmail().toLowerCase().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        // Create associated profile mapping
        Profile profile = new Profile();
        profile.setUser(user);
        profile.setName(request.getName().trim());
        profile.setAge(18); // Default placeholder
        profile.setGender("Not specified"); // Default placeholder
        profile.setBio("Hey there! I am on RELATE.");
        profile.setInterests(new ArrayList<>());
        profile.setCommunities(new HashSet<>());
        user.setProfile(profile);

        userRepository.save(user);

        // Auto-login registered user and return tokens
        String jwt = jwtUtils.generateToken(user.getUsername());
        com.relate.backend.entity.RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getUsername());
        
        AuthResponse authResponse = new AuthResponse(jwt, refreshToken.getToken(), user.getUsername(), user.getEmail());
        return ResponseEntity.ok(ApiResponse.success(authResponse, "Registration successful!"));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> authenticateUser(@Valid @RequestBody LoginRequest request) {
        String usernameInput = request.getUsername().toLowerCase().trim();
        Optional<User> userOpt = userRepository.findByUsername(usernameInput);

        // Check if the user's account is currently locked
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getLockTime() != null) {
                if (user.getLockTime().isAfter(LocalDateTime.now())) {
                    Duration remaining = Duration.between(LocalDateTime.now(), user.getLockTime());
                    long minutes = remaining.toMinutes() + 1;
                    throw new BadRequestException("This account is locked due to 5 failed login attempts. Try again in " + minutes + " minutes.");
                } else {
                    // Lock has expired; reset attempts programmatically
                    user.setLockTime(null);
                    user.setFailedLoginAttempts(0);
                    userRepository.save(user);
                }
            }
        }

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            usernameInput,
                            request.getPassword()
                    )
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateToken(usernameInput);
            
            User user = userOpt.orElseThrow();
            // Reset attempts on successful authentication
            user.setFailedLoginAttempts(0);
            user.setLockTime(null);
            userRepository.save(user);

            // Generate refresh token
            com.relate.backend.entity.RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getUsername());
            
            AuthResponse authResponse = new AuthResponse(jwt, refreshToken.getToken(), user.getUsername(), user.getEmail());
            return ResponseEntity.ok(ApiResponse.success(authResponse, "Login successful!"));

        } catch (org.springframework.security.core.AuthenticationException e) {
            // Track failures and trigger lockouts if user exists
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                int attempts = user.getFailedLoginAttempts() + 1;
                user.setFailedLoginAttempts(attempts);

                if (attempts >= 5) {
                    user.setLockTime(LocalDateTime.now().plusMinutes(15));
                    userRepository.save(user);
                    throw new BadRequestException("Invalid credentials. Too many failed attempts. Your account has been locked for 15 minutes.");
                } else {
                    userRepository.save(user);
                    int remaining = 5 - attempts;
                    throw new BadRequestException("Invalid username or password! Attempts remaining: " + remaining);
                }
            }
            throw new BadRequestException("Invalid username or password!");
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshAccessToken(@Valid @RequestBody TokenRefreshRequest request) {
        String requestRefreshToken = request.getRefreshToken();

        return refreshTokenRepository.findByToken(requestRefreshToken)
                .map(refreshTokenService::verifyExpiration)
                .map(refreshToken -> {
                    String username = refreshToken.getUsername();
                    String newAccessToken = jwtUtils.generateToken(username);
                    User user = userRepository.findByUsername(username).orElseThrow();
                    
                    // Rotate refresh token
                    com.relate.backend.entity.RefreshToken newRefreshToken = refreshTokenService.createRefreshToken(username);
                    
                    AuthResponse authResponse = new AuthResponse(newAccessToken, newRefreshToken.getToken(), user.getUsername(), user.getEmail());
                    return ResponseEntity.ok(ApiResponse.success(authResponse, "Token refreshed successfully!"));
                })
                .orElseThrow(() -> new BadRequestException("Invalid refresh token!"));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<String>> logoutUser(Principal principal) {
        if (principal != null) {
            refreshTokenService.deleteByUsername(principal.getName());
        }
        return ResponseEntity.ok(ApiResponse.success(null, "Logged out successfully!"));
    }
}
