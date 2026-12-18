
package com.studentmanagement.service;

import com.studentmanagement.dto.StudentAccountRequest;
import com.studentmanagement.entity.Student;
import com.studentmanagement.entity.User;
import com.studentmanagement.repository.StudentRepository;
import com.studentmanagement.repository.UserRepository;
import com.studentmanagement.security.Role;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentAccountService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentAccountService(
            StudentRepository studentRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public static void validatePassword(String password) {
        if (password == null || password.isBlank() || password.length() < 8 ||
            password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("Password must be at least 8 characters and no more than 72 UTF-8 bytes.");
        }
    }

    @Transactional
    public Student createStudentAccount(StudentAccountRequest request) {

        validatePassword(request.getPassword());
        if (userRepository.existsByEmail(request.getEmail()) || studentRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        if (studentRepository.existsByUsn(request.getUsn())) {
            throw new IllegalArgumentException("USN already exists");
        }

        Student student = new Student();

        student.setName(request.getName());
        student.setEmail(request.getEmail());
        student.setUsn(request.getUsn());
        student.setDepartment(request.getDepartment());
        student.setSemester(request.getSemester());

        Student savedStudent = studentRepository.save(student);

        User user = new User();

        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.STUDENT);
        user.setStudent(savedStudent);

        userRepository.save(user);

        return savedStudent;
    }
}
