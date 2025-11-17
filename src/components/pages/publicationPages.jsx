import React, { useState, useEffect, useRef } from "react";
import ResearchCard from "../cards/publicationCard";
import SkeletonLoader from "../loader/skeleton";
import { motion } from "framer-motion"; 
import {JOURNAL_SUGGESTIONS} from "../util/journal"

// 🔥 Preloaded Journal Suggestions (can expand later)

 
export default function PublicationsPage() {
  const [query, setQuery] = useState("cancer");
  const [year, setYear] = useState("");

  // 🏥 JOURNAL SEARCH + DROPDOWN
  const [journal, setJournal] = useState("");
  const [filteredJournals, setFilteredJournals] = useState([]);
  const [showJournalDropdown, setShowJournalDropdown] = useState(false);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [results, setResults] = useState([]);
  const [hasMore, setHasMore] = useState(false);

  const observer = useRef();
  const lastItemRef = useRef();

  const normalizeYear = (y) => (y === "older" ? "2020" : y);

  // 📌 Fetch Publications
  const fetchPublications = async (newPage = 1) => {
    try {
      setLoading(true);

      const params = new URLSearchParams({ q: query || "all", page: newPage });

      if (year) params.append("year", normalizeYear(year));
      if (journal) params.append("journal", journal);

      const res = await fetch(
        `https://curalink-backend-ydhc.onrender.com/publications?${params.toString()}`
      );

      const data = await res.json();
      const safeResults = Array.isArray(data.results) ? data.results : [];

      setResults((prev) =>
        newPage === 1 ? safeResults : [...prev, ...safeResults]
      );

      setHasMore(Boolean(data.hasMore));
      setPage(data.page ?? newPage);

      if (initialLoad) setInitialLoad(false);
    } catch (e) {
      console.log("fetch error:", e);
      setHasMore(false);
    }

    setLoading(false);
  };

  // 🔄 Run on filters change
  useEffect(() => {
    setPage(1);
    fetchPublications(1);
  }, [query, year, journal]);

  // ♾️ Infinite Scroll
  useEffect(() => {
    if (loading || !hasMore) return;

    const cb = (entries) => {
      if (entries[0].isIntersecting) {
        fetchPublications(page + 1);
      }
    };

    observer.current = new IntersectionObserver(cb, { threshold: 1 });

    if (lastItemRef.current) observer.current.observe(lastItemRef.current);

    return () => observer.current?.disconnect();
  }, [loading, hasMore, page]);

  // 🧠 Journal Filtering
  useEffect(() => {
    if (!journal) {
      setFilteredJournals([]);
      return;
    }

    const list = JOURNAL_SUGGESTIONS.filter((j) =>
      j.toLowerCase().includes(journal.toLowerCase())
    );

    setFilteredJournals(list);
  }, [journal]);

  return (
    <div className="min-h-screen w-full p-6 bg-transparent text-black dark:text-white">
      <div className="max-w-5xl mx-auto">

        {/* 🌈 Animated Gradient Header */}
        <h1
          className="text-5xl font-extrabold text-center mb-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent animate-gradient"
        >
          Research Publications
        </h1>

        <p className="text-center mb-6 opacity-70 text-lg">
          Fetching scientific publication data directly from PubMed
        </p>

        {/* 🔍 SEARCH + FILTER CARD */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-gradient-to-br from-white/40 to-white/10 dark:from-neutral-900/40 dark:to-neutral-900/10 backdrop-blur-xl border border-neutral-300/40 dark:border-neutral-700/40 rounded-2xl p-6 shadow-xl mb-8"
        >
          <h2 className="text-2xl font-semibold mb-4">Search Publications</h2>

          <div className="flex flex-col md:flex-row gap-4 mb-4 relative">

            {/* 🔎 Search Term */}
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl focus:ring focus:ring-indigo-300 outline-none"
              placeholder="Search term (e.g., cancer, AI, cardiology)"
            />

            {/* 📅 Year Dropdown */}
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="px-4 py-3 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl w-full md:w-40"
            >
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
              <option value="older">Older</option>
            </select>

            {/* 📚 Journal Search + Dropdown Suggestions */}
            <div className="relative w-full md:w-60">
              <input
                value={journal}
                onChange={(e) => {
                  setJournal(e.target.value);
                  setShowJournalDropdown(true);
                }}
                onFocus={() => setShowJournalDropdown(true)}
                className="px-4 py-3 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl w-full"
                placeholder="Journal name..."
              />

              {/* DROPDOWN */}
              {showJournalDropdown && filteredJournals.length > 0 && (
                <div className="absolute z-50 mt-1 w-full bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                  {filteredJournals.map((j, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setJournal(j);
                        setShowJournalDropdown(false);
                      }}
                      className="px-4 py-2  z-50 hover:bg-neutral-200 dark:hover:bg-neutral-700 cursor-pointer"
                    >
                      {j}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* 🦴 Skeleton Initial Loader */}
        {initialLoad && (
          <div className="flex flex-col gap-6 mt-6">
            <SkeletonLoader />
            <SkeletonLoader />
            <SkeletonLoader />
          </div>
        )}

        {/* 📄 Results */}
        <div className="flex flex-col gap-8">
          {(Array.isArray(results) ? results : []).map((paper, idx) => {
            if (idx === results.length - 1) {
              return (
                <div ref={lastItemRef} key={paper.id || idx}>
                  <ResearchCard paper={paper} />
                </div>
              );
            }
            return <ResearchCard key={paper.id || idx} paper={paper} />;
          })}
        </div>

        {/* 🔁 When loading more */}
        {loading && !initialLoad && (
          <div className="flex flex-col gap-6 mt-6">
            <SkeletonLoader />
          </div>
        )}
      </div>
    </div>
  );
}