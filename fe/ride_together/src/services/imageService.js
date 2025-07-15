import API from "../config/api";

export async function getImage({ folder, fileName, userEmail }) {
    try {
        const response = await API.get("/image?folder=" + folder + "&fileName=" + fileName + "&userEmail=" + userEmail, {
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
