import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      try {
        const refreshToken = localStorage.getItem('refreshToken')
        const response = await axios.post(`${API_BASE_URL}/users/token/refresh/`, {
          refresh: refreshToken,
        })
        localStorage.setItem('accessToken', response.data.access)
        localStorage.setItem('refreshToken', response.data.refresh)
        originalRequest.headers.Authorization = `Bearer ${response.data.access}`
        return api(originalRequest)
      } catch (refreshError) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const authService = {
  register: (data) => api.post('/users/register/', data),
  login: (data) => api.post('/users/login/', data),
  getProfile: () => api.get('/users/profile/'),
  updateProfile: (data) => api.patch('/users/profile/', data),
  changePassword: (data) => api.post('/users/change-password/', data),
}

export const productService = {
  getProducts: (params) => api.get('/products/', { params }),
  getProduct: (slug) => api.get(`/products/${slug}/`),
  getCategories: () => api.get('/products/categories/'),
}

export const cartService = {
  getCart: () => api.get('/orders/cart/'),
  addToCart: (data) => api.post('/orders/cart/', data),
  updateCartItem: (id, data) => api.patch(`/orders/cart/item/${id}/`, data),
  removeFromCart: (id) => api.delete(`/orders/cart/item/${id}/`),
}

export const orderService = {
  checkout: (data) => api.post('/orders/checkout/', data),
  getOrders: () => api.get('/orders/orders/'),
  getOrder: (orderNumber) => api.get(`/orders/orders/${orderNumber}/`),
  debug: () => api.get('/orders/debug/'),
}

export const paymentService = {
  createPayment: (data) => api.post('/payments/', data),
  applyCoupon: (data) => api.post('/payments/coupons/apply/', data),
  verifyCoupon: (data) => api.post('/payments/coupons/verify/', data),
}

export default api