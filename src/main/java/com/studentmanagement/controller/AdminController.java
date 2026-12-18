
package com.studentmanagement.controller;

import com.studentmanagement.dto.StudentAccountRequest;
import com.studentmanagement.entity.Student;
import com.studentmanagement.service.StudentAccountService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final StudentAccountService studentAccountService;

    public AdminController(StudentAccountService studentAccountService) {
        this.studentAccountService = studentAccountService;
    }

    @PostMapping("/students")
    public ResponseEntity<Student> createStudentAccount(
            @Valid @RequestBody StudentAccountRequest request) {

        Student student =
                studentAccountService.createStudentAccount(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(student);
    }
}
