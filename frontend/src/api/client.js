import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('access_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const { data } = await axios.post('/api/auth/token/refresh/', { refresh })
          localStorage.setItem('access_token', data.access)
          original.headers.Authorization = `Bearer ${data.access}`
          return api(original)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register: d => api.post('/auth/register/', d),
  login: d => api.post('/auth/login/', d),
  profile: () => api.get('/auth/profile/'),
  updateProfile: d => api.patch('/auth/profile/', d),
  changePassword: d => api.post('/auth/change-password/', d),
  leaderboard: () => api.get('/auth/leaderboard/'),
}

export const quizAPI = {
  list: params => api.get('/quiz/', { params }),
  detail: id => api.get(`/quiz/${id}/`),
  take: id => api.get(`/quiz/${id}/take/`),
  create: d => api.post('/quiz/', d),
  update: (id, d) => api.patch(`/quiz/${id}/`, d),
  delete: id => api.delete(`/quiz/${id}/`),
  submit: (id, d) => api.post(`/quiz/${id}/submit/`, d),
  leaderboard: id => api.get(`/quiz/${id}/leaderboard/`),
  categories: () => api.get('/quiz/categories/'),
  myAttempts: () => api.get('/quiz/attempts/my/'),
  attemptDetail: id => api.get(`/quiz/attempts/${id}/`),
  dashboardStats: () => api.get('/quiz/dashboard/stats/'),
  questions: qid => api.get(`/quiz/${qid}/questions/`),
  createQuestion: (qid, d) => api.post(`/quiz/${qid}/questions/`, d),
  updateQuestion: (qid, id, d) => api.patch(`/quiz/${qid}/questions/${id}/`, d),
  deleteQuestion: (qid, id) => api.delete(`/quiz/${qid}/questions/${id}/`),
}

export default api
