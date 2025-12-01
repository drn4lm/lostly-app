import { io } from 'socket.io-client'
import api from './axios'

let socket = null

export function connectSocket(userID) {
  if (socket && socket.connected) return socket
  const base = api.defaults.baseURL || window.location.origin
  socket = io(base, {
    withCredentials: true,
    auth: { userID }
  })
  return socket
}

export function getSocket() {
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
