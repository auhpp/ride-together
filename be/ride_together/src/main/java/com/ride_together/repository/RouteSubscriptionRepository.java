package com.ride_together.repository;

import com.ride_together.entity.RouteSubscription;
import com.ride_together.repository.custom.RouteSubscriptionRepositoryCustom;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RouteSubscriptionRepository extends JpaRepository<RouteSubscription, Long>,
        RouteSubscriptionRepositoryCustom {
    Page<RouteSubscription> findByUserId(Long userId, Pageable pageable);
}
