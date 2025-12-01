import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import NavBar from '../components/NavBar'
import api from '../lib/axios'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { connectSocket, getSocket } from '../lib/socket'
import { useNavigate } from 'react-router-dom'
import { formatSimpleDate, formatTime } from '../lib/formatDate'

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
    // ensure user is logged in
    if (!user || !user.id) {
      toast.error('You must be logged in to message')
      navigate('/auth')
      return
    }

    try {
      // connect socket using authenticated user id
      const sock = getSocket() || connectSocket(user.id)
      if (sock && sock.connected) {
        // navigate to conversation with the post owner
        navigate(`/message/${post.ownerID}`)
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

  const isOwnPost = user && post.ownerID === user.id

  return (
    <div className="min-h-screen bg-base-200">
      <NavBar />
      <div className="container mx-auto px-6 py-8">
        <div className="card bg-base-100 shadow-md p-6">
          {/* header with badges */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              {typeof post.postType !== 'undefined' && (
                <span className={`badge badge-lg ${post.postType === 1 ? 'badge-success' : 'badge-error'}`}>
                  {post.postType === 1 ? '✓ Found' : '✗ Lost'}
                </span>
              )}
              {post.status === 1 && (
                <span className="badge badge-lg badge-info">Returned</span>
              )}
            </div>
            <h2 className="text-3xl font-bold">{post.item_description || 'Item'}</h2>
            <p className="text-base-content/60 mt-1">Posted by: {post.name || 'Unknown User'}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-3 pb-2 border-b-2 border-primary inline-block">Post Description</h3>
                <p>{post.description || 'No description provided'}</p>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-3 pb-2 border-b-2 border-primary inline-block">Item Details</h3>
                <div className="space-y-2">
                  <div><strong>Category:</strong> {post.item_category || '—'}</div>
                  <div><strong>Quantity:</strong> {post.item_quantity || '—'}</div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-3 pb-2 border-b-2 border-primary inline-block">Location Details</h3>
                <div className="space-y-2">
                  <div><strong>Location:</strong> {post.location_description || '—'}</div>
                  <div><strong>Date:</strong> {post.location_date ? formatSimpleDate(post.location_date) : '—'}</div>
                  <div><strong>Time:</strong> {post.location_time ? formatTime(post.location_time) : '—'}</div>
                </div>
              </div>
            </div>
            
            <div>
              <div className="card bg-base-200 p-4">
                <h3 className="font-semibold mb-3">Actions:</h3>
                <div className="flex flex-col gap-2">
                  {!isOwnPost ? (
                    <button className="btn btn-primary" onClick={startChat}>Message Author</button>
                  ) : (
                    <div className="text-sm text-base-content/60 p-2">This is your post</div>
                  )}
                  <Link to="/browse" className="btn btn-ghost">Back to Posts</Link>
                </div>
              </div>
            </div>
          </div>

          {post.item_image_url && (
            <div className="mt-6">
              <img 
                src={`http://localhost:5000${post.item_image_url}`} 
                alt={post.item_description} 
                className="w-full max-h-96 object-contain rounded bg-base-200 p-2" 
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PostDetailPage