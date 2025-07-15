import API from "../config/api";

export async function validateOTP({ key, otp }) {
  try {
    const response = await API.post("/otp/validate", { key, otp }, {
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
