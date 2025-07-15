import API from "../config/api";

export async function createRideRequest({ id, departureDate, seat,
    startLocation, startLocationLongitude, startLocationLatitude, endLocation,
    endLocationLongitude, endLocationLatitude, note, status, routes
}) {
    try {
        const response = await API.post("/ride_request", {
            id,
            departureDate, seat,
            startLocation, startLocationLongitude, startLocationLatitude, endLocation,
            endLocationLongitude, endLocationLatitude, note,
            status, routes
        }, {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}

export async function getRideRequests({ id, startLocationLongitude, startLocationLatitude,
    endLocationLongitude, endLocationLatitude, departureDate, distanceInMeters,
    userId, status, page, size, userEmail, userPhoneNumber, fullName }) {
    try {
        const response = await API.get("/ride_request", {
            params: {
                id,
                startLocationLongitude,
                startLocationLatitude,
                endLocationLongitude,
                endLocationLatitude,
                departureDate,
                distanceInMeters,
                userId,
                status,
                page,
                size,
                userEmail, userPhoneNumber, fullName
            },
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}


export async function deleteRideRequest({ id
}) {
    try {
        const response = await API.delete("/ride_request/" + id, {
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
