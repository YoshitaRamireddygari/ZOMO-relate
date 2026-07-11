package com.relate.backend.serviceImpl;

import com.relate.backend.entity.RefreshToken;
import com.relate.backend.exception.BadRequestException;
import com.relate.backend.repository.RefreshTokenRepository;
import com.relate.backend.service.RefreshTokenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class RefreshTokenServiceImpl implements RefreshTokenService {

    // 30 Days expiration duration (in milliseconds)
    private static final long REFRESH_TOKEN_DURATION_MS = 30L * 24 * 60 * 60 * 1000;

    private final RefreshTokenRepository refreshTokenRepository;

    @Autowired
    public RefreshTokenServiceImpl(RefreshTokenRepository refreshTokenRepository) {
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @Override
    @Transactional
    public RefreshToken createRefreshToken(String username) {
        String u = username.toLowerCase().trim();
        
        // Enforce token rotation: invalidate previous sessions for this username
        refreshTokenRepository.deleteByUsername(u);

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUsername(u);
        refreshToken.setToken(UUID.randomUUID().toString());
        refreshToken.setExpiryDate(Instant.now().plusMillis(REFRESH_TOKEN_DURATION_MS));

        return refreshTokenRepository.save(refreshToken);
    }

    @Override
    @Transactional
    public RefreshToken verifyExpiration(RefreshToken token) {
        if (token.getExpiryDate().compareTo(Instant.now()) < 0) {
            refreshTokenRepository.delete(token);
            throw new BadRequestException("Session expired! Please log in again.");
        }
        return token;
    }

    @Override
    @Transactional
    public void deleteByUsername(String username) {
        refreshTokenRepository.deleteByUsername(username.toLowerCase().trim());
    }
}
