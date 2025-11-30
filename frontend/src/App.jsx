import { Route, Routes } from 'react-router'

import HomePage from './pages/HomePage'
import CreatePage from './pages/CreatePage'
import PostDetailPage from './pages/PostDetailPage'
import AuthenticationPage from './pages/AuthenticationPage'
import BrowsePage from './pages/BrowsePage'
import InboxPage from './pages/InboxPage'
import MessagePage from './pages/MessagePage'
import MyPostsPage from './pages/MyPostsPage'
import { AuthProvider } from './contexts/AuthContext'

const App = () => {

  return (
    <AuthProvider>
      <div data-theme="lemonade">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreatePage />} />
          <Route path="/post/:id" element={<PostDetailPage />} />
          <Route path="/auth" element={<AuthenticationPage />} />        
          <Route path="/browse" element={<BrowsePage />} />
          <Route path="/inbox" element={<InboxPage />} />
          <Route path="/my-posts" element={<MyPostsPage />} />
          <Route path="/message/:id" element={<MessagePage />} />
        </Routes>
      </div>
    </AuthProvider>
      
  )
}

export default App