import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import api from '../lib/axios'
import { useAuth } from '../contexts/AuthContext'
import { connectSocket, getSocket, disconnectSocket } from '../lib/socket'
import NavBar from '../components/NavBar'
import { formatDate } from '../lib/formatDate'

const MessagePage = () => {
  const { id: otherId } = useParams()
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState('')
  const [otherUserName, setOtherUserName] = useState('')
  const socketRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    const init = async () => {
      if (!user || !user.id) return
      setLoading(true)
      try {
        const res = await api.get('/getHistory', { params: { user1: user.id, user2: otherId } })
        setMessages(res.data || [])

        // fetch other user's name from posts or user conversations
        try {
          const postsRes = await api.get('/getAllPosts')
          const posts = postsRes.data || []
          const otherUserPost = posts.find(p => String(p.ownerID) === String(otherId))
          if (otherUserPost && otherUserPost.name) {
            setOtherUserName(otherUserPost.name)
          }
        } catch (err) {
          console.error('Failed to fetch other user name:', err)
        }

        // connect socket

        console.log('Connecting socket for user:', user.id)
        const sock = connectSocket(user.id)
        socketRef.current = sock

        // Remove all existing 'new_message' listeners before adding new one
        sock.off('new_message')

        const handleNewMessage = (msg) => {
          console.log('new_message received:', msg)
          console.log('Current user ID:', user.id, 'Other user ID:', otherId)
          console.log('Message senderID:', msg.senderID, 'Message recipientID:', msg.recipientID)
          
          // only append messages relevant to this conversation
          const other = String(otherId)
          const myId = String(user.id)
          
          // check if this message involves the other user in this conversation
          const isRelevant = (String(msg.senderID) === other || String(msg.recipientID) === other)
          const isSentByMe = String(msg.senderID) === myId
          
          console.log('isRelevant:', isRelevant, 'isSentByMe:', isSentByMe)
          
          if (isRelevant && !isSentByMe) {
            console.log('Message is for this conversation and from other user, adding to list')
            setMessages((m) => [...m, msg])
            // scroll to bottom
            setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 50)
          } else {
            console.log('Message skipped - either not relevant or sent by me')
          }
        }

        sock.on('connected', () => {
          console.log('socket connected event received')
        })

        sock.on('joined', (data) => {
          console.log('joined room:', data)
        })

        sock.on('new_message', handleNewMessage)

        sock.on('error', (err) => {
          console.error('Socket error:', err)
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
        sock.off('connected')
        sock.off('joined')
        sock.off('error')
      }
      // keep connection open for other pages
      // disconnectSocket()
    }
  }, [user, otherId])

  const sendMessage = () => {
    if (!text.trim() || !user || !user.id) return
    const payload = { senderID: user.id, recipientID: otherId, content: text }
    console.log('Sending message via socket:', payload)
    const sock = socketRef.current || getSocket()
    if (sock && sock.connected) {
      console.log('Socket is connected, emitting send_message')
      sock.emit('send_message', payload)
      setMessages((m) => [...m, { senderID: user.id, recipientID: otherId, content: text, timestamp: new Date().toISOString() }])
      setText('')
      setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 50)
    } else {
      console.log('Socket not connected, using HTTP fallback')
      api.post('/sendMessage', payload).then((res) => {
        setMessages((m) => [...m, res.data])
        setText('')
      }).catch(console.error)
    }
  }

  return (
    <>
      <NavBar />
    <div className="container mx-auto px-6 py-8 max-w-4xl">
      <h2 className="text-2xl font-semibold mb-4">Conversation with {otherUserName || 'User'}</h2>
      {loading && (
        <div className="flex justify-center items-center py-20">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      )}

      <div ref={listRef} className="border border-base-300 rounded-lg p-6 h-[500px] overflow-y-auto bg-base-100 space-y-4">
        {messages.map((m, idx) => {
          const isMe = String(m.senderID) === String(user?.id);
          return (
            <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                <div 
                  className={`px-4 py-3 rounded-2xl shadow-sm ${
                    isMe 
                      ? 'bg-success text-success-content rounded-br-sm' 
                      : 'bg-base-200 text-base-content rounded-bl-sm'
                  }`}
                >
                  <p className="break-words">{m.content}</p>
                </div>
                <div className={`text-xs text-base-content/50 mt-1 px-2`}>
                  {formatDate(m.timestamp)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-2 mt-4">
        <input 
          className="input input-bordered flex-1" 
          value={text} 
          onChange={(e) => setText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Write a message..." 
        />
        <button className="btn btn-primary" onClick={sendMessage}>Send</button>
      </div>
    </div>
  </>

  )
}

export default MessagePage