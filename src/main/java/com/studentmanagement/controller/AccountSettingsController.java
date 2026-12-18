package com.studentmanagement.controller;

import com.studentmanagement.repository.UserRepository;
import com.studentmanagement.service.StudentAccountService;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/settings")
public class AccountSettingsController {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    public AccountSettingsController(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }
    public record PasswordChange(String currentPassword, String newPassword) {}
    @PutMapping("/password")
    @Transactional
    public Map<String,String> changePassword(Authentication authentication, @RequestBody PasswordChange change) {
        var user = users.findByEmail(authentication.getName()).orElseThrow();
        if (change.currentPassword() == null || !encoder.matches(change.currentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        StudentAccountService.validatePassword(change.newPassword());
        user.setPassword(encoder.encode(change.newPassword()));
        users.save(user);
        return Map.of("message", "Password updated");
    }
}
