import api from './axios.js'

export async function startSession(sessionId) {
  const { data } = await api.post(`/rooms/${sessionId}/start`)
  return data
}

export async function leaveSession(sessionId) {
  const { data } = await api.post(`/rooms/${sessionId}/leave`)
  return data
}

export async function finishSession(sessionId) {
  const { data } = await api.post(`/rooms/${sessionId}/finish`)
  return data
}

export async function abortSession(sessionId) {
  const { data } = await api.post(`/rooms/${sessionId}/abort`)
  return data
}

export async function getParticipants(sessionId) {
  const { data } = await api.get(`/rooms/${sessionId}/participants`)
  return data
}

export async function getLeaderboard(sessionId) {
  const { data } = await api.get(`/rooms/${sessionId}/leaderboard`)
  return data
}

export async function getResults(sessionId) {
  const { data } = await api.get(`/rooms/${sessionId}/results`)
  return data
}

export async function getReview(sessionId) {
  const { data } = await api.get(`/rooms/${sessionId}/review`)
  return data
}
