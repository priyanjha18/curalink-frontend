import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  Calendar,
  MapPin,
  Building2,
  ClipboardList,
  Mail,
} from "lucide-react";

import { modifyUser } from "../util/userModification"; // <<— your helper

export default function ClinicalTrialCard({ trial, initialInterest }) {
  const [interested, setInterested] = useState(initialInterest || false);
  const [loading, setLoading] = useState(false);

  const {
    uid,
    title,
    status,
    condition,
    description,
    eligibility,
    location,
    startDate,
    organizer,
    contactEmail,
  } = trial;

  // -------------------------
  // 🔥 Toggle Interested Trial
  // -------------------------
  const handleInterestToggle = async () => {
    if (!uid) return;

    setLoading(true);

    try {
      const action = interested ? "remove" : "add"; // add → remove toggle
      const id=uid

      await modifyUser(action, "trial", {
        uid,
        title,
        organizer,
        status,
        condition,
      });

      setInterested(!interested); // update UI
    } catch (err) {
      console.error("Failed to toggle trial interest:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className="w-full lg:w-[70%] bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-neutral-900 dark:to-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-2xl shadow-md hover:shadow-xl p-6 mx-auto mb-6 transition-all duration-200"
    >
      {/* Status */}
      <div className="flex justify-between items-center mb-2">
        <Badge
          className={`${
            status.toLowerCase() === "recruiting"
              ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200"
              : "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
          } text-sm font-medium px-3 py-1 rounded-full`}
        >
          {status}
        </Badge>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">
          UID: {uid}
        </p>
      </div>

      {/* Title */}
      <h2 className="text-2xl font-bold text-indigo-900 dark:text-indigo-200 mb-3">
        {title}
      </h2>

      {/* Condition */}
      <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300 mb-3">
        <span className="font-bold text-indigo-500 dark:text-indigo-400">
          Condition:{" "}
        </span>
        {condition}
      </p>

      {/* Description */}
      <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
        {description.length > 150
          ? `${description.slice(0, 350)}...`
          : description}
      </p>

      {/* Eligibility */}
      <div className="flex items-start gap-2 mb-3">
        <ClipboardList className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-1" />
        <p className="text-sm text-gray-700 dark:text-gray-300">
          <span className="font-semibold text-indigo-500 dark:text-indigo-400">
            Eligibility:{" "}
          </span>
          {eligibility.length > 300
            ? `${eligibility.slice(0, 1500)}...`
            : eligibility}
        </p>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-sm text-gray-600 dark:text-gray-300 mb-4">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>{location}</span>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>Start: {startDate}</span>
        </div>

        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-indigo-500 dark:text-indigo-300" />
          {contactEmail ? (
            <a
              href={`mailto:${contactEmail}`}
              className="text-indigo-700 dark:text-indigo-400 hover:underline"
            >
              {contactEmail}
            </a>
          ) : (
            <span className="italic text-gray-400">No contact email listed</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>{organizer}</span>
        </div>
      </div>

      {/* BUTTON — toggle interest */}
      <Button
        onClick={handleInterestToggle}
        disabled={loading}
        className={`w-full py-2 rounded-full font-semibold transition-all duration-200 ${
          interested
            ? "bg-red-600 hover:bg-red-700 text-white"
            : "bg-indigo-600 hover:bg-indigo-700 text-white"
        }`}
      >
        {loading
          ? "Processing..."
          : interested
          ? "Remove Interest"
          : "Express Interest"}
      </Button>
    </motion.div>
  );
}
