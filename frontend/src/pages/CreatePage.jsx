import { ArrowLeft, ArrowLeftIcon, SkullIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"
import { useState } from "react"
import toast from "react-hot-toast"
import axios from "axios"
import api from '../lib/axios.js'
import NavBar from '../components/NavBar'


const CreatePage = () => {
  // Post fields
  const [postType, setPostType] = useState(0) // 0 = lost, 1 = found
  const [status, setStatus] = useState(0) // 0 = not returned, 1 = returned to owner
  const [postDescription, setPostDescription] = useState("")

  // Item fields
  const [itemDescription, setItemDescription] = useState("")
  const [category, setCategory] = useState("")
  const [quantity, setQuantity] = useState(1)

  // Location fields
  const [locationDescription, setLocationDescription] = useState("")
  const [locationDate, setLocationDate] = useState("")
  const [locationTime, setLocationTime] = useState("")

  // Image (not connected yet)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!postDescription.trim() || !itemDescription.trim() || !category.trim() || !locationDescription.trim() || !locationDate.trim() || !locationTime.trim()) {
      toast.error("Please fill all required fields")
      return
    }

    setLoading(true)

    try {
      const payload = {
        status,
        postType,
        description: postDescription,
        item: {
          description: itemDescription,
          category,
          quantity: parseInt(quantity) || 1
        },
        location: {
          description: locationDescription,
          date: locationDate,
          time: locationTime
        }
      }

      const res = await api.post('/makePost', payload)
      toast.success("Post created successfully")
      navigate("/browse")
    } catch (error) {
      console.log("Error creating post", error)
      if (error.response?.status === 401) {
        toast.error("You must be logged in to create a post")
        navigate("/auth")
      } else {
        toast.error(error.response?.data?.error || "Failed to create post")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
  <div>
    <NavBar />
    
    <div className="container mx-auto px-6 py-10">
      <div className="max-w-4xl mx-auto">
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            
            <h2 className="card-title text-3xl mb-6">Create New Post</h2>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 space-y-6">

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-lg">Post Description</span>
                </label>
                <textarea
                  placeholder="Describe what happened..."
                  className="textarea textarea-bordered h-24"
                  value={postDescription}
                  onChange={(e) => setPostDescription(e.target.value)}
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-lg">Lost or Found?</span>
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="postType"
                      className="radio"
                      checked={postType === 0}
                      onChange={() => setPostType(0)}
                    />
                    <span className="text-sm">Lost</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="postType"
                      className="radio"
                      checked={postType === 1}
                      onChange={() => setPostType(1)}
                    />
                    <span className="text-sm">Found</span>
                  </label>
                </div>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-lg">Item Status</span>
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      className="radio"
                      checked={status === 0}
                      onChange={() => setStatus(0)}
                    />
                    <span className="text-sm">Not Returned</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      className="radio"
                      checked={status === 1}
                      onChange={() => setStatus(1)}
                    />
                    <span className="text-sm">Returned to Owner</span>
                  </label>
                </div>
              </div>

              <div className="divider">Item Details</div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-lg">Item Description</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Black backpack with laptop"
                  className="input input-bordered"
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Category</span>
                  </label>
                  <select
                    className="select select-bordered w-full"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option disabled value="">Select category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Personal Items">Personal Items</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Books">Books</option>
                    <option value="Accessories">Accessories</option>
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
                    className="input input-bordered w-full"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Quantity"
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-lg">Upload Image (optional)</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  className="file-input file-input-bordered w-full"
                  onChange={(e) => {
                    const file = e.target.files && e.target.files[0]
                    setImageFile(file || null)
                    if (file) {
                      const url = URL.createObjectURL(file)
                      setImagePreview(url)
                    } else {
                      setImagePreview(null)
                    }
                  }}
                />

                {imagePreview && (
                  <div className="mt-2">
                    <img src={imagePreview} alt="preview" className="h-24 w-auto rounded" />
                  </div>
                )}
              </div>

              <div className="divider">Location Details</div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-lg">Location Description</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. ICT Building, 2nd floor hallway"
                  className="input input-bordered"
                  value={locationDescription}
                  onChange={(e) => setLocationDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Date</span>
                  </label>
                  <input
                    type="date"
                    className="input input-bordered"
                    value={locationDate}
                    onChange={(e) => setLocationDate(e.target.value)}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Time</span>
                  </label>
                  <input
                    type="time"
                    className="input input-bordered"
                    value={locationTime}
                    onChange={(e) => setLocationTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create Post"}
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>

  </div>
);

}

export default CreatePage