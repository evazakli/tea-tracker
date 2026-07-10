// Flask backend'inizin adresini buraya yazın.
// Yerelde çalıştırıyorsanız http://localhost:5000, yayına aldıktan sonra
// Render/Railway/PythonAnywhere URL'nizle değiştirin.
const API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:5000"
  : "https://REPLACE-WITH-YOUR-BACKEND-URL";

const Api = {
  async _handle(res) {
    if (!res.ok) {
      let msg = `İstek başarısız (${res.status})`;
      try {
        const body = await res.json();
        msg = body.error || msg;
      } catch (_) {}
      throw new Error(msg);
    }
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) return res.json();
    return res;
  },

  async get(path) {
    const res = await fetch(`${API_BASE}${path}`);
    return this._handle(res);
  },

  async post(path, data) {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return this._handle(res);
  },

  async put(path, data) {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return this._handle(res);
  },

  async del(path) {
    const res = await fetch(`${API_BASE}${path}`, { method: "DELETE" });
    return this._handle(res);
  },

  async health() {
    const res = await fetch(`${API_BASE}/api/health`);
    return this._handle(res);
  },
};
