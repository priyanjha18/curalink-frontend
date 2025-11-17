// Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, BookOpen, ClipboardList, MessageCircle } from "lucide-react";
import ExpertCard from "../cards/expertCard";

/* ------------------------ FETCH ------------------------ */
export async function fetchUser() {
  try {
    const res = await fetch("https://curalink-backend-ydhc.onrender.com/user/info", {
      method: "GET",
      credentials: "include",
    });
    if (!res.ok) throw new Error("User fetch failed");
    return await res.json();
  } catch (err) {
    console.error("fetchUser error:", err);
    return null;
  }
}

export async function fetchTrials(user) {
  try {
    const res = await fetch(
      `https://curalink-backend-ydhc.onrender.com/trials?pageSize=2&specialties=${user?.specialties?.join(
        ","
      )}`,
      {
        method: "GET",
        credentials: "include",
      }
    );
    if (!res.ok) throw new Error("Trials fetch failed");
    return await res.json();
  } catch (err) {
    console.error("fetchTrials error:", err);
    return { trials: [] };
  }
}

export async function fetchPublications(user) {
  try {
    const res = await fetch(
      `https://curalink-backend-ydhc.onrender.com/publications?page=1&q=${
        user?.specialties?.[0] || "general"
      }`,
      {
        method: "GET",
        credentials: "include",
      }
    );
    if (!res.ok) throw new Error("Publications fetch failed");
    return await res.json();
  } catch (err) {
    console.error("fetchPublications error:", err);
    return { results: [] };
  }
}

export async function fetchExperts(user) {
  try {
    const res = await fetch("https://curalink-backend-ydhc.onrender.com/experts", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ limit: 2, specialties: user?.specialties }),
    });
    if (!res.ok) throw new Error("Experts fetch failed");
    return await res.json();
  } catch (err) {
    console.error("fetchExperts error:", err);
    return { results: [] };
  }
}

