package com.ride_together.repository;

import com.ride_together.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    @Query(
            value = "SELECT n.* FROM notification n INNER JOIN notification_recipient nr " +
                    " ON n.id = nr.notification_id WHERE nr.user_id = :userId ORDER BY n.id DESC ",
            nativeQuery = true
    )
    Page<Notification> findByUserId(Long userId, Pageable pageable);
}
