package com.ride_together.repository.custom.impl;

import com.ride_together.dto.request.RidePostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.entity.RidePost;
import com.ride_together.repository.custom.RidePostRepositoryCustom;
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

    private void handleQuery(RidePostSearchRequest req, StringBuilder where, Map<String, Object> params) {
        if (req.getStartLocationLatitude() != null && req.getStartLocationLongitude() != null) {
            where.append(" AND ST_DWithin(" +
                    "rp.start_location_coordinates, " +
                    "ST_SetSRID(ST_MakePoint(:startLongitude,:startLatitude), 4326), " +
                    ":distanceInMeters) ");
            params.put("startLongitude", req.getStartLocationLongitude());
            params.put("startLatitude", req.getStartLocationLatitude());
            params.put("distanceInMeters", req.getDistanceInMeters());
        }
        if (req.getEndLocationLatitude() != null && req.getEndLocationLongitude() != null) {
            where.append(" AND ST_DWithin(" +
                    "rp.end_location_coordinates, " +
                    "ST_SetSRID(ST_MakePoint(:endLongitude, :endLatitude), 4326)," +
                    " :distanceInMeters) ");
            params.put("endLongitude", req.getEndLocationLongitude());
            params.put("endLatitude", req.getEndLocationLatitude());
            params.put("distanceInMeters", req.getDistanceInMeters());
        }
        if (req.getDepartureDate() != null) {
            where.append(" AND rp.departure_date = :departureDate ");
            params.put("departureDate", req.getDepartureDate());
        }
        if (req.getSeat() != null) {
            where.append(" AND rp.seat >= :seat ");
            params.put("seat", req.getSeat());
        }
    }

    @Override
    public PageResponse<RidePost> findWithinDistance(RidePostSearchRequest ridePostRequest, int page, int size) {
        StringBuilder query = new StringBuilder(" SELECT rp.* FROM ride_post rp ");
        StringBuilder where = new StringBuilder(" WHERE 1 = 1 ");
        Map<String, Object> params = new HashMap<>();
        handleQuery(ridePostRequest, where, params);
        query.append(where);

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
