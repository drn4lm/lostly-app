import { useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import NavBar from "../components/NavBar";
import { useAuth } from "../contexts/AuthContext";

const AuthenticationPage = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ email: "", password: "", username: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (isLogin) {
      const res = await login(form.email, form.password);
      if (res.success) {
        toast.success("Logged in successfully!");
        navigate("/");
      } else {
        toast.error(res.error);
      }
    } else {
      const res = await register(form.username, form.email, form.password);
      if (res.success) {
        toast.success("Account created! Please log in.");
        setIsLogin(true);
        setForm({ email: "", password: "", username: "" });
      } else {
        toast.error(res.error);
      }
    }
    setLoading(false);
  };

  return (
    <>
    <NavBar />
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <div className="card w-full max-w-md shadow-2xl bg-base-100">
        <div className="card-body">
          <h2 className="text-3xl font-bold text-center mb-2">
            {isLogin ? "Welcome Back" : "Create an Account"}
          </h2>
          <p className="text-center text-sm text-base-content/70 mb-4">
            {isLogin
              ? "Sign in to continue to Lost and Found"
              : "Join us and start posting items"}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Username</span>
                </label>
                <input
                  type="text"
                  name="username"
                  placeholder="johndoe"
                  className="input input-bordered"
                  value={form.username}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Email</span>
              </label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                className="input input-bordered"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Password</span>
              </label>
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                className="input input-bordered"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-control mt-6">
              <button className="btn btn-primary w-full" type="submit" disabled={loading}>
                {loading ? "Loading..." : isLogin ? "Sign In" : "Sign Up"}
              </button>
            </div>
          </form>

          <div className="divider">OR</div>

          <p className="text-center text-sm">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              className="link link-primary font-semibold"
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
    </>
  );
}

export default AuthenticationPage
