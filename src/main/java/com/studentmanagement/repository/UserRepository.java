
package com.studentmanagement.repository;

import com.studentmanagement.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByStudentId(Long studentId);
    boolean existsByEmail(String email);
}
