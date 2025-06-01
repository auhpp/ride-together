import API from "../config/api";

export async function createVehicle({
    id, brand, color, manufactureYear, seat, type, model
}) {
    try {
        const response = await API.post("/vehicle", { id, brand, color, manufactureYear, seat, type, model }, {
            requiresAuth: true,
            headers: { 'Content-Type': 'application/json' },
        });

        return response.data;
    } catch (err) {
        throw err;
    }
}

export async function getVehicles({
    page, size
}) {
    try {
        const response = await API.get("/vehicle?page=" + page + "&size=" + size, {
            requiresAuth: true,
            headers: { 'Content-Type': 'application/json' },
        });

        return response.data;
    } catch (err) {
        throw err;
    }
}

export async function deleteVehicle({
    id
}) {
    try {
        const response = await API.delete("/vehicle/" + id, {
            requiresAuth: true,
            headers: { 'Content-Type': 'application/json' },
        });

        return response.data;
    } catch (err) {
        throw err;
    }
}