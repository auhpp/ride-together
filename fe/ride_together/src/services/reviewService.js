import API from "../config/api";

export async function createReview({ id, comment, rating, bookingId }) {
    try {
        const response = await API.post("/review", {
            id, comment, rating, bookingId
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


export async function getReviews({ userId, ridePostId, customerId, page, size }) {
    try {
        const response = await API.get("/review", {
            params: {
                userId,
                ridePostId,
                customerId,
                page,
                size,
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