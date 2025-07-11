package com.ride_together.service.impl;

import com.ride_together.converter.UserConverter;
import com.ride_together.entity.Users;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.OnlineOfflineService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class OnlineOfflineServiceImpl implements OnlineOfflineService {
    UserRepository userRepository;
    SimpMessageSendingOperations simpMessageSendingOperations;
    UserConverter userConverter;

    @Override
    @Transactional
    public void addOnlineUser(Principal user) {
        if (user != null) {
            log.info("{} is online", user.getName());
            Users userEntity = userRepository.findByEmail(user.getName()).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            userEntity.setOnline(true);
            userEntity.setLastSeen(null);
            userRepository.save(userEntity);
            simpMessageSendingOperations.convertAndSend(
                    "/topic/userOnline/" + user.getName(),
                    userConverter.toResponse(userEntity)
            );
        }
    }

    @Override
    @Transactional
    public void removeOnlineUser(Principal user) {
        if (user != null) {
            log.info("{} went offline", user.getName());
            Users userEntity = userRepository.findByEmail(user.getName()).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            userEntity.setOnline(false);
            userEntity.setLastSeen(LocalDateTime.now());
            userRepository.save(userEntity);
            simpMessageSendingOperations.convertAndSend(
                    "/topic/userOnline/" + user.getName(),
                    userConverter.toResponse(userEntity)
            );
        }
    }
}
