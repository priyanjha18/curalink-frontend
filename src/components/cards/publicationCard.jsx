import React, { useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Star } from "lucide-react";
import { modifyUser } from "../util/userModification";

export default function ResearchCard({ paper, initialInterest = false }) {
  const [interested, setInterested] = useState(initialInterest);
  const [loading, setLoading] = useState(false);

  const authors =
    Array.isArray(paper.authors)
      ? paper.authors.map((a) => (typeof a === "string" ? a : a.name)).join(", ")
      : typeof paper.authors === "string"
      ? paper.authors
      : "Unknown Author";

  const pubDate = paper.pubDate || paper.pubdate || "Unknown Date";
  const abstract = paper.abstract || "Abstract not available";

  // ⭐ Publication Toggle Handler
  const handleInterestToggle = async () => {
    if (loading) return;
    setLoading(true);
  
    try {
      const action = interested ? "remove" : "add";

      await modifyUser(action, "publication", {
        id: paper.id,
        title: paper.title,
        journal: paper.journal || paper.source || "Unknown Journal",
        year: pubDate,
        url: paper.url,
      });

      setInterested(!interested);
    } catch (err) {
      console.error("Failed to toggle publication interest:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      whileHover={{ y: -6, scale: 1.01 }}
      className="
        w-full md:w-[60%] mx-auto p-[2px] rounded-3xl 
        bg-gradient-to-br from-indigo-500/40 via-indigo-600/30 to-indigo-700/40
        dark:from-indigo-900/40 dark:via-indigo-800/30 dark:to-indigo-700/30
        shadow-[0_8px_30px_rgb(0,0,0,0.15)]
      "
    >
      <div
        className="
          relative w-full rounded-3xl p-6 backdrop-blur-xl 
          bg-white/70 dark:bg-neutral-900/50
          border border-white/40 dark:border-white/10
          shadow-xl
        "
      >
        {/* ⭐ Favorite Toggle Button */}
        <button
          onClick={handleInterestToggle}
          disabled={loading}
          className="
            absolute top-4 right-4 p-1 rounded-full backdrop-blur-md 
            bg-white/60 dark:bg-black/40 shadow-sm hover:scale-110 
            transition-transform
          "
        >
          <Star
            fill={interested ? "currentColor" : "none"}
            strokeWidth={1.6}
            className={`w-5 h-5 ${interested ? "text-yellow-400" : "text-gray-400"}`}
          />
        </button>

        {/* 🧠 TITLE */}
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-3 leading-snug pr-10">
          {paper.title || "Untitled Publication"}
        </h2>

        {/* ✍️ AUTHORS / DATE / SUBJECT */}
        <div className="flex flex-wrap gap-2 text-sm text-gray-700 dark:text-gray-400 mb-4">
          <span className="font-medium">{authors}</span>
          <span>•</span>
          <span>{pubDate}</span>
          {paper.subject && (
            <>
              <span>•</span>
              <span className="italic">{paper.subject}</span>
            </>
          )}
        </div>

        {/* 🤖 AI SUMMARY */}
        {paper.summary && (
          <motion.div
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.2 }}
            className="
              bg-white/60 dark:bg-neutral-800/60 
              backdrop-blur-md border border-white/40 dark:border-white/10 
              rounded-xl p-3 mb-4 shadow-sm
            "
          >
            <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
              {paper.summary}
            </p>
          </motion.div>
        )}

        {/* 📄 ABSTRACT */}
        <div className="mb-4">
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">
            Abstract
          </h3>
          <p className="text-sm text-gray-800 dark:text-gray-300 leading-relaxed">
            {abstract}
          </p>
        </div>

        {/* 🔗 LINK */}
        {paper.url && (
          <motion.a
            href={paper.url}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.03 }}
            className="
              inline-flex items-center gap-2 text-indigo-700 dark:text-indigo-300 
              font-medium hover:underline
            "
          >
            <ExternalLink className="w-4 h-4" />
            View Original Publication
          </motion.a>
        )}

        {/* 🧩 TAGS */}
        <div className="flex flex-wrap gap-2 mt-5">
          {(paper.topics?.length ? paper.topics : ["Research", "Biology", "Study"]).map(
            (tag, idx) => (
              <motion.span
                key={idx}
                whileHover={{ scale: 1.06 }}
                className="
                  px-3 py-1 text-xs rounded-full 
                  bg-indigo-200/70 dark:bg-indigo-800/60 
                  text-indigo-900 dark:text-indigo-200 
                  font-medium backdrop-blur-sm shadow
                "
              >
                {tag}
              </motion.span>
            )
          )}
        </div>
      </div>
    </motion.div>
  );
}
