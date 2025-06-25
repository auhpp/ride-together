package com.ride_together.repository;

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

    //    @Query(
//            value = "SELECT uc.* FROM user_conversation uc" +
//                    " INNER JOIN message m ON m.user_id = uc.user_id " +
//                    " LEFT JOIN message_recipient mr ON mr.user_conversation_id = uc.id " +
//                    " WHERE uc.user_id = :userId GROUP BY uc.conversation_id, uc.id",
//            nativeQuery = true
//    )
    Page<UserConversation> findByUserId(Long userId, Pageable pageable);
}
