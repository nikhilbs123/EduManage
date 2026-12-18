
package com.studentmanagement.config;

import com.studentmanagement.entity.User;
import com.studentmanagement.repository.UserRepository;
import com.studentmanagement.security.Role;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Value("${ADMIN_EMAIL:}")
    private String adminEmail;

    @Value("${ADMIN_PASSWORD:}")
    private String adminPassword;

    @Bean
    CommandLineRunner initializeAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            boolean adminExists = userRepository.findAll()
                    .stream()
                    .anyMatch(user -> user.getRole() == Role.ADMIN);

            if (!adminExists) {

                if (adminEmail.isBlank() || adminPassword.isBlank()) {
                    throw new IllegalStateException(
                            "Set ADMIN_EMAIL and ADMIN_PASSWORD before first startup."
                    );
                }

                User admin = new User();
                admin.setEmail(adminEmail);
                admin.setPassword(
                        passwordEncoder.encode(adminPassword)
                );
                admin.setRole(Role.ADMIN);

                userRepository.save(admin);

                System.out.println("Initial ADMIN account created successfully.");
            }
        };
    }
}
