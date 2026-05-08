import api from './axios.js'

export async function getStats() {
  const { data } = await api.get('/users/stats')
  return data
}

export async function getHistory() {
  const { data } = await api.get('/users/history')
  return data
}

export async function getOrganizerHistory() {
  const { data } = await api.get('/users/organizer-history')
  return data
}

export async function updateProfile(payload) {
  const { data } = await api.put('/users/profile', payload)
  return data
}

export async function changePassword(payload) {
  const { data } = await api.put('/users/me/password', payload)
  return data
}
