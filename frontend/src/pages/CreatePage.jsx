import { ArrowLeft, ArrowLeftIcon, SkullIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"
import { useState } from "react"
import toast from "react-hot-toast"
import axios from "axios"
import api from '../lib/axios.js'
import NavBar from '../components/NavBar'


const CreatePage = () => {
  // for posts
  const [name, setName] = useState("") 
  const [status, setStatus] = useState(false)
  const [postID, setpostID] = useState("") // might not need on frontend
  const [location, setLocation] = useState("")
  const [type, setType] = useState()

  // for items
  const [category, setCategory] = useState("")
  const [quantity, setQuantity] = useState("")
  const [itemName, setitemName] = useState("")
  const [hashtag, setHashtag] = useState("")
  const [description, setDescription] = useState("")
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  const [loading, setLoading] = useState("")
  const navigate = useNavigate()

  const handleSubmit = async (e) => {

    e.preventDefault()

    if (!name.trim() || !postID.trim() || !status.trim() || !category.trim() || !quantity.trim() || !itemName.trim() || !hashtag.trim()) {
      toast.error("Please fill all fields")
      return
    }

    setLoading(true)

    try {
      await api.post(`./makePost`, {title, description, status, dueDate, priority})
      toast.success("Task created successfully")
      navigate("/")
    } catch (error) {
      console.log("Error creating note")
      if (error.response.status === 429) {
        toast.error("Slow down! You're creating tasks too fast")
      } else {
        toast.error("Failed to create task")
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
                  <span className="label-text text-lg">Item Name</span>
                </label>
                <input
                  type="text"
                  placeholder="Item name here..."
                  className="input input-bordered input-lg"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-lg">Upload Image</span>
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

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-lg">Description</span>
                </label>
                <textarea
                  placeholder="Describe your task..."
                  className="textarea textarea-bordered h-40"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="flex flex-col">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="form-control flex flex-row items-center gap-2">

                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="type"
                          className="radio"
                          checked={type === 0}
                          onChange={() => setType(0)}
                        />
                        <span className="text-sm">Lost</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="type"
                          className="radio"
                          checked={type === 1}
                          onChange={() => setType(1)}
                        />
                        <span className="text-sm">Found</span>
                      </label>
                    </div>
                  </div>

                  {/* <select
                    className="select select-bordered w-full"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option disabled value="">Status</option>
                    <option value="Pending">Pending</option>
                    <option value="In-progress">In-progress</option>
                    <option value="Completed">Completed</option>
                  </select> */}

                  <select
                    className="select select-bordered w-full"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option disabled value="">Category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Personal Items">Personal Items</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Miscellaneous">Miscellaneous</option>
                  </select>

                  <input 
                    type="number"
                    className="input input-bordered w-full"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Quantity"
                  />

                </div>

                <div className="mt-8" />

                <div className="flex justify-end mt-auto">
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg"
                    disabled={loading}
                  >
                    {loading ? "Creating..." : "Create Post"}
                  </button>
                </div>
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