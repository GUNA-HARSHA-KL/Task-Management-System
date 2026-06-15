const Api = {
  getToken() {
    return localStorage.getItem(CONFIG.TOKEN_KEY);
  },

  getHeaders(includeJson = true) {
    const headers = {};
    if (includeJson) headers["Content-Type"] = "application/json";
    const token = this.getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
  },

  async request(path, options = {}) {
    const url = `${CONFIG.API_BASE_URL}${path}`;
    const config = {
      ...options,
      headers: { ...this.getHeaders(options.body !== undefined), ...options.headers },
    };

    try {
      const response = await fetch(url, config);
      const contentType = response.headers.get("content-type");
      let data = null;
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else if (response.status !== 204) {
        data = await response.text();
      }

      if (!response.ok) {
        const message =
          (data && (data.message || data.error)) ||
          `Request failed (${response.status})`;
        const err = new Error(message);
        err.status = response.status;
        err.data = data;
        throw err;
      }
      return data;
    } catch (error) {
      if (error.status) throw error;
      throw new Error("Unable to reach the server. Is the backend running?");
    }
  },

  get(path) {
    return this.request(path, { method: "GET" });
  },

  post(path, body) {
    return this.request(path, {
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  },

  put(path, body) {
    return this.request(path, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },

  delete(path) {
    return this.request(path, { method: "DELETE" });
  },
};
