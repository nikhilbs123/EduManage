package com.studentmanagement.service;

import com.studentmanagement.dto.StudentAccountRequest;
import com.studentmanagement.entity.Student;
import com.studentmanagement.entity.User;
import com.studentmanagement.repository.*;
import com.studentmanagement.security.Role;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class StudentService {
    private final StudentRepository students;
    private final UserRepository users;
    private final AttendanceRepository attendance;
    private final MarksRepository marks;
    private final PasswordEncoder encoder;

    public StudentService(StudentRepository students, UserRepository users,
            AttendanceRepository attendance, MarksRepository marks, PasswordEncoder encoder) {
        this.students = students;
        this.users = users;
        this.attendance = attendance;
        this.marks = marks;
        this.encoder = encoder;
    }

    public List<Student> getAllStudents() { return students.findAll(); }

    public Student getStudentById(Long id) {
        return students.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
    }

    @Transactional
    public Student updateStudent(Long id, StudentAccountRequest details) {
        Student student = getStudentById(id);
        User account = users.findByStudentId(id).orElse(null);
        boolean emailChanged = !student.getEmail().equalsIgnoreCase(details.getEmail());
        if (emailChanged && students.existsByEmail(details.getEmail())) {
            throw new IllegalArgumentException("Student email already exists");
        }
        if (!student.getUsn().equalsIgnoreCase(details.getUsn()) && students.existsByUsn(details.getUsn())) {
            throw new IllegalArgumentException("USN already exists");
        }
        if (account != null || (details.getPassword() != null && !details.getPassword().isBlank())) {
            User conflict = users.findByEmail(details.getEmail()).orElse(null);
            if (conflict != null && (account == null || !conflict.getId().equals(account.getId()))) {
                throw new IllegalArgumentException("Login email already exists");
            }
        }
        student.setName(details.getName());
        student.setEmail(details.getEmail());
        student.setUsn(details.getUsn());
        student.setDepartment(details.getDepartment());
        student.setSemester(details.getSemester());
        students.save(student);
        if (details.getPassword() != null && !details.getPassword().isEmpty()) {
            StudentAccountService.validatePassword(details.getPassword());
            if (account == null) {
                account = new User();
                account.setRole(Role.STUDENT);
                account.setStudent(student);
            }
            account.setPassword(encoder.encode(details.getPassword()));
        }
        if (account != null) {
            account.setEmail(student.getEmail());
            users.save(account);
        }
        return student;
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        attendance.deleteByStudentId(id);
        marks.deleteByStudentId(id);
        users.findByStudentId(id).ifPresent(users::delete);
        attendance.flush();
        students.delete(student);
    }
}
