import React, { useState, useEffect, useRef } from "react";
import ExpertCard from "../cards/expertCard";
import SkeletonLoader from "../loader/skeleton";
import { motion } from "framer-motion";

export default function FindExpertsPage() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [experts, setExperts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  const observer = useRef();
  const lastItemRef = useRef();

  const fetchExperts = async (reset = false) => {
  if (loading) return;
  setLoading(true);

  try {
    // grab email from sessionStorage (assuming you store user data there)
    const res = await fetch("https://curalink-backend-ydhc.onrender.com/experts", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    query: query || "",       // dynamic search
    location: location || "", // dynamic location
    page: reset ? 1 : page,
  }),
  credentials: "include",     // ⚡ send cookies/session automatically
});


    if (!res.ok) throw new Error("Network response was not ok");

    const data = await res.json();
    const fetched = data.results;

    setExperts(reset ? fetched : [...experts, ...fetched]);
    setHasMore(data.hasMore);
    setPage(reset ? 2 : page + 1);

    if (initialLoad) setInitialLoad(false);
  } catch (err) {
    console.error("Error fetching experts:", err);
  } finally {
    setLoading(false);
  }
};


  // Dynamic fetch on search or location change
  useEffect(() => {
    fetchExperts(true);
    // eslint-disable-next-line
  }, [query, location]);

  // Infinite scroll
  useEffect(() => {
    if (loading || !hasMore) return;

    const cb = (entries) => {
      if (entries[0].isIntersecting) fetchExperts();
    };

    observer.current = new IntersectionObserver(cb, { threshold: 1 });
    if (lastItemRef.current) observer.current.observe(lastItemRef.current);

    return () => observer.current?.disconnect();
  }, [loading, hasMore]);

  return (
    <div className="min-h-screen w-full p-6 bg-transparent text-black dark:text-white">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <h1 className="text-5xl font-extrabold text-center mb-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent animate-gradient">
          Find Experts
        </h1>
        <p className="text-center mb-6 opacity-70 text-lg">
          Discover experts dynamically by name or location
        </p>

        {/* Search & Location Inputs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col md:flex-row gap-4 mb-8"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or topic"
            className="w-full px-4 py-3 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl focus:ring focus:ring-indigo-300 outline-none"
          />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location"
            className="w-full px-4 py-3 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl focus:ring focus:ring-indigo-300 outline-none"
          />
        </motion.div>

        {/* Skeleton Loader */}
        {initialLoad && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <SkeletonLoader key={idx} />
            ))}
          </div>
        )}

        {/* Experts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {experts.map((expert, idx) => {
            if (idx === experts.length - 1) {
              return (
                <div ref={lastItemRef} key={expert.id}>
                  <ExpertCard expert={expert} />
                </div>
              );
            }
            return <ExpertCard key={expert.id} expert={expert} />;
          })}
        </div>

        {/* Loading More Skeleton */}
        {loading && !initialLoad && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {Array.from({ length: 2 }).map((_, idx) => (
              <SkeletonLoader key={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
