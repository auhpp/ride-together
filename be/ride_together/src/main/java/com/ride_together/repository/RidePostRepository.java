package com.ride_together.repository;

import com.ride_together.entity.RidePost;
import com.ride_together.repository.custom.RidePostRepositoryCustom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RidePostRepository extends JpaRepository<RidePost, Long>,
        RidePostRepositoryCustom {
}
