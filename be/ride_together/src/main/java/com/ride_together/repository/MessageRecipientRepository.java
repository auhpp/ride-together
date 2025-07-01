package com.ride_together.repository;

import com.ride_together.entity.MessageRecipient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface MessageRecipientRepository extends JpaRepository<MessageRecipient, Long> {

    @Query(
            value = "SELECT COUNT(mr.*) FROM message_recipient mr INNER JOIN user_conversation uc " +
                    " ON mr.user_conversation_id = uc.id WHERE uc.user_id = :userId AND mr.seen = FALSE",
            nativeQuery = true
    )
    Long countUnSeen(Long userId);
}
