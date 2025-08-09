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


export async function findBooking({ id, customerId, ridePostId, statuses, page, size }) {
    try {
        const params = { id, customerId, ridePostId, statuses, page, size };

        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(([_, value]) => value !== "" && value != null)
        );

        const response = await API.get("/booking", {
            params: cleanParams,
            paramsSerializer: params => new URLSearchParams(params).toString(),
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
