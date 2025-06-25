package com.ride_together.repository;

import com.ride_together.entity.NotificationSubject;
import com.ride_together.enums.NotificationSubjectType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NotificationSubjectRepository extends JpaRepository<NotificationSubject, Long> {
    Optional<NotificationSubject> findBySubjectIdAndType(Long SubjectId, NotificationSubjectType type);
}
