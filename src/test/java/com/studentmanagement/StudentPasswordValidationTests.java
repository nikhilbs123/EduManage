package com.studentmanagement;

import com.studentmanagement.service.StudentAccountService;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class StudentPasswordValidationTests {
    @Test
    void rejectsMissingOrShortPasswords() {
        assertThrows(IllegalArgumentException.class, () -> StudentAccountService.validatePassword(null));
        assertThrows(IllegalArgumentException.class, () -> StudentAccountService.validatePassword("short"));
    }
    @Test
    void rejectsPasswordsExceedingBcryptByteLimit() {
        assertThrows(IllegalArgumentException.class, () -> StudentAccountService.validatePassword("a".repeat(73)));
        assertThrows(IllegalArgumentException.class, () -> StudentAccountService.validatePassword("é".repeat(37)));
    }
    @Test
    void acceptsSuitableLength() {
        assertDoesNotThrow(() -> StudentAccountService.validatePassword("example-only-password"));
    }
}
