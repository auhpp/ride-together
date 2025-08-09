import API from "../config/api";

export async function sendOTPByEmail({ email, emailType }) {
  try {
    const response = await API.post("/users/otp", { email, emailType }, {
      requiresAuth: false,
      headers: { 'Content-Type': 'application/json' },
    });

    return response.data;
  } catch (err) {
    throw err;
  }
}

export async function createUser({ username, password, otp }) {
  try {
    const response = await API.post("/users/register", { username, password, otp }, {
      headers: { 'Content-Type': 'application/json' },
      requiresAuth: false
    });

    return response.data;
  } catch (err) {
    throw err;
  }
}

export async function forgetPassword({ key, otp, newPassword, oldPassword }) {
  try {
    const response = await API.post("/users/forget_password", {
      newPassword, oldPassword,
      otpValidateRequest: {
        key,
        otp
      }
    }, {
      requiresAuth: false,
      headers: { 'Content-Type': 'application/json' },
      validateStatus: () => true,
    });

    return response.data;
  } catch (err) {
    throw err;
  }
}

export async function resetPassword({ newPassword, oldPassword }) {
  try {
    const response = await API.post("/users/reset_password", {
      newPassword, oldPassword
    }, {
      requiresAuth: true,
      headers: { 'Content-Type': 'application/json' },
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



export async function uploadAvatar(file) {
  try {
    const formData = new FormData();
    formData.append('file', file);
    const response = await API.post("/users/avatar", formData, {
      requiresAuth: true,
      headers: { 'Content-Type': 'multipart/form-data' },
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

export async function getMyInfo() {
  try {
    const response = await API.get("/users/my_info", {
      requiresAuth: true
    });

    return response.data;
  } catch (err) {
    throw err;
  }
}

export async function updateUser({ id, fullName, address, phoneNumber, gender, dateOfBirth, biography,
  drivingExperience, status }) {
  try {
    const response = await API.post("/users", {
      id, fullName, address, phoneNumber, gender, dateOfBirth, biography,
      drivingExperience, status
    }, {
      requiresAuth: true,
      headers: { 'Content-Type': 'application/json' },
    });

    return response.data;
  } catch (err) {
    throw err;
  }
}

export async function findUserById({ id }) {
  try {
    const response = await API.get("/users/" + id, {
      requiresAuth: true
    });

    return response.data;
  } catch (err) {
    throw err;
  }
}


export async function getUsers({ id, email, fullName, phoneNumber, status, page, size, roleId }) {
  try {
    const response = await API.get("/users", {
      params: {
        id, email, fullName, phoneNumber, status,
        page,
        roleId,
        size,
      },
      headers: { 'Content-Type': 'application/json' },
      requiresAuth: true
    });
    return response.data;
  } catch (err) {
    throw err;
  }
}

export async function changeRole({ userId, id }) {
  try {
    const response = await API.post("/users/" + userId + "/role/" + id, {
      requiresAuth: true,
      headers: { 'Content-Type': 'application/json' },
    });

    return response.data;
  } catch (err) {
    throw err;
  }
}