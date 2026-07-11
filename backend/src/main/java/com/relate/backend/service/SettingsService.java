package com.relate.backend.service;

public interface SettingsService {
    void changePassword(String username, String oldPassword, String newPassword);
    void deleteAccount(String username);
}
