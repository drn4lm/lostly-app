import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import api from '../lib/axios'
import { useAuth } from '../contexts/AuthContext'
import { connectSocket, getSocket, disconnectSocket } from '../lib/socket'
import NavBar from '../components/NavBar'

const MessagePage = () => {
  const { id: otherId } = useParams()
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState('')
  const socketRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    const init = async () => {
      if (!user || !user.id) return
      setLoading(true)
      try {
        const res = await api.get('/getHistory', { params: { user1: user.id, user2: otherId } })
        setMessages(res.data || [])

        // connect socket
        const sock = connectSocket(user.id)
        socketRef.current = sock

        sock.on('connected', () => {
          console.log('socket connected')
        })

        sock.on('new_message', (msg) => {
          // only append messages relevant to this conversation
          const other = String(otherId)
          if (String(msg.senderID) === other || String(msg.recipientID) === other) {
            setMessages((m) => [...m, msg])
            // scroll to bottom
            setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 50)
          }
        })
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    init()

    return () => {
      const sock = socketRef.current || getSocket()
      if (sock) {
        sock.off('new_message')
      }
      // keep connection open for other pages; disconnect only if desired
      // disconnectSocket()
    }
  }, [user, otherId])

  const sendMessage = () => {
    if (!text.trim() || !user || !user.id) return
    const payload = { senderID: user.id, recipientID: otherId, content: text }
    const sock = socketRef.current || getSocket()
    if (sock && sock.connected) {
      sock.emit('send_message', payload)
      setMessages((m) => [...m, { senderID: user.id, recipientID: otherId, content: text, timestamp: new Date().toISOString() }])
      setText('')
      setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 50)
    } else {
      // Fallback to HTTP send
      api.post('/sendMessage', payload).then((res) => {
        setMessages((m) => [...m, res.data])
        setText('')
      }).catch(console.error)
    }
  }

  return (
    <>
      <NavBar />
    <div className="container mx-auto px-6 py-8">
      <h2 className="text-2xl font-semibold mb-4">Conversation</h2>
      {loading && <div>Loading...</div>}

      <div ref={listRef} className="border rounded p-4 h-96 overflow-y-auto bg-base-100">
        {messages.map((m, idx) => (
          <div key={idx} className={`mb-3 ${String(m.senderID) === String(user?.id) ? 'text-right' : 'text-left'}`}>
            <div className="inline-block px-3 py-2 rounded bg-primary/10">{m.content}</div>
            <div className="text-xs text-muted mt-1">{m.timestamp}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-4">
        <input className="input input-bordered flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message..." />
        <button className="btn btn-primary" onClick={sendMessage}>Send</button>
      </div>
    </div>
  </>

  )
}

export default MessagePage