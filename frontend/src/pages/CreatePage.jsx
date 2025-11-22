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
  const [status, setStatus] = useState("")
  const [postID, setpostID] = useState("")

  // for items
  const [category, setCategory] = useState("")
  const [quantity, setQuantity] = useState("")
  const [itemName, setitemName] = useState("")
  const [hashtag, setHashtag] = useState("")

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

            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-lg">Title</span>
                </label>
                <input
                  type="text"
                  placeholder="Title"
                  className="input input-bordered input-lg"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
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

              <div className="flex flex-col md:flex-row justify-between gap-6">

                <div className="flex gap-4">
                  <select
                    className="select select-bordered select-md w-full"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  >
                  </select>

                  <select
                    className="select select-bordered select-md w-full"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option disabled value="">Status</option>
                    <option value="Pending">Pending</option>
                    <option value="In-progress">In-progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg"
                    disabled={loading}
                  >
                    {loading ? "Creating..." : "Create Task"}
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