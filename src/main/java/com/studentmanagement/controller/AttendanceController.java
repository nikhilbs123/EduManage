
package com.studentmanagement.controller;

import com.studentmanagement.dto.AttendanceRequest;
import com.studentmanagement.entity.Attendance;
import com.studentmanagement.service.AttendanceService;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    // Admin: mark attendance
    @PostMapping("/admin/attendance")
    public Attendance markAttendance(
            @RequestBody AttendanceRequest request) {
        return attendanceService.markAttendance(request);
    }

    // Admin: view all attendance
    @GetMapping("/admin/attendance")
    public List<Attendance> getAttendance(
            @RequestParam(required = false) LocalDate date) {

        if (date != null) {
            return attendanceService.getAttendanceByDate(date);
        }

        return attendanceService.getAllAttendance();
    }

    // Student: view own attendance
    @GetMapping("/student/attendance")
    public List<Attendance> getMyAttendance(
            Authentication authentication) {

        return attendanceService.getStudentAttendance(
                authentication.getName());
    }
}
