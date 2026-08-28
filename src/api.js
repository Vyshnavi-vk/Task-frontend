import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export const loginUser = (data) => {
  return api.post('/api/auth/login', data)
}

export const registerUser = (data) => {
  return api.post('/api/auth/signup', data)
}

export const getTasks = (params = {}) => {
  return api.get('/api/task', { params })
}

export const getTask = (id) => {
  return api.get(`/api/task/${id}`)
}

export const createTask = (data) => {
  return api.post('/api/task', data)
}

export const updateTask = (id, data) => {
  return api.patch(`/api/task/${id}`, data)
}

export const deleteTask = (id) => {
  return api.delete(`/api/task/${id}`)
}

export default api
