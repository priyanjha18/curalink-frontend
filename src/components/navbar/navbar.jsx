// components/FloatingButtons.jsx
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ThemeProvider } from "../providers/theme-provider";
import { ModeToggle } from "../mode-toggler";

import {
  User,
  X,
  LogOut,
  Settings,
  ChevronDown,
  ChevronUp,
  UserPlus,
  Calendar,
  Heart,
  Users,
  Star,
  Bookmark,
  FileText,
  Home,
  BadgeCheck,
  Building2,
} from "lucide-react";

import { useState, useEffect } from "react";

export default function FloatingButtons() {
  // ----------------------
  // STATES
  // ----------------------
  const [sidebarOpen, setSidebarOpen] = useState(false); // toggles sidebar visibility
  const [open, setOpen] = useState(null); // tracks which dropdown section is open
  const [user, setUser] = useState({ fullName: "", email: "" }); // user info
  const navigate = useNavigate();

  const toggle = (key) => setOpen(open === key ? null : key); // dropdown toggle

  // Menu for Explore section
  const exploreMenu = [
    { name: "Trials", path: "/trials" },
    { name: "Publications", path: "/publications" },
    { name: "Experts", path: "/experts" },
    { name: "Forum", path: "/forum" },
  ];

  // Icon mapping for Explore buttons
  const exploreIcons = {
    Trials: <Building2 className="w-4 h-4" />,
    Publications: <FileText className="w-4 h-4" />,
    Experts: <BadgeCheck className="w-4 h-4" />,
    Forum: <Star className="w-4 h-4" />,
  };

  // ----------------------
  // FETCH USER INFO
  // ----------------------
  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetch("https://curalink-backend-ydhc.onrender.com/user/info", {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();
        setUser(data.user || { fullName: "", email: "" });
      } catch (err) {
        console.error("User fetch error:", err);
      }
    };
    getUser();
  }, []);

  // ----------------------
  // LOGOUT FUNCTION
  // ----------------------
  const logoutUser = async () => {
    try {
      const res = await fetch("https://curalink-backend-ydhc.onrender.com/user/logout", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok) {
        setUser({ fullName: "", email: "" });
        navigate("/"); // redirect to home after logout
      }
    } catch (err) {
      console.log("Logout error:", err);
    }
  };

  return (
    <>
      {/* DARK MODE BUTTON TOP-RIGHT */}
      <motion.div
        className="fixed top-5 right-4 z-50"
        whileHover={{ rotate: 5 }}
      >
        <ThemeProvider>
          <ModeToggle />
        </ThemeProvider>
      </motion.div>

      {/* SIDEBAR OPEN BUTTON TOP-LEFT */}
      <motion.div
        className="fixed top-5 left-4 z-50"
        whileHover={{ rotate: 5 }}
      >
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSidebarOpen(true)}
        >
          <User className="w-5 h-5" />
        </Button>
      </motion.div>

      {/* ------------------------
          SIDEBAR
      ------------------------ */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* BACKDROP */}
            <motion.div
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setSidebarOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* SIDEBAR PANEL */}
            <motion.aside
              className="fixed top-0 left-0 h-full w-80 bg-gray-100 dark:bg-neutral-900 z-50 shadow-2xl p-6 flex flex-col overflow-hidden"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
            >
              {/* SCROLLABLE AREA */}
              <div className="flex-1 overflow-y-auto pr-1 scroll-hide">
                {/* CLOSE + HOME BUTTONS */}
                <div className="flex-1 overflow-y-auto pr-1 scroll-hide relative">
                  {/* Home Button top-left */}
                  <div className="flex justify-start gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => navigate("/dashboard")}
                    >
                      <Home className="w-5 h-5 " />
                    </Button>
                  </div>

                  {/* Close Button top-right */}
                  <div className="absolute top-1 right-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSidebarOpen(false)}
                    >
                      <X className="w-10 h-10" />
                    </Button>
                  </div>
                </div>

                {/* USER INFO */}
                <div className="mt-3 flex flex-col items-center">
                  <div className="w-24 h-24 rounded-full bg-neutral-300 dark:bg-neutral-700 flex items-center justify-center shadow">
                    <User className="w-12 h-12 opacity-80" />
                  </div>
                  <p className="mt-3 text-xl font-bold">{user.fullName}</p>
                  <p className="text-sm opacity-70">{user.email}</p>
                </div>

                {/* DIVIDER */}
                <div className="mt-6 mb-2 h-px w-full bg-neutral-300 dark:bg-neutral-700" />

                {/* DROPDOWN SECTIONS */}
                <h2 className="text-lg font-bold opacity-70 mb-3">Profile</h2>
                <DropdownSection
                  title="Profile Info"
                  icon={<User className="w-5 h-5" />}
                  isOpen={open === "profileInfo"}
                  onClick={() => toggle("profileInfo")}
                  items={[
                    {
                      name: "Edit Profile",
                      path: "/edit-user",
                      icon: <Settings className="w-4 h-4" />,
                    },
                    {
                      name: "Show Connection Requests",
                      path: "/connectionRequests",
                      icon: <UserPlus className="w-4 h-4" />,
                    },
                    {
                      name: "Show Meetings",
                      path: "/meetingRequests",
                      icon: <Calendar className="w-4 h-4" />,
                    },
                  ]}
                  navigate={navigate}
                  close={() => setSidebarOpen(false)}
                />
                <DropdownSection
                  title="Favorites"
                  icon={<Heart className="w-5 h-5" />}
                  isOpen={open === "favorites"}
                  onClick={() => toggle("favorites")}
                  items={[
                    {
                      name: "Favourite Publications",
                      path: "/favoritePublication",
                      icon: <FileText className="w-4 h-4" />,
                    },
                    {
                      name: "Favourite Experts",
                      path: "/followedExperts",
                      icon: <Star className="w-4 h-4" />,
                    },
                  ]}
                  navigate={navigate}
                  close={() => setSidebarOpen(false)}
                />
                <DropdownSection
                  title="Followed"
                  icon={<Users className="w-5 h-5" />}
                  isOpen={open === "followed"}
                  onClick={() => toggle("followed")}
                  items={[
                    {
                      name: "Followed Experts",
                      path: "/followedExperts",
                      icon: <Users className="w-4 h-4" />,
                    },
                    {
                      name: "Interested Trials",
                      path: "/interestedtrials",
                      icon: <Bookmark className="w-4 h-4" />,
                    },
                  ]}
                  navigate={navigate}
                  close={() => setSidebarOpen(false)}
                />

                {/* DIVIDER */}
                <div className="mt-6 mb-2 h-px w-full bg-neutral-300 dark:bg-neutral-700" />

                {/* EXPLORE SECTION */}
                <h2 className="mb-3 text-lg font-bold opacity-70">Explore</h2>
                <div className="flex flex-col space-y-2">
                  {exploreMenu.map((item) => (
                    <Button
                      key={item.name}
                      variant="ghost"
                      className="w-full justify-start text-base flex items-center gap-2"
                      onClick={() => {
                        navigate(item.path);
                        setSidebarOpen(false);
                      }}
                    >
                      {exploreIcons[item.name]} {item.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* SETTINGS + LOGOUT */}
              <div className="mt-auto flex items-center justify-between pt-6">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate("/edit-user")}
                >
                  <Settings className="w-6 h-6 opacity-80" />
                </Button>
                <Button variant="ghost" size="icon" onClick={logoutUser}>
                  <LogOut className="w-6 h-6 text-red-600" />
                </Button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* HIDDEN SCROLLBAR STYLES */}
      <style>{`
        .scroll-hide::-webkit-scrollbar { display: none; }
        .scroll-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </>
  );
}

// ----------------------
// DROPDOWN COMPONENT
// ----------------------
function DropdownSection({
  title,
  icon,
  isOpen,
  onClick,
  items,
  navigate,
  close,
}) {
  return (
    <div className="mb-2">
      {/* HEADER BUTTON */}
      <button
        onClick={onClick}
        className="w-full flex justify-between items-center text-left font-medium text-base py-2"
      >
        <span className="flex items-center gap-2">
          {icon} {title}
        </span>
        {isOpen ? (
          <ChevronUp className="w-5 h-5" />
        ) : (
          <ChevronDown className="w-5 h-5" />
        )}
      </button>

      {/* DROPDOWN ITEMS */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="ml-8 mt-2 space-y-2"
          >
            {items.map((item) => (
              <Button
                key={item.name}
                variant="ghost"
                className="justify-start flex items-center gap-2 text-base"
                onClick={() => {
                  navigate(item.path);
                  close();
                }}
              >
                {item.icon} {item.name}
              </Button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
