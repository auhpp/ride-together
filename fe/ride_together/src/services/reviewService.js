import API from "../config/api";

export async function createReview({ id, comment, rating, ridePostId}) {
    try {
        const response = await API.post("/review", {
            id, comment, rating, ridePostId
        }, {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}


export async function getReviews({ userId, page, size }) {
    try {
        const response = await API.get("/review", {
            params: {
                userId,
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