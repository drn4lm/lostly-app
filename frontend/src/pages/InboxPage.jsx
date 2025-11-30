import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/axios'
import { useAuth } from '../contexts/AuthContext'
import NavBar from '../components/NavBar'
import { formatDate } from '../lib/formatDate'
import { MessageSquare } from 'lucide-react'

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
      <h2 className="text-3xl font-bold mb-6">Inbox</h2>
      {loading && (
        <div className="flex justify-center items-center py-20">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      )}
      {error && <div className="alert alert-error">{error}</div>}
      {!loading && conversations.length === 0 && (
        <div className="text-center py-20">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-base-content/40" />
          <p className="text-lg text-base-content/60">No conversations yet.</p>
          <p className="text-sm text-base-content/40 mt-2">Start a conversation by messaging someone from their post.</p>
        </div>
      )}

      <div className="space-y-3">
        {conversations.map((c) => (
          <div 
            key={c.conversationWith} 
            className="card bg-base-100 shadow-sm hover:shadow-md transition-all p-5 cursor-pointer border border-base-300"
            onClick={() => navigate(`/message/${c.conversationWith}`)}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="avatar placeholder">
                    <div className="bg-primary text-primary-content rounded-full w-10 h-10">
                      <span className="text-sm">{(c.userInfo?.name || 'U')[0].toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="font-semibold text-lg">{c.userInfo?.name || `User ${c.conversationWith}`}</div>
                </div>
                <div className="text-sm text-base-content/70 truncate pl-12">
                  {c.lastMessage?.content ?? 'No messages yet'}
                </div>
              </div>
              <div className="text-xs text-base-content/50 whitespace-nowrap">
                {formatDate(c.lastMessage?.timestamp)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
    </>
  )
}

export default InboxPage