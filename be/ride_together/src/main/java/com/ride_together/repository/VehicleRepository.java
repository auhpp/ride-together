package com.ride_together.repository;

import com.ride_together.entity.Vehicle;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    @Query(value = "select v.* from vehicle v inner join users u on v.user_id = u.id " +
            " where u.email = :email ", nativeQuery = true)
    Page<Vehicle> findByEmail(@Param("email") String email, Pageable pageable);
}
