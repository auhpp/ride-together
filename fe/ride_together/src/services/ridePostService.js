import API from "../config/api";

export async function createRidePost({ id, departureDate, departureTime, seat,
    startLocation, startLocationLongitude, startLocationLatitude, endLocation,
    endLocationLongitude, endLocationLatitude, price, priceType, note, vehicleId, status
}) {
    try {
        const response = await API.post("/ride_post", {
            id,
            departureDate, departureTime, seat,
            startLocation, startLocationLongitude, startLocationLatitude, endLocation,
            endLocationLongitude, endLocationLatitude, price, priceType, note, vehicleId,
            status
        }, {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}

export async function findRidePost({ id, startLocationLongitude, startLocationLatitude,
    endLocationLongitude, endLocationLatitude, departureDate, seat, distanceInMeters,
    userId, customerId, page, size }) {
    try {
        const response = await API.get("/ride_post", {
            params: {
                id,
                startLocationLongitude,
                startLocationLatitude,
                endLocationLongitude,
                endLocationLatitude,
                departureDate,
                seat,
                distanceInMeters,
                userId,
                customerId,
                page,
                size,
            },
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}


export async function deleteRidePost({
    id
}) {
    try {
        const response = await API.delete("/ride_post/" + id, {
            requiresAuth: true,
            headers: { 'Content-Type': 'application/json' },
        });

        return response.data;
    } catch (err) {
        throw err;
    }
}