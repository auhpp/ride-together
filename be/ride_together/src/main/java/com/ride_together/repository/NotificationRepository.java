package com.ride_together.repository;

import com.ride_together.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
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

    @Query(
            value = "SELECT COUNT(n.*) FROM notification n INNER JOIN notification_recipient nr " +
                    " ON n.id = nr.notification_id WHERE nr.user_id = :userId AND nr.seen = FALSE",
            nativeQuery = true
    )
    Long countUnSeen(Long userId);

    @Modifying
    @Query(
            value = "DELETE FROM notification_recipient nr " +
                    " WHERE nr.user_id = :userId AND nr.notification_id = :id",
            nativeQuery = true
    )
    void deleteRecipientById(Long id, Long userId);
}
