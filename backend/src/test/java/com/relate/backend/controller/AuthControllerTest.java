package com.relate.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.relate.backend.dto.LoginRequest;
import com.relate.backend.dto.TokenRefreshRequest;
import com.relate.backend.entity.RefreshToken;
import com.relate.backend.entity.User;
import com.relate.backend.repository.RefreshTokenRepository;
import com.relate.backend.repository.UserRepository;
import com.relate.backend.security.JwtUtils;
import com.relate.backend.service.RefreshTokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
public class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @MockitoBean
    private AuthenticationManager authenticationManager;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private JwtUtils jwtUtils;

    @MockitoBean
    private RefreshTokenService refreshTokenService;

    @MockitoBean
    private RefreshTokenRepository refreshTokenRepository;

    @MockitoBean
    private com.relate.backend.security.CustomUserDetailsService customUserDetailsService;

    private User testUser;

    @BeforeEach
    public void setUp() {
        testUser = new User();
        testUser.setUsername("testuser");
        testUser.setPassword("hashedpassword");
        testUser.setEmail("test@example.com");
        testUser.setFailedLoginAttempts(0);
        testUser.setLockTime(null);
    }

    @Test
    public void testLoginSuccess() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("testuser");
        loginRequest.setPassword("password123");

        Authentication auth = mock(Authentication.class);
        RefreshToken mockRefreshToken = new RefreshToken();
        mockRefreshToken.setToken("refresh-uuid");

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(jwtUtils.generateToken("testuser")).thenReturn("access-jwt-token");
        when(refreshTokenService.createRefreshToken("testuser")).thenReturn(mockRefreshToken);

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").value("access-jwt-token"))
                .andExpect(jsonPath("$.data.refreshToken").value("refresh-uuid"));

        verify(userRepository, times(1)).save(testUser);
        assertEquals(0, testUser.getFailedLoginAttempts());
        assertNull(testUser.getLockTime());
    }

    @Test
    public void testLoginLockedAccount() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("testuser");
        loginRequest.setPassword("password123");

        testUser.setLockTime(LocalDateTime.now().plusMinutes(15));
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.data.message").value(org.hamcrest.Matchers.containsString("locked due to 5 failed login attempts")));
    }

    @Test
    public void testLoginFailureIncrementsAttempts() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("testuser");
        loginRequest.setPassword("wrongpassword");

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.data.message").value(org.hamcrest.Matchers.containsString("Attempts remaining: 4")));

        assertEquals(1, testUser.getFailedLoginAttempts());
    }

    @Test
    public void testLoginFailureEnforcesLockout() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("testuser");
        loginRequest.setPassword("wrongpassword");

        testUser.setFailedLoginAttempts(4);
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.data.message").value(org.hamcrest.Matchers.containsString("account has been locked for 15 minutes")));

        assertEquals(5, testUser.getFailedLoginAttempts());
        assertNotNull(testUser.getLockTime());
    }

    @Test
    public void testRefreshTokenSuccess() throws Exception {
        TokenRefreshRequest refreshRequest = new TokenRefreshRequest();
        refreshRequest.setRefreshToken("valid-refresh-token");

        RefreshToken mockRefreshToken = new RefreshToken();
        mockRefreshToken.setUsername("testuser");
        mockRefreshToken.setToken("valid-refresh-token");
        mockRefreshToken.setExpiryDate(Instant.now().plusSeconds(3600));

        RefreshToken rotatedToken = new RefreshToken();
        rotatedToken.setToken("new-rotated-refresh-token");
        rotatedToken.setUsername("testuser");

        when(refreshTokenRepository.findByToken("valid-refresh-token")).thenReturn(Optional.of(mockRefreshToken));
        when(refreshTokenService.verifyExpiration(mockRefreshToken)).thenReturn(mockRefreshToken);
        when(jwtUtils.generateToken("testuser")).thenReturn("new-access-token");
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(refreshTokenService.createRefreshToken("testuser")).thenReturn(rotatedToken);

        mockMvc.perform(post("/api/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(refreshRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").value("new-access-token"))
                .andExpect(jsonPath("$.data.refreshToken").value("new-rotated-refresh-token"));
    }
}
