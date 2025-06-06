import API from "../config/api";

export async function getImage({ folder, fileName, userEmail }) {
    try {
        const response = await API.get("/image?folder=" + folder + "&fileName=" + fileName + "&userEmail=" + userEmail, {
            requiresAuth: true
        });

        return response.data;
    } catch (err) {
        throw err;
    }
}
