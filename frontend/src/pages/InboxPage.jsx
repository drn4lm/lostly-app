import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/axios'
import { useAuth } from '../contexts/AuthContext'
import NavBar from '../components/NavBar'

const InboxPage = () => {
  const { user } = useAuth()
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchConversations = async () => {
      if (!user || !user.id) return
      setLoading(true)
      setError(null)
      try {
        const res = await api.get('/getUserConversations', { params: { userID: user.id } })
        setConversations(res.data || [])
      } catch (err) {
        setError('Failed to load conversations')
      } finally {
        setLoading(false)
      }
    }
    fetchConversations()
  }, [user])

  return (
    <>
      <NavBar />
    <div className="container mx-auto px-6 py-8">
      <h2 className="text-2xl font-semibold mb-4">Inbox</h2>
      {loading && <div>Loading...</div>}
      {error && <div className="text-error">{error}</div>}
      {!loading && conversations.length === 0 && <div className="text-muted">No conversations yet.</div>}

      <div className="space-y-3">
        {conversations.map((c) => (
          <div key={c.conversationWith} className="card p-4 hover:cursor-pointer" onClick={() => navigate(`/message/${c.conversationWith}`)}>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{c.userInfo?.name || c.conversationWith}</div>
                <div className="text-sm text-muted mt-1">{c.lastMessage?.content ?? 'No messages yet'}</div>
              </div>
              <div className="text-xs text-muted">{c.lastMessage?.timestamp}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
    </>
  )
}

export default InboxPage