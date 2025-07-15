import API from "../config/api";
export async function authenticate({ username, password }) {
  try {
    const response = await API.post("/auth/token", { username, password }, {
      headers: { 'Content-Type': 'application/json' },
      requiresAuth: false,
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


export async function logout() {
  try {
    const response = await API.post("/auth/logout", {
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