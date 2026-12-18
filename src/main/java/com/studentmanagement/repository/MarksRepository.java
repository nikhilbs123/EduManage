
package com.studentmanagement.repository;

import com.studentmanagement.entity.Marks;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MarksRepository extends JpaRepository<Marks, Long> {

    List<Marks> findByStudentId(Long studentId);
    void deleteByStudentId(Long studentId);

    List<Marks> findByStudentIdAndAssessmentType(
        Long studentId,
        String assessmentType
    );

    Optional<Marks> findByStudentIdAndSubjectAndAssessmentType(
        Long studentId,
        String subject,
        String assessmentType
    );
}
