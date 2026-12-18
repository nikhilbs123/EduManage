
package com.studentmanagement.controller;

import com.studentmanagement.dto.MarksRequest;
import com.studentmanagement.dto.MarksResponse;
import com.studentmanagement.service.MarksService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class MarksController {

    private final MarksService marksService;

    public MarksController(MarksService marksService) {
        this.marksService = marksService;
    }

    // Admin: Add or update marks
    @PostMapping("/admin/marks")
    public ResponseEntity<MarksResponse> saveMarks(
        @RequestBody MarksRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(marksService.saveMarks(request));
    }

    // Admin: View all student marks
    @GetMapping("/admin/marks")
    public ResponseEntity<List<MarksResponse>> getAllMarks() {
        return ResponseEntity.ok(marksService.getAllMarks());
    }

    // Admin: View marks of a particular student
    @GetMapping("/admin/marks/student/{studentId}")
    public ResponseEntity<List<MarksResponse>> getStudentMarks(
        @PathVariable Long studentId
    ) {
        return ResponseEntity.ok(
            marksService.getStudentMarks(studentId)
        );
    }

    // Student: View own marks
    @GetMapping("/student/marks")
    public ResponseEntity<List<MarksResponse>> getMyMarks(
        Authentication authentication
    ) {
        return ResponseEntity.ok(
            marksService.getStudentMarksByEmail(
                authentication.getName()
            )
        );
    }
}
