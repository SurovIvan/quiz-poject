import api from './axios.js'

export async function createRoom(payload) {
  const { data } = await api.post('/rooms', payload)
  return data
}

export async function getRoomByCode(roomCode) {
  const { data } = await api.get(`/rooms/${roomCode}`)
  return data
}

export async function getRoomQr(roomCode) {
  const { data } = await api.get(`/rooms/${roomCode}/qr`)
  return data
}

export async function joinRoom(payload) {
  const { data } = await api.post('/rooms/join', payload)
  return data
}
