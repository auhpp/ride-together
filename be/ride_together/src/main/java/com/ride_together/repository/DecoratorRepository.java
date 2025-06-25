package com.ride_together.repository;

import com.ride_together.entity.Decorator;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DecoratorRepository extends JpaRepository<Decorator, Long> {
    Optional<Decorator> findByOffsetValueAndLength(Integer offset, Integer length);
}
