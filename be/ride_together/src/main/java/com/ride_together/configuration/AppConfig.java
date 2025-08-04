package com.ride_together.configuration;

import com.ride_together.entity.Users;
import com.ride_together.enums.PredefinedRole;
import com.ride_together.enums.Status;
import com.ride_together.repository.RoleRepository;
import com.ride_together.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;

@Configuration
@Slf4j
public class AppConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    public ModelMapper modelMapper() {
        ModelMapper modelMapper = new ModelMapper();
        modelMapper.getConfiguration().setSkipNullEnabled(true);
        return modelMapper;
    }

    @Bean
    @Transactional
    ApplicationRunner applicationRunner(UserRepository userRepository,
                                        RoleRepository roleRepository) {
        return args -> {
            if (userRepository.findByEmail("admin@gmail.com").isEmpty()) {
                Users admin = Users.builder()
                        .email("admin@gmail.com")
                        .password(passwordEncoder().encode("admin"))
                        .role(roleRepository.findByName(PredefinedRole.ADMIN_ROLE.getName()).get())
                        .createdAt(ZonedDateTime.now())
                        .status(Status.ACTIVE)
                        .build();
                userRepository.save(admin);
                log.warn("admin user has been created with default password: admin, please change it");
            }
        };
    }

}
