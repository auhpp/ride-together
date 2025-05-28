import API from "../config/api";

export async function sendOTPByEmail({ email, emailType }) {
    try {
      const response = await API.post("/users/otp", { email, emailType }, {
        requiresAuth: false
      });

      return response.data;
    } catch (err) {
      throw err; 
    }
}

export async function createUser({ username, password, otp }) {
  try {
    const response = await API.post("/users/register", { username, password, otp }, {
      requiresAuth: false
    });

    return response.data;
  } catch (err) {
    throw err; 
  }
}

export async function resetPassword({ email, newPassword }) {
  try {
    const response = await API.post("/users/reset_password", { email, newPassword }, {
      requiresAuth: false
    });

    return response.data;
  } catch (err) {
    throw err; 
  }
}

