package com.ride_together.repository.custom.impl;

import com.ride_together.dto.request.RouteSubscriptionSearchRequest;
import com.ride_together.repository.custom.RouteSubscriptionRepositoryCustom;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import org.springframework.stereotype.Repository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class RouteSubscriptionRepositoryImpl implements RouteSubscriptionRepositoryCustom {
    @PersistenceContext
    private EntityManager entityManager;

    private void handleQuery(RouteSubscriptionSearchRequest req, StringBuilder where, Map<String, Object> params) {
        if (req.getRoute() != null) {
            where.append(" " +
                    " AND ( ST_DWithin(:route, rs.end_location_coordinates, :distanceInMeters) " +
                    " OR ST_DWithin(:route, rs.start_location_coordinates, :distanceInMeters)) ");
            params.put("route", req.getRoute());
            params.put("distanceInMeters", req.getDistance());
        }
    }

    @Override
    public List<Long> findAllByRoute(RouteSubscriptionSearchRequest request) {
        StringBuilder query = new StringBuilder(" SELECT rs.user_id FROM route_subscription rs ");
        StringBuilder where = new StringBuilder(" WHERE 1 = 1 ");
        Map<String, Object> params = new HashMap<>();
        handleQuery(request, where, params);
        query.append(where);
        query.append(" GROUP BY rs.id ");
        Query dataQuery = entityManager.createNativeQuery(query.toString(), Long.class);
        // Set all parameters
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            dataQuery.setParameter(entry.getKey(), entry.getValue());
        }
        //Get result and total elements
        return (List<Long>) dataQuery.getResultList();
    }
}
