import API from "../config/api";

export async function createConversation({ id, name, type, userConversations
}) {
    try {
        const response = await API.post("/conversation", {
            id, name, type, userConversations
        }, {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}

export async function updateConversation({ id, name, type, userConversations, status
}) {
    try {
        const response = await API.post("/conversation/update", {
            id, name, type, userConversations, status
        }, {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}

export async function getMessages({ id, page, size
}) {
    try {
        const response = await API.get("/conversation/" + id + "/message", {
            params: {
                id, page, size
            }
        }, {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}

export async function getConversations({ page, size
}) {
    try {
        const response = await API.get("/conversation", {
            params: {
                page, size
            }
        }, {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}

export async function findConversationId({ id
}) {
    try {
        const response = await API.get("/conversation/" + id, {
            params: {
                id
            }
        }, {
            headers: { 'Content-Type': 'application/json' },
            requiresAuth: true
        });
        return response.data;
    } catch (err) {
        throw err;
    }
}