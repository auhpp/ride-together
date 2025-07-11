package com.ride_together.repository;

import com.ride_together.entity.RideRequest;
import com.ride_together.repository.custom.RideRequestRepositoryCustom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RideRequestRepository extends JpaRepository<RideRequest, Long>, RideRequestRepositoryCustom {
}
