package com.ride_together.repository;

import com.ride_together.entity.RideDriverPost;
import com.ride_together.repository.custom.RideDriverPostRepositoryCustom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RideDriverPostRepository extends JpaRepository<RideDriverPost, Long>, RideDriverPostRepositoryCustom {
}
