package com.ride_together.repository;

import com.ride_together.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    @Query(
            value = "SELECT m.* FROM message m INNER JOIN message_recipient mr ON m.id = mr.message_id " +
                    " INNER JOIN user_conversation uc ON uc.id = mr.user_conversation_id " +
                    " WHERE uc.conversation_id = :conversationId GROUP BY m.id ORDER BY m.id asc",
            nativeQuery = true
    )
    Page<Message> findMessagesByConversationId(Long conversationId, Pageable pageable);
}
