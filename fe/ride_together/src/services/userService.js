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

export async function resetPassword({ email, newPassword }) {
  try {
    const response = await API.post("/users/reset_password", { email, newPassword }, {
      requiresAuth: false,
      headers: { 'Content-Type': 'application/json' },
    });

    return response.data;
  } catch (err) {
    throw err;
  }
}


export async function uploadAvatar(file) {
  try {
    const formData = new FormData();
    formData.append('file', file);
    const response = await API.post("/users/avatar", formData, {
      requiresAuth: true,
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    return response.data;
  } catch (err) {
    throw err;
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


export async function getUsers({ id, email, fullName, phoneNumber, status, page, size }) {
  try {
    const response = await API.get("/users", {
      params: {
        id, email, fullName, phoneNumber, status,
        page,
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