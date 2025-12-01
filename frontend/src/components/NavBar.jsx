import {Link, useNavigate} from "react-router"
import {PlusIcon, Search, LogIn, LogOut, User, MessageSquare, FileText} from "lucide-react"
import { useAuth } from "../contexts/AuthContext"
import toast from "react-hot-toast"
import { useState } from "react"


const NavBar = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [dropdownOpen, setDropdownOpen] = useState(false)

    const handleLogout = async () => {
      await logout()
      toast.success("Logged out successfully!")
      navigate("/")
      setDropdownOpen(false)
    }

    return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border shadow-soft bg-neutral">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <a href="/" className="flex items-center gap-2 transition-smooth hover:opacity-80">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Search className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl text-foreground text-base-200">Lostly</span>
            </a>
            
            <div className="hidden md:flex items-center gap-6 text-primary">
                <Link to={"/browse"} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-smooth text-base-200">
                    Browse Items
                </Link>
                <Link to={"/inbox"} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-smooth text-base-200">
                    Inbox
                </Link>
            </div>

          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-4">
                <Link to={"/create"} className="btn btn-primary">
                <PlusIcon className="size-5" />
                <span>Post Item</span>
                </Link>
            </div>
            {user ? (
              <div className="relative">
                <button 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-base-300/50 transition-colors"
                >
                  <User className="size-5 text-base-200" />
                  <span className="font-semibold text-base-200">{user.username}</span>
                  <svg 
                    className={`size-4 text-base-200 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {dropdownOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-base-100 rounded-lg shadow-lg border border-base-300 z-20">
                      <div className="p-4 border-b border-base-300">
                        <p className="text-sm font-semibold">{user.username}</p>
                        <p className="text-xs text-base-content/60">{user.email}</p>
                      </div>
                      <div className="py-2">
                        <Link 
                          to="/inbox" 
                          className="flex items-center gap-3 px-4 py-2 hover:bg-base-200 transition-colors"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <MessageSquare className="size-4" />
                          <span>Inbox</span>
                        </Link>
                        <Link 
                          to="/my-posts" 
                          className="flex items-center gap-3 px-4 py-2 hover:bg-base-200 transition-colors"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <FileText className="size-4" />
                          <span>Your Posts</span>
                        </Link>
                      </div>
                      <div className="border-t border-base-300 py-2">
                        <button 
                          onClick={handleLogout}
                          className="flex items-center gap-3 px-4 py-2 w-full text-left hover:bg-base-200 transition-colors text-error"
                        >
                          <LogOut className="size-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div>
                <Link to={"/auth"} className="btn btn-secondary">
                <LogIn className="size-5" />
                <span>Sign In</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
    )
};

export default NavBar