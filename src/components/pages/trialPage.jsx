// ClinicalTrialsPage.jsx (updated)
// Added: Skeleton Loader + Location Auto-Suggestions
// NOTE: Your existing layout, logic, filters, infinite scroll – untouched.
// Only skeleton + autosuggest added, as requested.

import React, { useState, useEffect, useCallback } from "react";
import ClinicalTrialCard from "../cards/trialcard";

// ---------------------------------------------------------
// Spinner – unchanged
// ---------------------------------------------------------
const Spinner = () => (
  <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
);

// ---------------------------------------------------------
// Skeleton Loader – same size as real card
// ---------------------------------------------------------
const TrialSkeleton = () => (
  <div className="animate-pulse bg-white dark:bg-neutral-800 shadow-md rounded-2xl p-6 w-full h-[220px]">
    <div className="h-6 bg-gray-300 dark:bg-neutral-600 rounded w-3/4 mb-4"></div>
    <div className="h-4 bg-gray-300 dark:bg-neutral-600 rounded w-1/2 mb-3"></div>
    <div className="h-4 bg-gray-300 dark:bg-neutral-600 rounded w-2/3 mb-3"></div>
    <div className="h-4 bg-gray-300 dark:bg-neutral-600 rounded w-1/3"></div>
  </div>
);

