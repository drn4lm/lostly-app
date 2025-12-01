import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import NavBar from '../components/NavBar'
import api from '../lib/axios'
import toast from 'react-hot-toast'
import { Edit, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatSimpleDate, formatTime } from '../lib/formatDate'

const MyPostsPage = () => {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingPost, setEditingPost] = useState(null)
  const [formData, setFormData] = useState({})

  useEffect(() => {
    fetchMyPosts()
  }, [user])

  const fetchMyPosts = async () => {
    if (!user || !user.id) return
    
    setLoading(true)
    try {
      const res = await api.get('/getAllPosts')
      const allPosts = res.data || []
      // filter posts by current user's ID
      const myPosts = allPosts.filter(post => post.ownerID === user.id)
      setPosts(myPosts)
    } catch (err) {
      console.error('Failed to load posts', err)
      toast.error('Failed to load your posts')
    } finally {
      setLoading(false)
    }
  }

  const openEditModal = (post) => {
    setEditingPost(post)
    setFormData({
      postID: post.postID,
      status: post.status,
      postType: post.postType,
      description: post.description,
      item: {
        description: post.item_description || '',
        category: post.item_category || '',
        quantity: post.item_quantity || 1
      },
      location: {
        description: post.location_description || '',
        date: post.location_date || '',
        time: post.location_time || ''
      }
    })
  }

  const closeEditModal = () => {
    setEditingPost(null)
    setFormData({})
  }

  const handleUpdatePost = async (e) => {
    e.preventDefault()
    
    try {
      await api.put('/updatePost', formData)
      toast.success('Post updated successfully')
      closeEditModal()
      fetchMyPosts() // refresh the posts list
    } catch (err) {
      console.error('Failed to update post', err)
      toast.error(err.response?.data?.error || 'Failed to update post')
    }
  }

  const handleDeletePost = async (postID) => {
    if (!confirm('Are you sure you want to delete this post?')) return
    
    try {
      await api.delete('/deletePost', { data: { postID } })
      toast.success('Post deleted successfully')
      fetchMyPosts()
    } catch (err) {
      console.error('Failed to delete post', err)
      toast.error('Failed to delete post')
    }
  }

  const handleMarkAsReturned = async (post) => {
    try {
      await api.put('/updatePost', {
        postID: post.postID,
        status: 1 // Mark as returned
      })
      toast.success('Post marked as returned')
      fetchMyPosts()
    } catch (err) {
      console.error('Failed to update status', err)
      toast.error('Failed to update status')
    }
  }

  return (
    <div className="min-h-screen bg-base-200">
      <NavBar />
      <div className="container mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold mb-6">Your Posts</h1>
        
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <span className="loading loading-spinner loading-lg"></span>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-lg text-base-content/60">You haven't created any posts yet.</p>
            <a href="/create" className="btn btn-primary mt-4">Create Your First Post</a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <div key={post.postID} className="card bg-base-100 shadow-md hover:shadow-lg transition p-4">
                <div className="flex flex-col h-full">
                  {post.item_image_url && (
                    <div className="mb-3">
                      <img src={`http://localhost:5000${post.item_image_url}`} alt={post.item_description || 'item'} className="w-full h-40 object-cover rounded" />
                    </div>
                  )}
                  
                  <div className="mb-2">
                    <span className={`badge badge-lg ${post.postType === 1 ? 'badge-success' : 'badge-error'}`}>
                      {post.postType === 1 ? '✓ Found' : '✗ Lost'}
                    </span>
                    {post.status === 1 && (
                      <span className="badge badge-lg badge-info ml-2">Returned</span>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold">{post.item_description || 'Item'}</h3>
                  <p className="text-sm text-base-content/70 mt-2 line-clamp-2">{post.description}</p>

                  <div className="mt-3 text-sm flex flex-wrap gap-2">
                    {post.item_category && <span className="badge badge-outline">{post.item_category}</span>}
                    {post.item_quantity != null && <span className="badge badge-ghost">Qty: {post.item_quantity}</span>}
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    {post.location_description && (
                      <div className="text-xs text-base-content/60">
                        📍 {post.location_description}
                      </div>
                    )}
                    {post.location_date && (
                      <div className="text-xs text-base-content/60">
                        📅 {formatSimpleDate(post.location_date)} {post.location_time && `at ${formatTime(post.location_time)}`}
                      </div>
                    )}
                    
                    <div className="flex gap-2 mt-2">
                      <Link to={`/post/${post.postID}`} className="btn btn-sm btn-outline flex-1">View</Link>
                      <button onClick={() => openEditModal(post)} className="btn btn-sm btn-primary">
                        <Edit className="size-4" />
                      </button>
                      {post.status === 0 && (
                        <button onClick={() => handleMarkAsReturned(post)} className="btn btn-sm btn-success" title="Mark as Returned">
                          ✓
                        </button>
                      )}
                      <button onClick={() => handleDeletePost(post.postID)} className="btn btn-sm btn-error">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* edit modal */}
      {editingPost && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-base-100 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-base-100 p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold">Edit Post</h2>
              <button onClick={closeEditModal} className="btn btn-ghost btn-sm btn-circle">
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePost} className="p-6 space-y-6">
              {/* post type & status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Post Type</span>
                  </label>
                  <select 
                    className="select select-bordered"
                    value={formData.postType}
                    onChange={(e) => setFormData({...formData, postType: parseInt(e.target.value)})}
                  >
                    <option value={0}>Lost</option>
                    <option value={1}>Found</option>
                  </select>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Status</span>
                  </label>
                  <select 
                    className="select select-bordered"
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: parseInt(e.target.value)})}
                  >
                    <option value={0}>Not Returned</option>
                    <option value={1}>Returned</option>
                  </select>
                </div>
              </div>

              {/* post description */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Post Description</span>
                </label>
                <textarea
                  className="textarea textarea-bordered h-24"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="divider">Item Details</div>

              {/* item description */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Item Description</span>
                </label>
                <input
                  type="text"
                  className="input input-bordered"
                  value={formData.item.description}
                  onChange={(e) => setFormData({
                    ...formData,
                    item: {...formData.item, description: e.target.value}
                  })}
                />
              </div>

              {/* item category & quantity */}
              <div className="grid grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Category</span>
                  </label>
                  <select
                    className="select select-bordered"
                    value={formData.item.category}
                    onChange={(e) => setFormData({
                      ...formData,
                      item: {...formData.item, category: e.target.value}
                    })}
                  >
                    <option value="">Select category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Personal Items">Personal Items</option>
                    <option value="Books">Books</option>
                    <option value="Keys">Keys</option>
                    <option value="Miscellaneous">Miscellaneous</option>
                  </select>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Quantity</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="input input-bordered"
                    value={formData.item.quantity}
                    onChange={(e) => setFormData({
                      ...formData,
                      item: {...formData.item, quantity: parseInt(e.target.value)}
                    })}
                  />
                </div>
              </div>

              <div className="divider">Location Details</div>

              {/* location description */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Location Description</span>
                </label>
                <input
                  type="text"
                  className="input input-bordered"
                  value={formData.location.description}
                  onChange={(e) => setFormData({
                    ...formData,
                    location: {...formData.location, description: e.target.value}
                  })}
                />
              </div>

              {/* location date & time */}
              <div className="grid grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Date</span>
                  </label>
                  <input
                    type="date"
                    className="input input-bordered"
                    value={formData.location.date}
                    onChange={(e) => setFormData({
                      ...formData,
                      location: {...formData.location, date: e.target.value}
                    })}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Time</span>
                  </label>
                  <input
                    type="time"
                    className="input input-bordered"
                    value={formData.location.time}
                    onChange={(e) => setFormData({
                      ...formData,
                      location: {...formData.location, time: e.target.value}
                    })}
                  />
                </div>
              </div>

              {/* action buttons */}
              <div className="flex gap-3 justify-end pt-4">
                <button type="button" onClick={closeEditModal} className="btn btn-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyPostsPage
