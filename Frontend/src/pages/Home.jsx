import { useState } from "react";
import { auth, googleProvider } from "../utils/firebase.js";
import { signInWithPopup } from "firebase/auth";
import api from "../utils/axios.js";
import { useDispatch, useSelector } from "react-redux";
import { setUserdata } from "../redux/userSlice.js";
import { Menu } from "lucide-react";

import Sidebar from "../components/SideBar.jsx";
import ChatArea from "../components/ChatArea.jsx";

function Home() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleLogin = async (token) => {
    try {
      const { data } = await api.post("/auth/login", { token });
      dispatch(setUserdata(data));
    } catch (error) {
      console.error("Backend login error:", error);
      setError(error.response?.data?.message || "Backend login failed");
    }
  };

  const googleLogin = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();

      await handleLogin(token);
    } catch (error) {
      console.error("Google login error:", error);
      setError(error.message || "Google login failed");
    } finally {
      setLoading(false);
    }
  };

  // Authenticated Home Page
  if (userData) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Sidebar */}
        <Sidebar isOpen={isOpen} setIsOpen={setIsOpen} />

        {/* Main Content */}
        <main className="min-h-screen lg:ml-64">
          {/* Mobile Header */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3 lg:hidden">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsOpen(true)}
                className="rounded-lg p-2 text-gray-700 hover:bg-gray-100"
              >
                <Menu size={22} />
              </button>

              <h1 className="text-lg font-bold text-gray-900">Medicover</h1>
            </div>

            <span className="max-w-32 truncate text-sm font-medium text-gray-600">
              {userData.name || userData.email}
            </span>
          </header>

          {/* Chat Area */}
          <div className="p-3 sm:p-5 lg:p-6">
            <ChatArea />
          </div>
        </main>
      </div>
    );
  }

  // Login Page
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <nav className="flex items-center justify-between px-6 py-5 sm:px-10">
        <h1 className="text-2xl font-bold text-gray-900">
          Medicover<span className="text-teal-500">.</span>
        </h1>

        <span className="text-sm text-gray-500">Healthcare Assistant</span>
      </nav>

      <main className="flex flex-1 items-center justify-center px-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mb-6 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <span className="text-3xl">✚</span>
            </div>
          </div>

          <h2 className="mb-3 text-3xl font-bold text-gray-900">
            Welcome to Medicover
          </h2>

          <p className="mb-8 text-gray-500">
            Your intelligent healthcare companion. Sign in to get started.
          </p>

          <button
            onClick={googleLogin}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-6 py-3.5 font-medium text-gray-700 transition hover:bg-gray-50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="h-5 w-5"
            />

            {loading ? "Signing in..." : "Continue with Google"}
          </button>

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

          <p className="mt-8 text-xs leading-5 text-gray-400">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </main>

      <footer className="py-5 text-center text-sm text-gray-400">
        © 2026 Medicover. All rights reserved.
      </footer>
    </div>
  );
}

export default Home;
