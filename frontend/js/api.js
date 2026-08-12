const API_BASE_URL = "http://127.0.0.1:8000";

async function apiRequest(
    endpoint,
    method = "GET",
    data = null,
    token = null
) {
    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (token) {
        options.headers["Authorization"] =
            `Bearer ${token}`;
    }

    if (data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        options
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.detail || "Something went wrong"
        );
    }

    return result;
}