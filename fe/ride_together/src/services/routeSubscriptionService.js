import API from "../config/api";

export async function createRouteSubscription({ id,
    startLocation, startLocationLongitude, startLocationLatitude, endLocation,
    endLocationLongitude, endLocationLatitude,
}) {
    try {
        const response = await API.post("/route_subscription", {
            id,
            startLocation, startLocationLongitude, startLocationLatitude, endLocation,
            endLocationLongitude, endLocationLatitude,
        }, {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}

export async function getRouteScriptions({ page, size }) {
    try {
        const response = await API.get("/route_subscription", {
            params: {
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


export async function deleteRouteSubscription({ id
}) {
    try {
        const response = await API.delete("/route_subscription/" + id, {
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