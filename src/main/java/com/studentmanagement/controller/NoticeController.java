
package com.studentmanagement.controller;

import com.studentmanagement.dto.NoticeRequest;
import com.studentmanagement.entity.Notice;
import com.studentmanagement.service.NoticeService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class NoticeController {

    private final NoticeService noticeService;

    public NoticeController(NoticeService noticeService) {
        this.noticeService = noticeService;
    }

    // Admin: Create notice
    @PostMapping("/admin/notices")
    public ResponseEntity<Notice> createNotice(
        @RequestBody NoticeRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(noticeService.createNotice(request));
    }

    // Admin: View all notices
    @GetMapping("/admin/notices")
    public ResponseEntity<List<Notice>> getAdminNotices() {
        return ResponseEntity.ok(noticeService.getAllNotices());
    }

    // Student: View all notices
    @GetMapping("/student/notices")
    public ResponseEntity<List<Notice>> getStudentNotices() {
        return ResponseEntity.ok(noticeService.getAllNotices());
    }

    // Admin: Delete notice
    @DeleteMapping("/admin/notices/{id}")
    public ResponseEntity<String> deleteNotice(
        @PathVariable Long id
    ) {
        noticeService.deleteNotice(id);
        return ResponseEntity.ok("Notice deleted successfully");
    }
}
