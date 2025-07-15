package com.ride_together.service.impl;

import com.ride_together.dto.response.RoleResponse;
import com.ride_together.repository.RoleRepository;
import com.ride_together.service.RoleService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RoleServiceImpl implements RoleService {
    RoleRepository roleRepository;

    @Override
    public List<RoleResponse> getRoles() {
        return roleRepository.findAll().stream().map(
                it -> RoleResponse.builder()
                        .id(it.getId())
                        .name(it.getName())
                        .build()
        ).toList();
    }
}
