import API from "../config/api";

export async function countUnSeenMessage() {
    try {
        const response = await API.get("/message/seen/count", {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}