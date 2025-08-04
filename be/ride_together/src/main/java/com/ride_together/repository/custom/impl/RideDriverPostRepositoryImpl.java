package com.ride_together.repository.custom.impl;

import com.ride_together.dto.request.RideDriverPostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.entity.RideDriverPost;
import com.ride_together.repository.custom.RideDriverPostRepositoryCustom;
import com.ride_together.util.StringUtil;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class RideDriverPostRepositoryImpl implements RideDriverPostRepositoryCustom {
    @PersistenceContext
    private EntityManager entityManager;

    private void joinTable(RideDriverPostSearchRequest req, StringBuilder query) {
        if (req.getUserId() != null || StringUtil.validate(req.getFullName()) || StringUtil.validate(req.getUserEmail()) ||
                StringUtil.validate(req.getUserPhoneNumber())) {
            query.append(" INNER JOIN users u on u.id = rr.user_id ");
        }
    }

    private void handleQuery(RideDriverPostSearchRequest req, StringBuilder where, Map<String, Object> params) {
        if (req.getStartLocationLatitude() != null && req.getStartLocationLongitude() != null
                && req.getEndLocationLatitude() != null && req.getEndLocationLongitude() != null
        ) {
            where.append(" " +
                    " AND ST_DWithin(route, ST_MakePoint(:startLongitude, :startLatitude)::geography, :distanceInMeters) " +
                    " AND ST_DWithin(route, ST_MakePoint(:endLongitude, :endLatitude)::geography, :distanceInMeters) " +
                    " AND ST_LineLocatePoint(route::geometry, ST_SetSRID(ST_MakePoint(:startLongitude, :startLatitude), 4326)) " +
                    "      < ST_LineLocatePoint(route::geometry, ST_SetSRID(ST_MakePoint(:endLongitude, :endLatitude), 4326)) ");
            params.put("startLongitude", req.getStartLocationLongitude());
            params.put("startLatitude", req.getStartLocationLatitude());
            params.put("endLongitude", req.getEndLocationLongitude());
            params.put("endLatitude", req.getEndLocationLatitude());
            params.put("distanceInMeters", req.getDistanceInMeters());
        }
        if (req.getStartLocationLatitude() != null && req.getStartLocationLongitude() != null
                && req.getEndLocationLatitude() == null && req.getEndLocationLongitude() == null
        ) {
            where.append(" AND ST_DWithin(route, ST_MakePoint(:startLongitude, :startLatitude)::geography, :distanceInMeters) ");
            params.put("startLongitude", req.getStartLocationLongitude());
            params.put("startLatitude", req.getStartLocationLatitude());
            params.put("distanceInMeters", req.getDistanceInMeters());
        }

        if (req.getStartLocationLatitude() == null && req.getStartLocationLongitude() == null
                && req.getEndLocationLatitude() != null && req.getEndLocationLongitude() != null
        ) {
            where.append(" AND ST_DWithin(route, ST_MakePoint(:endLongitude, :endLatitude)::geography, :distanceInMeters) ");
            params.put("endLongitude", req.getEndLocationLongitude());
            params.put("endLatitude", req.getEndLocationLatitude());
            params.put("distanceInMeters", req.getDistanceInMeters());
        }

        if (req.getDepartureDate() != null) {
            where.append(" AND rr.departure_date >= :departureDate " +
                    " AND rr.departure_date >= CURRENT_DATE ");
            params.put("departureDate", req.getDepartureDate());
        }

        if (req.getId() != null) {
            where.append(" AND rr.id = :id ");
            params.put("id", req.getId());
        }
        if (req.getUserId() != null) {
            where.append(" AND u.id = :userId ");
            params.put("userId", req.getUserId());
        }
        if (StringUtil.validate(req.getStatus())) {
            where.append("  AND rr.status = :status ");
            params.put("status", req.getStatus());
        }
        if (StringUtil.validate(req.getFullName())) {
            where.append(" AND unaccent(LOWER(u.full_name)) ILIKE unaccent(LOWER(:fullName)) ");
            params.put("fullName", "%" + req.getFullName().toLowerCase() + "%");
        }
        if (StringUtil.validate(req.getUserEmail())) {
            where.append(" AND u.email = :email ");
            params.put("email", req.getUserEmail());
        }
        if (StringUtil.validate(req.getUserPhoneNumber())) {
            where.append(" AND u.phone_number = :phoneNumber ");
            params.put("phoneNumber", req.getUserPhoneNumber());
        }
    }

    @Override
    public PageResponse<RideDriverPost> findWithinDistance(RideDriverPostSearchRequest request, int page, int size) {
        StringBuilder query = new StringBuilder(" SELECT rr.* FROM ride_driver_post rr ");
        joinTable(request, query);
        StringBuilder where = new StringBuilder(" WHERE 1 = 1 ");
        Map<String, Object> params = new HashMap<>();
        handleQuery(request, where, params);
        query.append(where);
        query.append(" GROUP BY rr.id ");
        query.append(" ORDER BY rr.created_at DESC");
        Query countQuery = entityManager.createNativeQuery(query.toString());
        Query dataQuery = entityManager.createNativeQuery(query.toString(), RideDriverPost.class)
                .setFirstResult((page - 1) * size)
                .setMaxResults(size);
        // Set all parameters
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            countQuery.setParameter(entry.getKey(), entry.getValue());
            dataQuery.setParameter(entry.getKey(), entry.getValue());
        }
        //Get result and total elements
        long totalElement = countQuery.getResultList().size();
        List<RideDriverPost> result = new ArrayList<>();
        if (totalElement != 0)
            result = dataQuery.getResultList();
        return PageResponse.<RideDriverPost>builder()
                .totalPage((int) Math.ceil((double) totalElement / size))
                .currentPage(page)
                .pageSize(size)
                .totalElements(totalElement)
                .data(result)
                .build();
    }
}
