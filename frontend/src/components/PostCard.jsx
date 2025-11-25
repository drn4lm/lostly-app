import React from 'react'
import { Link } from 'react-router-dom'

const PostCard = ({ post }) => {
  if (!post) return null

  // normalize possible fields from backend
  const {
    id,
    postID,
    name,
    description,
    image_url,
    type,
    category,
    status,
    quantity,
    hashtag,
    locationCode,
  } = post

  return (
    <div className="card bg-base-100 shadow-md hover:shadow-lg transition p-4">
      <div className="flex flex-col h-full">
        {image_url && (
          <div className="mb-3">
            <img src={image_url} alt={name || 'item'} className="w-full h-40 object-cover rounded" />
          </div>
        )}

        <div className="flex-1">
          <h3 className="text-lg font-semibold truncate">{name || postID || 'Untitled'}</h3>
          {description && <p className="text-sm text-muted mt-2 line-clamp-3">{description}</p>}

          <div className="mt-3 text-sm flex flex-wrap gap-2">
            {category && <span className="badge">{category}</span>}
            {typeof type !== 'undefined' && (
              <span className={`badge ${type === 1 ? 'badge-success' : 'badge-error'}`}>{type === 1 ? 'Found' : 'Lost'}</span>
            )}
            {status && <span className="badge badge-ghost">{status}</span>}
            {quantity != null && <span className="badge">Qty: {quantity}</span>}
            {hashtag && <span className="badge">{hashtag}</span>}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="text-xs text-muted">Location: {locationCode || '—'}</div>
          <Link to={`/post/${post.postID || post.id}`} className="btn btn-sm btn-outline">View</Link>
        </div>
      </div>
    </div>
  )
}

export default PostCard