import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import NavBar from '../components/NavBar'
import api from '../lib/axios'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { connectSocket, getSocket } from '../lib/socket'
import { useNavigate } from 'react-router-dom'

const PostDetailPage = () => {
  const { id } = useParams()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await api.get('/getAllPosts')
        const posts = res.data || []
        const found = posts.find(p => String(p.postID) === String(id) || String(p.id) === String(id) || String(p.post_id) === String(id))
        if (!found) setError('Post not found')
        else setPost(found)
      } catch (err) {
        console.error('Failed to load post', err)
        setError('Failed to load post')
      } finally {
        setLoading(false)
      }
    }

    fetchPost()
  }, [id])

  const startChat = () => {
    // Ensure user is logged in
    if (!user || !user.id) {
      toast.error('You must be logged in to message')
      navigate('/auth')
      return
    }

    try {
      // connect socket using authenticated user id
      const sock = getSocket() || connectSocket(user.id)
      if (sock && sock.connected) {
        // navigate to conversation with the post owner (use post.postID as recipient)
        navigate(`/message/${post.postID}`)
      } else {
        toast.error('Socket connection failed')
      }
    } catch (err) {
      console.error('startChat error', err)
      toast.error('Failed to start chat')
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-base-200">
      <NavBar />
      <div className="container mx-auto px-6 py-8">Loading...</div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-base-200">
      <NavBar />
      <div className="container mx-auto px-6 py-8 text-error">{error}</div>
      <div className="container mx-auto px-6 py-4">
        <Link to="/browse" className="btn btn-ghost">Back to browse</Link>
      </div>
    </div>
  )

  if (!post) return null

  return (
    <div className="min-h-screen bg-base-200">
      <NavBar />
      <div className="container mx-auto px-6 py-8">
        <div className="card bg-base-100 shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4">{post.name || `Post ${post.postID || post.id}`}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              {post.image_url && <img src={post.image_url} alt={post.name} className="w-full h-64 object-cover rounded mb-4" />}
              <div className="mb-4">
                <strong>Description:</strong>
                <div>{post.description || '—'}</div>
              </div>
              <div className="mb-2"><strong>Category:</strong> {post.category || '—'}</div>
              <div className="mb-2"><strong>Hashtag:</strong> {post.hashtag || '—'}</div>
            </div>
            <div>
              <div className="mb-2"><strong>Status:</strong> {String(post.status) === '1' || post.status === true ? 'Found' : 'Lost'}</div>
              <div className="mb-2"><strong>Phone:</strong> {post.phoneNumber || '—'}</div>
              <div className="mb-2"><strong>Location:</strong> {post.locationCode || '—'}</div>
              <div className="mt-4 flex gap-2">
                <button className="btn btn-sm btn-primary" onClick={startChat}>Message</button>
                <Link to="/browse" className="btn btn-sm btn-ghost">Back</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PostDetailPage