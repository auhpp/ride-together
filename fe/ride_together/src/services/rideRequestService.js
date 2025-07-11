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


