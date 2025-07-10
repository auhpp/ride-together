package com.ride_together.repository.custom.impl;

import com.ride_together.dto.request.RidePostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.entity.RidePost;
import com.ride_together.repository.custom.RidePostRepositoryCustom;
import com.ride_together.util.StringUtil;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import org.springframework.stereotype.Repository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class RidePostRepositoryImpl implements RidePostRepositoryCustom {
    @PersistenceContext
    private EntityManager entityManager;

    private void joinTable(RidePostSearchRequest req, StringBuilder query) {
        if (req.getUserId() != null) {
            query.append(" INNER JOIN vehicle v on v.id = rp.vehicle_id ");
        }
        if (req.getCustomerId() != null) {
            query.append(" INNER JOIN booking b on b.ride_post_id = rp.id ");
        }
        if (StringUtil.validate(req.getFullName()) || StringUtil.validate(req.getUserEmail()) ||
                StringUtil.validate(req.getUserPhoneNumber())
        ) {
            query.append(" INNER JOIN vehicle v on v.id = rp.vehicle_id " +
                    " INNER JOIN users u on u.id = v.user_id ");
        }
        if (req.getSeat() != null) {
            query.append(" LEFT JOIN booking b on b.ride_post_id = rp.id AND b.status IN ('WAIT', 'CONFIRM')");
        }
    }

    private void handleQuery(RidePostSearchRequest req, StringBuilder where, Map<String, Object> params) {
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
            where.append(" AND rp.departure_date >= :departureDate " +
                    " AND rp.departure_date >= CURRENT_DATE ");
            params.put("departureDate", req.getDepartureDate());
        }

        if (req.getId() != null) {
            where.append(" AND rp.id = :id ");
            params.put("id", req.getId());
        }
        if (req.getUserId() != null) {
            where.append(" AND v.user_id = :userId ");
            params.put("userId", req.getUserId());
        }
        if (req.getCustomerId() != null) {
            where.append(" AND b.user_id = :customerId ");
            params.put("customerId", req.getCustomerId());
        }
        if (StringUtil.validate(req.getStatus())) {
            where.append("  AND rp.status = :status ");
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
    public PageResponse<RidePost> findWithinDistance(RidePostSearchRequest ridePostRequest, int page, int size) {
        StringBuilder query = new StringBuilder(" SELECT rp.* FROM ride_post rp ");
        joinTable(ridePostRequest, query);
        StringBuilder where = new StringBuilder(" WHERE 1 = 1 ");
        Map<String, Object> params = new HashMap<>();
        handleQuery(ridePostRequest, where, params);
        query.append(where);
        query.append(" GROUP BY rp.id ");
        if (ridePostRequest.getSeat() != null) {
            query.append(" HAVING (rp.seat - COALESCE(SUM(b.seat), 0)) >= :seat ");
            params.put("seat", ridePostRequest.getSeat());
        }
        query.append(" ORDER BY rp.created_at DESC");
        Query countQuery = entityManager.createNativeQuery(query.toString());
        Query dataQuery = entityManager.createNativeQuery(query.toString(), RidePost.class)
                .setFirstResult((page - 1) * size)
                .setMaxResults(size);
        // Set all parameters
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            countQuery.setParameter(entry.getKey(), entry.getValue());
            dataQuery.setParameter(entry.getKey(), entry.getValue());
        }
        //Get result and total elements
        long totalElement = countQuery.getResultList().size();
        List<RidePost> result = dataQuery.getResultList();
        return PageResponse.<RidePost>builder()
                .totalPage((int) Math.ceil((double) totalElement / size))
                .currentPage(page)
                .pageSize(size)
                .totalElements(totalElement)
                .data(result)
                .build();
    }
}
