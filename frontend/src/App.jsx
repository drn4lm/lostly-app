import { Route, Routes } from 'react-router'

import HomePage from './pages/HomePage'
import CreatePage from './pages/CreatePage'
import PostDetailPage from './pages/PostDetailPage'
import toast from 'react-hot-toast'

const App = () => {

  return (
    <div>
      <button onClick={() => toast.error("Sorruy")} className='text-red-500 p-4 bg-pink-800'>
        CLick me
      </button>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/create" element={<CreatePage />} />
        <Route path="/post/:id" element={<PostDetailPage />} />
      </Routes>
    </div>
      
  )
}

export default App