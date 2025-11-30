import React from 'react'
import { Link } from 'react-router-dom'
import { formatSimpleDate, formatTime } from '../lib/formatDate'

const PostCard = ({ post }) => {
  if (!post) return null

  // extract fields from backend (posts table structure)
  const {
    postID,
    ownerID,
    name,
    status,      // 0 = not returned, 1 = returned to owner
    postType,    // 0 = lost, 1 = found
    description,
    itemID,
    locationID,

    // joined fields from items/locations if available
    item_description,
    item_category,
    item_quantity,
    item_image_url,
    location_description,
    location_date,
    location_time
  } = post

  return (
    <div className="card bg-base-100 shadow-md hover:shadow-lg transition p-4">
      <div className="flex flex-col h-full">
        {item_image_url && (
          <div className="mb-3">
            <img src={`http://localhost:5000${item_image_url}`} alt={item_description || 'item'} className="w-full h-40 object-cover rounded" />
          </div>
        )}

        <div className="flex-1">

          <div className="mb-2">
            {typeof postType !== 'undefined' && (
              <span className={`badge badge-lg ${postType === 1 ? 'badge-success' : 'badge-error'}`}>
                {postType === 1 ? '✓ Found' : '✗ Lost'}
              </span>
            )}
            {status === 1 && (
              <span className="badge badge-lg badge-info ml-2">Returned</span>
            )}
          </div>

          <h3 className="text-lg font-semibold">{item_description || 'Item'}</h3>
          <p className="text-sm text-base-content/60 mt-1">Posted by: {name || 'Unknown User'}</p>
          {description && <p className="text-sm text-base-content/70 mt-2 line-clamp-2">{description}</p>}

          <div className="mt-3 text-sm flex flex-wrap gap-2">
            {item_category && <span className="badge badge-outline">{item_category}</span>}
            {item_quantity != null && <span className="badge badge-ghost">Qty: {item_quantity}</span>}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {location_description && (
            <div className="text-xs text-base-content/60">
              📍 {location_description}
            </div>
          )}
          {location_date && (
            <div className="text-xs text-base-content/60">
              📅 {formatSimpleDate(location_date)} {location_time && `at ${formatTime(location_time)}`}
            </div>
          )}
          <div className="flex justify-end">
            <Link to={`/post/${postID}`} className="btn btn-sm btn-outline">View Details</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PostCard