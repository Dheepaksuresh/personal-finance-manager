const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (typeof data.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data.detail) && data.detail.length > 0) {
        message = data.detail.map((item) => item.msg).join(", ");
      }
    } catch {
      // Fall back to generic status message when response body is not JSON.
    }
    throw new Error(message);
  }

  return response.json();
}

export function fetchSummary() {
  return request("/summary");
}

export function fetchMonthlySummary() {
  return request("/monthly-summary");
}

export function fetchTransactions({ search = "", category = "All", type = "all" } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (category && category !== "All") params.set("category", category);
  if (type && type !== "all") params.set("type", type);

  const query = params.toString();
  return request(`/transactions${query ? `?${query}` : ""}`);
}

export function createTransaction(payload) {
  return request("/transactions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateTransaction(id, payload) {
  return request(`/transactions/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteTransaction(id) {
  return request(`/transactions/${id}`, {
    method: "DELETE",
  });
}