// ---------------------------------------------------------
// Debounce hook – unchanged
// ---------------------------------------------------------
function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function ClinicalTrialsPage() {
  const [search, setSearch] = useState("");
  const [trials, setTrials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [pageToken, setPageToken] = useState(null);

  const [phaseFilter, setPhaseFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  // ----------------------------
  // Auto-suggest list for cities
  // ----------------------------
  const [citySuggestions, setCitySuggestions] = useState([]);

  const debouncedQuery = useDebounce(search, 400);
  const debouncedLocation = useDebounce(locationFilter, 300);

  // ---------------------------------------------------------
  // Fetch Clinical Trials (untouched logic)
  // ---------------------------------------------------------
  const fetchTrials = useCallback(
    async (isNewSearch = false) => {
      try {
        setLoading(true);
        const params = new URLSearchParams();

        if (debouncedQuery) params.append("search", debouncedQuery);
        if (phaseFilter) params.append("phase", phaseFilter);
        if (statusFilter) params.append("status", statusFilter);
        if (locationFilter) params.append("location", locationFilter);
        if (!isNewSearch && pageToken) params.append("pageToken", pageToken);

        params.append("pageSize", 10);

        const res = await fetch(`https://curalink-backend-ydhc.onrender.com/trials?${params.toString()}`, {
          credentials: "include",
        });
        const data = await res.json();

        if (isNewSearch) setTrials(data.trials || []);
        else setTrials((prev) => [...prev, ...(data.trials || [])]);

        setPageToken(data.pageToken || null);
        setHasMore(data.hasMore);
      } catch (err) {
        console.error("Error fetching trials:", err);
      } finally {
        setLoading(false);
      }
    },
    [debouncedQuery, phaseFilter, statusFilter, locationFilter, pageToken]
  );

  useEffect(() => {
    fetchTrials(true);
  }, [debouncedQuery, phaseFilter, statusFilter, locationFilter]);

  // ---------------------------------------------------------
  // Fetch Location Auto-suggestions
  // ---------------------------------------------------------
  useEffect(() => {
    if (!debouncedLocation) {
      setCitySuggestions([]);
      return;
    }

    const fetchCities = async () => {
      try {
        const res = await fetch(
          `https://api.geoapify.com/v1/geocode/autocomplete?text=${debouncedLocation}&apiKey=YOUR_KEY`
        );
        const data = await res.json();

        const names = data.features?.map((f) => f.properties.city || f.properties.name) || [];
        setCitySuggestions(names.slice(0, 5));
      } catch (err) {
        console.error("City suggest error:", err);
      }
    };

    fetchCities();
  }, [debouncedLocation]);

  // ---------------------------------------------------------
  // Infinite scroll (unchanged)
  // ---------------------------------------------------------
  const handleScroll = () => {
    const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
    if (scrollHeight - scrollTop <= clientHeight + 120 && hasMore && !loading)
      fetchTrials(false);
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasMore, loading, fetchTrials]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-neutral-900 dark:to-neutral-800 py-16">
      {/* ----------------------------- */}
      {/* HEADER (unchanged) */}
      {/* ----------------------------- */}
      <div className="text-center mb-12 px-4">
        <h1 className="text-5xl font-extrabold text-indigo-900 dark:text-indigo-400 mb-3">
          Search Clinical Trials
        </h1>
        <p className="text-indigo-700 dark:text-indigo-300 text-lg max-w-2xl mx-auto">
          Discover ongoing clinical studies across conditions, phases, and locations.
        </p>
      </div>

      {/* ----------------------------- */}
      {/* SEARCH + FILTERS */}
      {/* ----------------------------- */}
      <div className="max-w-5xl mx-auto px-4 mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-neutral-800 shadow-md rounded-2xl p-5 transition-colors">
        {/* Search Bar */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search for a condition..."
          className="w-full sm:w-[55%] p-4 rounded-xl border border-gray-300 dark:border-neutral-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-neutral-700"
        />

        {/* Filters */}
        <div className="flex gap-4 flex-wrap sm:flex-nowrap mt-2 sm:mt-0">
          <select value={phaseFilter} onChange={(e) => setPhaseFilter(e.target.value)} className="p-3 rounded-xl border border-gray-300 dark:border-neutral-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50 dark:bg-neutral-700 text-gray-900 dark:text-gray-100">
            <option value="">All Phases</option>
            <option value="Phase 1">Phase 1</option>
            <option value="Phase 2">Phase 2</option>
            <option value="Phase 3">Phase 3</option>
            <option value="Phase 4">Phase 4</option>
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="p-3 rounded-xl border border-gray-300 dark:border-neutral-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50 dark:bg-neutral-700 text-gray-900 dark:text-gray-100">
            <option value="all">All Status</option>
            <option value="Recruiting">Recruiting</option>
            <option value="Completed">Completed</option>
            <option value="NOT_RECRUITING">Not_Recruiting</option>
          </select>

          {/* Location Input */}
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Location..."
              className="p-3 w-full rounded-xl border border-gray-300 dark:border-neutral-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50 dark:bg-neutral-700 text-gray-900 dark:text-gray-100"
            />

            {/* Auto-suggest dropdown */}
            {citySuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white dark:bg-neutral-700 shadow-lg rounded-xl mt-1 z-50 p-2 max-h-40 overflow-y-auto">
                {citySuggestions.map((city, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setLocationFilter(city);
                      setCitySuggestions([]);
                    }}
                    className="p-2 cursor-pointer hover:bg-indigo-100 dark:hover:bg-neutral-600 rounded-lg"
                  >
                    {city}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ----------------------------- */}
      {/* TRIALS LIST */}
      {/* ----------------------------- */}
      <div className="max-w-5xl mx-auto flex flex-col gap-8 px-4">
        {/* Render real cards */}
        {trials.map((trial) => (
          <div key={trial.uid} className="transition-transform duration-300 hover:scale-105 hover:shadow-2xl">
            <ClinicalTrialCard trial={trial} />
          </div>
        ))}

        {/* Skeleton while fetching new page */}
        {loading && trials.length > 0 && (
          <>
            <TrialSkeleton />
            <TrialSkeleton />
          </>
        )}

        {/* Initial Load Skeleton */}
        {loading && trials.length === 0 && (
          <>
            <TrialSkeleton />
            <TrialSkeleton />
            <TrialSkeleton />
          </>
        )}

        {!hasMore && !loading && (
          <p className="text-center text-gray-400 dark:text-gray-500 text-lg">No more trials to show.</p>
        )}
      </div>
    </div>
  );
}