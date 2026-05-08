import api from './axios.js'

export async function createQuiz(payload) {
  const { data } = await api.post('/quizzes', payload)
  return data
}

export async function getMyQuizzes() {
  const { data } = await api.get('/quizzes')
  return data
}

export async function getPublicQuizzes() {
  const { data } = await api.get('/quizzes/public')
  return data
}

export async function getQuizById(quizId) {
  const { data } = await api.get(`/quizzes/${quizId}`)
  return data
}

export async function updateQuiz(quizId, payload) {
  const { data } = await api.put(`/quizzes/${quizId}`, payload)
  return data
}

export async function deleteQuiz(quizId) {
  const { data } = await api.delete(`/quizzes/${quizId}`)
  return data
}

export async function publishQuiz(quizId) {
  const { data } = await api.post(`/quizzes/${quizId}/publish`)
  return data
}

export async function unpublishQuiz(quizId) {
  const { data } = await api.post(`/quizzes/${quizId}/unpublish`)
  return data
}

export async function addQuestion(quizId, payload) {
  const { data } = await api.post(`/quizzes/${quizId}/questions`, payload)
  return data
}

export async function addAnswerOption(quizId, questionId, payload) {
  const { data } = await api.post(`/quizzes/${quizId}/questions/${questionId}/options`, payload)
  return data
}
