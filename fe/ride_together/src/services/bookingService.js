import API from "../config/api";

export async function createBooking({ bookingId, ridePostId, memberId, seat, status
}) {
    try {
        const response = await API.post("/booking", {
            bookingId,
            ridePostId, memberId, seat, status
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


export async function findBooking({ id, customerId, ridePostId, status, page, size }) {
    try {
        const response = await API.get("/booking", {
            params: {
                id,
                customerId,
                ridePostId,
                status,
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