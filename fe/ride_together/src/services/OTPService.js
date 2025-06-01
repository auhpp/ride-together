import API from "../config/api";

export async function validateOTP({ key, otp }) {
  try {
    const response = await API.post("/otp/validate", { key, otp }, {
      headers: { 'Content-Type': 'application/json' },
      requiresAuth: false
    });

    return response.data;
  } catch (err) {
    throw err;
  }
}
