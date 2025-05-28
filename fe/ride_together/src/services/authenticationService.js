import API from "../config/api";

export async function authenticate({ username, password }) {
    try {
      const response = await API.post("/auth/token", { username, password }, {
        requiresAuth: false
      });

      return response.data;
    } catch (err) {
      throw err; // hoặc return null
    }
}
