package com.ride_together.repository;

import com.ride_together.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    @Query(value = "select r.* from review r inner join booking b on r.booking_id = b.id " +
            " inner join ride_post rp on rp.id = b.ride_post_id " +
            " inner join vehicle v on v.id = rp.vehicle_id " +
            " where v.user_id = :userId ", nativeQuery = true)
    Page<Review> findByRidePostUserId(Long userId, Pageable pageable);

    @Query(value = "select r.* from review r inner join booking b on r.booking_id = b.id " +
            " where b.ride_post_id = :ridePostId ", nativeQuery = true)
    Page<Review> findByRidePostId(Long ridePostId, Pageable pageable);

    @Query(value = "select r.* from review r inner join booking b on r.booking_id = b.id " +
            " where b.user_id = :customerId AND b.ride_post_id = :ridePostId", nativeQuery = true)
    Page<Review> findByCustomerId(Long customerId, Long ridePostId, Pageable pageable);
}
