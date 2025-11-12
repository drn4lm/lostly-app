import { Route, Routes } from 'react-router'

import HomePage from './pages/HomePage'
import CreatePage from './pages/CreatePage'
import PostDetailPage from './pages/PostDetailPage'
import { AuthenticationPage } from './pages/AuthenticationPage'
import BrowsePage from './pages/BrowsePage'

const App = () => {

  return (
    <div data-theme="night">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/create" element={<CreatePage />} />
        <Route path="/post/:id" element={<PostDetailPage />} />
        <Route path="/auth" element={<AuthenticationPage />} />        
        <Route path="/browse" element={<BrowsePage />} />
      </Routes>
    </div>
      
  )
}

export default App