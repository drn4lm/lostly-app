import React, { useEffect, useMemo, useState } from 'react'
import NavBar from '../components/NavBar'
import PostCard from '../components/PostCard'
import api from '../lib/axios'

const BrowsePage = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Filters
  const [typeFilter, setTypeFilter] = useState('all') // 'all' | '0' | '1'
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [search, setSearch] = useState('')

  // Pagination
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(9)

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await api.get('/getAllPosts')
        setPosts(res.data || [])
      } catch (err) {
        console.error('Failed loading posts', err)
        setError('Failed to load posts')
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [])

  // Derived list of categories (for filter select)
  const categories = useMemo(() => {
    const set = new Set()
    posts.forEach((p) => { if (p.item_category) set.add(p.item_category) })
    return Array.from(set)
  }, [posts])

  // Apply filters
  const filtered = useMemo(() => {
    let out = posts.slice()
    if (typeFilter !== 'all') {
      const numeric = Number(typeFilter)
      out = out.filter((p) => Number(p.postType) === numeric)
    }
    if (categoryFilter !== 'all') {
      out = out.filter((p) => p.item_category === categoryFilter)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      out = out.filter((p) => {
        return (
          (p.name && p.name.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.item_description && p.item_description.toLowerCase().includes(q)) ||
          (p.item_category && p.item_category.toLowerCase().includes(q)) ||
          (p.location_description && p.location_description.toLowerCase().includes(q))
        )
      })
    }
    return out
  }, [posts, typeFilter, categoryFilter, search])

  // Reset to first page when filters change
  useEffect(() => setPage(1), [typeFilter, categoryFilter, search, pageSize])

  // Pagination calculations
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page, pageSize])

  return (
    <div>
      <NavBar />
      <div className="container mx-auto px-6 py-8">
        <h2 className="text-2xl font-semibold mb-4">Browse items</h2>

        <div className="flex flex-col md:flex-row md:items-center md:gap-4 mb-6 gap-4">
          <div className="flex items-center gap-2 flex-1">
            <input
              type="search"
              placeholder="Search by name, description, hashtag..."
              className="input input-bordered w-full"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <select className="select select-bordered" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="all">All Types</option>
              <option value="0">Lost</option>
              <option value="1">Found</option>
            </select>

            <select className="select select-bordered" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select className="select select-bordered" value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
              <option value={6}>6 / page</option>
              <option value={9}>9 / page</option>
              <option value={12}>12 / page</option>
            </select>

            <button 
              className="btn btn-ghost"
              onClick={() => {
                setTypeFilter('all')
                setCategoryFilter('all')
                setSearch('')
              }}
              title="Clear all filters"
            >
              Clear
            </button>
          </div>
        </div>

        {loading && <div className="text-center py-8">Loading...</div>}
        {error && <div className="text-center text-error py-8">{error}</div>}

        {!loading && total === 0 && (
          <div className="text-center text-muted py-8">No posts match your filters.</div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginated.map((p) => (
            <PostCard key={p.id || p.postID} post={p} />
          ))}
        </div>

        {/* Pagination controls */}
        {total > 0 && (
          <div className="flex items-center justify-between mt-6">
            <div className="text-sm text-muted">Showing {(page-1)*pageSize + 1} - {Math.min(page*pageSize, total)} of {total}</div>

            <div className="btn-group">
              <button className="btn" onClick={() => setPage((p) => Math.max(1, p-1))} disabled={page === 1}>Prev</button>
              {/* show up to 5 page buttons centered around current page */}
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1
                // only show if within window
                if (totalPages > 7) {
                  const start = Math.max(1, page - 2)
                  const end = Math.min(totalPages, start + 4)
                  if (pageNum < start || pageNum > end) return null
                }
                return (
                  <button
                    key={pageNum}
                    className={`btn ${pageNum === page ? 'btn-active' : ''}`}
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                )
              })}
              <button className="btn" onClick={() => setPage((p) => Math.min(totalPages, p+1))} disabled={page === totalPages}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default BrowsePage
