
package com.studentmanagement.service;

import com.studentmanagement.dto.MarksRequest;
import com.studentmanagement.dto.MarksResponse;
import com.studentmanagement.entity.Marks;
import com.studentmanagement.entity.Student;
import com.studentmanagement.entity.User;
import com.studentmanagement.repository.MarksRepository;
import com.studentmanagement.repository.StudentRepository;
import com.studentmanagement.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MarksService {

    private final MarksRepository marksRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public MarksService(
        MarksRepository marksRepository,
        StudentRepository studentRepository,
        UserRepository userRepository
    ) {
        this.marksRepository = marksRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public MarksResponse saveMarks(MarksRequest request) {

        if (request.getStudentId() == null ||
            request.getSubject() == null ||
            request.getSubject().isBlank() ||
            request.getAssessmentType() == null ||
            request.getMaxMarks() == null ||
            request.getMarksObtained() == null) {
            throw new IllegalArgumentException("All marks fields are required");
        }

        String assessment = request.getAssessmentType().toUpperCase();

        if (!List.of("IA1", "IA2", "IA3", "SEMESTER_EXAM")
                .contains(assessment)) {
            throw new IllegalArgumentException("Invalid assessment type");
        }

        if (request.getMaxMarks() <= 0 ||
            request.getMarksObtained() < 0 ||
            request.getMarksObtained() > request.getMaxMarks()) {
            throw new IllegalArgumentException("Invalid marks entered");
        }

        Student student = studentRepository.findById(request.getStudentId())
            .orElseThrow(() -> new RuntimeException("Student not found"));

        Marks marks = marksRepository
            .findByStudentIdAndSubjectAndAssessmentType(
                student.getId(),
                request.getSubject().trim(),
                assessment
            )
            .orElse(new Marks());

        marks.setStudent(student);
        marks.setSubject(request.getSubject().trim());
        marks.setAssessmentType(assessment);
        marks.setMaxMarks(request.getMaxMarks());
        marks.setMarksObtained(request.getMarksObtained());
        marks.setExamDate(request.getExamDate());

        Marks saved = marksRepository.save(marks);

        return convertToResponse(saved);
    }

    public List<MarksResponse> getAllMarks() {
        return marksRepository.findAll()
            .stream()
            .map(this::convertToResponse)
            .toList();
    }

    public List<MarksResponse> getStudentMarks(Long studentId) {
        return marksRepository.findByStudentId(studentId)
            .stream()
            .map(this::convertToResponse)
            .toList();
    }

    public List<MarksResponse> getStudentMarksByEmail(String email) {

        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getStudent() == null) {
            throw new RuntimeException("Student profile not found");
        }

        return getStudentMarks(user.getStudent().getId());
    }

    private MarksResponse convertToResponse(Marks marks) {

        Student student = marks.getStudent();

        return new MarksResponse(
            marks.getId(),
            student.getId(),
            student.getName(),
            student.getUsn(),
            marks.getSubject(),
            marks.getAssessmentType(),
            marks.getMaxMarks(),
            marks.getMarksObtained(),
            marks.getExamDate()
        );
    }
}
