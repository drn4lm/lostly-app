import {Link, useNavigate} from "react-router"
import {PlusIcon, Search, LogIn, LogOut} from "lucide-react"
import { useAuth } from "../contexts/AuthContext"
import toast from "react-hot-toast"


const NavBar = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
      await logout()
      toast.success("Logged out successfully!")
      navigate("/")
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
              <div className="flex items-center gap-4">
                <div className="text-sm text-base-200">
                  <span className="font-semibold">{user.username}</span>
                </div>
                <button onClick={handleLogout} className="btn btn-secondary">
                  <LogOut className="size-5" />
                  <span>Log Out</span>
                </button>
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