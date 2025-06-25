package com.ride_together.repository;

import com.ride_together.entity.NotificationTarget;
import com.ride_together.enums.NotificationSubjectType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NotificationTargetRepository extends JpaRepository<NotificationTarget, Long> {
    Optional<NotificationTarget> findByTargetIdAndType(Long targetId, NotificationSubjectType type);
}