/* ------------------------ COMPONENT ------------------------ */
export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [trials, setTrials] = useState(null);
  const [publications, setPublications] = useState(null);
  const [experts, setExperts] = useState(null);

  useEffect(() => {
    async function loadData() {
      const fetchedUser = await fetchUser();
      setUser(fetchedUser.user);

      const [t, p, e] = await Promise.all([
        fetchTrials(fetchedUser),
        fetchPublications(fetchedUser),
        fetchExperts(fetchedUser),
      ]);

      setTrials(t.trials || []);
      setPublications(p.results.slice(0, 2) || []);
      setExperts(e.results.slice(0, 2) || []);
    }
    loadData();
  }, []);

  return (
    <div className="min-h-screen p-4 sm:p-6 text-gray-900 dark:text-gray-100">
      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6 text-center"
      >
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-2 relative inline-block">
          <span
            className="block"
            style={{ textShadow: "0 6px 24px rgba(99,102,241,0.18)" }}
          >
            Welcome Back, {user?.fullName || "User"}!
          </span>
        </h1>
        <p className="mx-auto text-sm sm:text-base max-w-2xl text-gray-600 dark:text-gray-300">
          This is your homepage — curated trials, publications, and experts
          ready for you.
        </p>
      </motion.div>

      {/* USER INFO CARD */}
      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6 p-3 rounded-2xl bg-gradient-to-r from-indigo-100 via-pink-100 to-purple-100 dark:from-indigo-800 dark:via-pink-700 dark:to-purple-900 shadow-md max-w-md mx-auto text-center"
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
          Your Info
        </h2>
        <div className="text-sm space-y-1">
          {user?.specialties?.length > 0 && (
            <p
              className="font-semibold text-indigo-600 dark:text-indigo-300"
              style={{ textShadow: "0 1px 3px rgba(99,102,241,0.6)" }}
            >
              Specialties: {user.specialties.join(", ")}
            </p>
          )}
          {user?.conditions?.length > 0 && (
            <p
              className="font-semibold text-pink-600 dark:text-pink-400"
              style={{ textShadow: "0 1px 3px rgba(236,72,153,0.6)" }}
            >
              Conditions: {user.conditions.join(", ")}
            </p>
          )}
          {user?.location && (
            <p
              className="font-semibold text-purple-600 dark:text-purple-400"
              style={{ textShadow: "0 1px 3px rgba(139,92,246,0.6)" }}
            >
              Location: {user.location}
            </p>
          )}
        </div>
      </motion.div>

      {/* QUICK NAV (smaller buttons) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8 justify-center justify-items-center">
        <QuickCard
          icon={<ClipboardList size={20} />}
          label="Clinical Trials"
          onClick={() => navigate("/trials")}
        />
        <QuickCard
          icon={<BookOpen size={20} />}
          label="Publications"
          onClick={() => navigate("/publications")}
        />
        <QuickCard
          icon={<Users size={20} />}
          label="Experts"
          onClick={() => navigate("/experts")}
        />
        <QuickCard
          icon={<MessageCircle size={20} />}
          label="Forum"
          onClick={() => navigate("/forum")}
        />
      </div>

      {/* SECTIONS */}
      <Section
        title="Recommended Trials"
        items={trials || []}
        loading={trials === null}
        navigateTo="/trials"
        renderItem={(trial) => (
          <div key={trial?.uid || trial?.id} className="relative w-full">
            <span className="absolute top-2 left-2 text-xs font-bold text-yellow-400 bg-yellow-100 dark:bg-yellow-600 px-2 py-1 rounded-full shadow-md z-10">
              Recommended
            </span>
            <div className="mt-4">
              <div className="p-4 rounded-xl shadow-md bg-white dark:bg-gray-800">
                {/* replace with ClinicalTrialCard if needed */}
                <h3 className="font-semibold text-lg">{trial.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {trial.description.slice(0,300)}
                </p>
              </div>
            </div>
          </div>
        )}
      />

      <Section
        title="Recommended Publications"
        items={publications || []}
        loading={publications === null}
        navigateTo="/publications"
        renderItem={(paper) => (
          <div key={paper?.id} className="relative w-full">
            <span className="absolute top-2 left-2 text-xs font-bold text-yellow-400 bg-yellow-100 dark:bg-yellow-600 px-2 py-1 rounded-full shadow-md z-10">
              Recommended
            </span>
            <div className="mt-4">
              <div className="p-4 rounded-xl shadow-md bg-white dark:bg-gray-800">
                {/* replace with ResearchCard if needed */}
                <h3 className="font-semibold text-lg">{paper.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {paper.abstract?.slice(0, 100)}...
                </p>
              </div>
            </div>
          </div>
        )}
      />

      <Section
        title="Recommended Experts"
        items={experts || []}
        loading={experts === null}
        navigateTo="/experts"
        renderItem={(exp) => <ExpertCard key={exp?.id} expert={exp} />}
      />
    </div>
  );
}

/* ------------------------ UI HELPERS ------------------------ */
function QuickCard({ icon, label, onClick }) {
  return (
    <button
      className="cursor-pointer w-40 bg-gradient-to-r from-indigo-600 to-pink-500 text-white p-2 rounded-lg shadow-md flex items-center gap-2 justify-center text-sm"
      onClick={onClick}
      type="button"
    >
      <div className="opacity-90">{icon}</div>
      <span>{label}</span>
    </button>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse h-36 bg-gray-200 dark:bg-gray-700 rounded-xl w-full" />
  );
}

function Section({ title, items, loading, navigateTo, renderItem }) {
  const navigate = useNavigate();

  return (
    <div className="mb-10">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg sm:text-xl font-semibold text-indigo-600 dark:text-indigo-400">
          {title}
        </h2>
        <button
          onClick={() => navigate(navigateTo)}
          className="px-3 py-1.5 rounded-md bg-gradient-to-r from-indigo-600 to-pink-500 text-white text-sm font-medium shadow"
        >
          View All
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {loading
          ? [1, 2].map((i) => <SkeletonCard key={i} />)
          : items.map(renderItem)}
      </div>
    </div>
  );
}
