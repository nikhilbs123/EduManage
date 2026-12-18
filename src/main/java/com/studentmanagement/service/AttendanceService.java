
package com.studentmanagement.service;

import com.studentmanagement.dto.AttendanceRequest;
import com.studentmanagement.entity.Attendance;
import com.studentmanagement.entity.Student;
import com.studentmanagement.entity.User;
import com.studentmanagement.repository.AttendanceRepository;
import com.studentmanagement.repository.StudentRepository;
import com.studentmanagement.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            StudentRepository studentRepository,
            UserRepository userRepository) {

        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Attendance markAttendance(AttendanceRequest request) {

        if (request.getStudentId() == null ||
                request.getAttendanceDate() == null ||
                request.getStatus() == null ||
                (!request.getStatus().equals("PRESENT") &&
                 !request.getStatus().equals("ABSENT"))) {

            throw new IllegalArgumentException("Invalid attendance details");
        }

        Student student = studentRepository
                .findById(request.getStudentId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Student not found"));

        List<Attendance> existing =
                attendanceRepository.findByStudentIdAndAttendanceDate(
                        student.getId(), request.getAttendanceDate());

        Attendance attendance;

        if (existing.isEmpty()) {
            attendance = new Attendance();
            attendance.setStudent(student);
            attendance.setAttendanceDate(request.getAttendanceDate());
        } else {
            attendance = existing.get(0);
        }

        attendance.setStatus(request.getStatus());

        return attendanceRepository.save(attendance);
    }

    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    public List<Attendance> getAttendanceByDate(
            java.time.LocalDate date) {
        return attendanceRepository.findByAttendanceDate(date);
    }

    public List<Attendance> getStudentAttendance(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (user.getStudent() == null) {
            throw new IllegalArgumentException("Student profile not found");
        }

        return attendanceRepository.findByStudentId(
                user.getStudent().getId());
    }
}
