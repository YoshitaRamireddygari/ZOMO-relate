package com.relate.backend.service;

import com.relate.backend.entity.RefreshToken;
import com.relate.backend.exception.BadRequestException;
import com.relate.backend.repository.RefreshTokenRepository;
import com.relate.backend.serviceImpl.RefreshTokenServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

public class RefreshTokenServiceTest {

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @InjectMocks
    private RefreshTokenServiceImpl refreshTokenService;

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    public void testCreateRefreshToken() {
        String username = "testuser";
        RefreshToken mockToken = new RefreshToken();
        mockToken.setUsername(username);
        mockToken.setToken("mock-uuid-string");
        mockToken.setExpiryDate(Instant.now().plusSeconds(3600));

        when(refreshTokenRepository.save(any(RefreshToken.class))).thenReturn(mockToken);

        RefreshToken result = refreshTokenService.createRefreshToken(username);

        assertNotNull(result);
        assertEquals(username, result.getUsername());
        assertEquals("mock-uuid-string", result.getToken());
        verify(refreshTokenRepository, times(1)).deleteByUsername(username);
        verify(refreshTokenRepository, times(1)).save(any(RefreshToken.class));
    }

    @Test
    public void testVerifyExpiration_Valid() {
        RefreshToken mockToken = new RefreshToken();
        mockToken.setToken("mock-uuid");
        mockToken.setExpiryDate(Instant.now().plusSeconds(3600));

        RefreshToken result = refreshTokenService.verifyExpiration(mockToken);
        assertEquals(mockToken, result);
        verify(refreshTokenRepository, never()).delete(any(RefreshToken.class));
    }

    @Test
    public void testVerifyExpiration_Expired() {
        RefreshToken mockToken = new RefreshToken();
        mockToken.setToken("mock-uuid");
        mockToken.setExpiryDate(Instant.now().minusSeconds(3600));

        assertThrows(BadRequestException.class, () -> {
            refreshTokenService.verifyExpiration(mockToken);
        });

        verify(refreshTokenRepository, times(1)).delete(mockToken);
    }
}
