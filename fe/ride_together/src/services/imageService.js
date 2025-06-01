import API from "../config/api";

export async function getImage({ folder, fileName }) {
    try {
        const response = await API.get("/image?folder=" + folder + "&fileName=" + fileName, {
            requiresAuth: true
        });

        return response.data;
    } catch (err) {
        throw err;
    }
}
