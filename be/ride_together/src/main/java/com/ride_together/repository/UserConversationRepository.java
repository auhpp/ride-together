package com.ride_together.repository;

import com.ride_together.entity.Conversation;
import com.ride_together.entity.UserConversation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserConversationRepository extends JpaRepository<UserConversation, Long> {
    @Query(
            value = "SELECT uc.* FROM user_conversation uc" +
                    " INNER JOIN conversation c ON c.id = uc.conversation_id " +
                    " WHERE c.type = :type AND uc.conversation_id IN (" +
                    "   SELECT conversation_id " +
                    "   FROM user_conversation " +
                    "   WHERE user_id IN (:userIds) " +
                    "   GROUP BY conversation_id " +
                    "   HAVING COUNT(DISTINCT user_id) = :size" +
                    " )" +
                    " AND uc.user_id IN (:userIds) ",
            nativeQuery = true
    )
    Optional<List<UserConversation>> existedConversation(List<Long> userIds, Long size, String type);

    @Query(value = """
            SELECT c.*
            FROM conversation c
            LEFT JOIN (
                SELECT c.id, MAX(m.id) as latest_message_id
                FROM message_recipient mr
                JOIN message m ON m.id = mr.message_id 
                INNER JOIN user_conversation uc on uc.id = mr.user_conversation_id 
                INNER JOIN conversation c on c.id = uc.conversation_id                               
                GROUP BY c.id
            ) latest ON latest.id = c.id
            INNER JOIN user_conversation uc on uc.conversation_id = c.id 
            WHERE uc.user_id = :userId
            ORDER BY latest.latest_message_id DESC NULLS LAST
            """, nativeQuery = true)
    Page<Conversation> findByUserId(Long userId, Pageable pageable);
}
