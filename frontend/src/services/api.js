import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request Interceptor: Inject JWT token into headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  login: async (username, password) => {
    // FastAPI expects form urlencoded data for OAuth2 password grant
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    const response = await api.post('/api/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },
  register: async (username, email, password, address = '', phone = '') => {
    const response = await api.post('/api/auth/register', {
      username,
      email,
      password,
      address,
      phone,
    });
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await api.put('/api/auth/update', data);
    return response.data;
  },
};

export const foodsAPI = {
  getFoods: async (params = {}) => {
    const response = await api.get('/api/foods', { params });
    return response.data;
  },
  getCategories: async () => {
    const response = await api.get('/api/foods/categories');
    return response.data;
  },
  getFoodItem: async (id) => {
    const response = await api.get(`/api/foods/${id}`);
    return response.data;
  },
  getReviews: async (foodId) => {
    const response = await api.get(`/api/foods/${foodId}/reviews`);
    return response.data;
  },
  addReview: async (foodId, rating, comment) => {
    const response = await api.post(`/api/foods/${foodId}/reviews`, {
      rating,
      comment,
    });
    return response.data;
  },
};

export const cartAPI = {
  getCart: async () => {
    const response = await api.get('/api/cart');
    return response.data;
  },
  addCartItem: async (foodItemId, quantity = 1, selectedCustomizations = null) => {
    const response = await api.post('/api/cart/add', {
      food_item_id: foodItemId,
      quantity,
      selected_customizations: selectedCustomizations ? JSON.stringify(selectedCustomizations) : null,
    });
    return response.data;
  },
  updateCartItem: async (id, quantity, selectedCustomizations = null) => {
    const response = await api.put(`/api/cart/update/${id}`, {
      quantity,
      selected_customizations: selectedCustomizations ? JSON.stringify(selectedCustomizations) : null,
    });
    return response.data;
  },
  removeCartItem: async (id) => {
    const response = await api.delete(`/api/cart/remove/${id}`);
    return response.data;
  },
  clearCart: async () => {
    const response = await api.delete('/api/cart/clear');
    return response.data;
  },
};

export const ordersAPI = {
  createOrder: async (deliveryAddress, deliveryPhone = '') => {
    const response = await api.post('/api/orders/create', {
      delivery_address: deliveryAddress,
      delivery_phone: deliveryPhone,
    });
    return response.data;
  },
  getMyOrders: async () => {
    const response = await api.get('/api/orders/my-orders');
    return response.data;
  },
  getOrderDetails: async (id) => {
    const response = await api.get(`/api/orders/${id}`);
    return response.data;
  },
  // Simulate order status updates (Dev helper)
  updateOrderStatus: async (id, status) => {
    const response = await api.post(`/api/orders/${id}/update-status`, { status });
    return response.data;
  },
};

export const chatbotAPI = {
  sendMessage: async (message, context = null) => {
    const response = await api.post('/api/chatbot/message', {
      message,
      context,
    });
    return response.data;
  },
};

export default api;
export { API_BASE_URL };
