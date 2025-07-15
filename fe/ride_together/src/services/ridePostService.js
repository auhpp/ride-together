import API from "../config/api";

export async function createRidePost({ id, departureDate, departureTime, seat,
    startLocation, startLocationLongitude, startLocationLatitude, endLocation,
    endLocationLongitude, endLocationLatitude, price, priceType, note, vehicleId, status, routes
}) {
    try {
        const response = await API.post("/ride_post", {
            id,
            departureDate, departureTime, seat,
            startLocation, startLocationLongitude, startLocationLatitude, endLocation,
            endLocationLongitude, endLocationLatitude, price, priceType, note, vehicleId,
            status, routes
        }, {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true,
            validateStatus: () => true,
        });

        return response.data;
    } catch (err) {
        if (err.response && err.response.data) {
            return err.response.data;
        }

        return {
            code: 500,
            message: 'Network error',
            error: err.message,
        };
    }
}

export async function findRidePost({ id, startLocationLongitude, startLocationLatitude,
    endLocationLongitude, endLocationLatitude, departureDate, seat, distanceInMeters,
    userId, customerId, status, page, size, userEmail, userPhoneNumber, fullName }) {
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
                status,
                page,
                size,
                userEmail, userPhoneNumber, fullName
            },
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true,
            validateStatus: () => true,
        });

        return response.data;
    } catch (err) {
        if (err.response && err.response.data) {
            return err.response.data;
        }

        return {
            code: 500,
            message: 'Network error',
            error: err.message,
        };
    }
}


export async function deleteRidePost({
    id
}) {
    try {
        const response = await API.delete("/ride_post/" + id, {
            requiresAuth: true,
            headers: { 'Content-Type': 'application/json' },
            validateStatus: () => true,
        });

        return response.data;
    } catch (err) {
        if (err.response && err.response.data) {
            return err.response.data;
        }

        return {
            code: 500,
            message: 'Network error',
            error: err.message,
        };
    }
}