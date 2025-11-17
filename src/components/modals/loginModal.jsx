import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";


export default function LoginModal({ open, onClose }) {
  const navigate=useNavigate()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

const handleLogin = async () => {
  setError("");

  // --- Basic client-side validation ---
  if (!formData.email.includes("@")) {
    setError("Not real email");
    return;
  }

  if (formData.password.length < 6) {
    setError("Password too weak");
    return;
  }

  try {
    setLoading(true);

    // --- REAL backend call ---
    const res = await fetch("https://curalink-backend-ydhc.onrender.com/user/login", {
      method: "POST",
      credentials: "include", // VERY IMPORTANT for sessions
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: formData.email,
        password: formData.password,
      }),
    });

    const data = await res.json();

    setLoading(false);

    // --- If backend said NO ---
    if (!res.ok) {
      setError(data.message || "Login failed.");
      return;
    }

    // --- SUCCESS (backend replied ok) ---
    navigate("/dashboard");

  } catch (err) {
    console.log(err);
    setLoading(false);
    setError("Server cooked bro. Try again.");
  }
};


  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="relative bg-white dark:bg-neutral-900 p-7 rounded-2xl shadow-2xl w-[90%] max-w-sm border border-neutral-200 dark:border-neutral-700"
      >
        {/* X CLOSE BUTTON */}
        <button
          onClick={()=>(onClose(false))}
          className="absolute top-4 right-4 text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-white text-2xl leading-none"
        >
          ×
        </button>

        {/* Title */}
        <h2 className="text-3xl font-semibold mb-5 text-center bg-gradient-to-r leading-relaxed from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
          Login
        </h2>

        <div className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1">
            <Label className="pl-1 pb-1">Email</Label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="rounded-xl px-4 py-3 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-indigo-600 shadow-md hover:shadow-lg transition-all"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <Label className="pl-1 pb-1">Password</Label>
            <Input
              type="password"
              placeholder="Your password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="rounded-xl px-4 py-3 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-indigo-600 shadow-md hover:shadow-lg transition-all"
            />
          </div>

          {/* Remember Me */}
          <div className="flex items-center gap-2 mt-1">
            <input
              type="checkbox"
              checked={formData.rememberMe}
              onChange={(e) =>
                setFormData({ ...formData, rememberMe: e.target.checked })
              }
              className="w-4 h-4 accent-indigo-600"
            />
            <Label className="cursor-pointer">Remember me</Label>
          </div>
        </div>

        {/* Error */}
        {error && (
          <p className="text-red-500 text-sm mt-2 font-medium">{error}</p>
        )}

        {/* Login Button */}
        <Button
          onClick={handleLogin}
          disabled={loading}
          className="w-full mt-5 py-3 shadow-md hover:shadow-lg rounded-xl flex justify-center bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-70 transition"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Logging in…</span>
            </div>
          ) : (
            "Login"
          )}
        </Button>
      </motion.div>
    </div>
  );
}
