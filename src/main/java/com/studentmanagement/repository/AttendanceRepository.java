
package com.studentmanagement.repository;

import com.studentmanagement.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository
        extends JpaRepository<Attendance, Long> {

    List<Attendance> findByAttendanceDate(LocalDate date);

    List<Attendance> findByStudentId(Long studentId);
    void deleteByStudentId(Long studentId);

    List<Attendance> findByStudentIdAndAttendanceDate(
            Long studentId, LocalDate date);

    Optional<Attendance> findByStudentIdAndAttendanceDateAndIdNot(
            Long studentId, LocalDate date, Long id);
}
