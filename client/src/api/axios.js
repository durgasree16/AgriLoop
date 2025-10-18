import axios from "axios";

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - Add auth token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          localStorage.removeItem("token");
          window.location.href = "/login";
          break;
        case 403:
          console.error("Access forbidden");
          break;
        case 404:
          console.error("Resource not found");
          break;
        case 500:
          console.error("Server error");
          break;
        default:
          console.error("An error occurred");
      }
    } else if (error.request) {
      console.error("No response from server");
    } else {
      console.error("Error setting up request");
    }
    return Promise.reject(error);
  }
);

// ------------------ APIs ------------------ //
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getProfile: () => api.get("/auth/me"),
  logout: () => {
    localStorage.removeItem("token");
    return Promise.resolve();
  },
};

export const listingsAPI = {
  getAll: () => api.get("/listings"),
  getMyListings: () => api.get("/listings/my-listings"),
  getById: (id) => api.get(`/listings/${id}`),
  create: (formData) =>
    api.post("/listings", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, data) => api.put(`/listings/${id}`, data),
  delete: (id) => api.delete(`/listings/${id}`),
};

export const ordersAPI = {
  getAll: () => api.get("/orders"),
  getMyOrders: () => api.get("/orders/my-orders"),
  getSales: () => api.get("/orders/sales"),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post("/orders", data),
  update: (id, data) => api.put(`/orders/${id}`, data),
  updateStatus: (id, status) =>
    api.patch(`/orders/${id}/status`, { status }),
  markAsPaid: (id) => api.patch(`/orders/${id}/pay`),
};

export const chatAPI = {
  getMessages: (listingId) => api.get(`/chat/listing/${listingId}`),
  getConversations: () => api.get("/chat/conversations"),
  getConversation: (userId) => api.get(`/chat/conversation/${userId}`),
  sendMessage: (data) => api.post("/chat", data),
  markAsRead: (messageId) => api.patch(`/chat/${messageId}/read`),
  getUnreadCount: () => api.get("/chat/unread/count"),
};

export const showcaseAPI = {
  getAll: () => api.get("/showcase"),
  getMyShowcase: () => api.get("/showcase/my-showcase"),
  getByCreator: (creatorId) => api.get(`/showcase/creator/${creatorId}`),
  getById: (id) => api.get(`/showcase/${id}`),
  getTopLiked: (limit = 10) =>
    api.get(`/showcase/top/liked?limit=${limit}`),
  create: (formData) =>
    api.post("/showcase", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, formData) =>
    api.put(`/showcase/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id) => api.delete(`/showcase/${id}`),
  like: (id) => api.post(`/showcase/${id}/like`),
};

export const profileAPI = {
  get: () => api.get("/profile"),
  getById: (userId) => api.get(`/profile/${userId}`),
  update: (data) => api.put("/profile", data),
  updateAvatar: (formData) =>
    api.put("/profile/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteAvatar: () => api.delete("/profile/avatar"),
  changePassword: (data) => api.put("/profile/change-password", data),
  getStats: () => api.get("/profile/stats"),
};

export const impactAPI = {
  getMyImpact: () => api.get("/impact"),
  getAllImpact: () => api.get("/impact/all"),
};

export default api;
