import { useEffect, useState } from "react";
import { modifyUser } from "../util/userModification";

export default function InterestedTrials() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ------------------------------
  // 1) Fetch logged-in user
  // ------------------------------
  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetch("https://curalink-backend-ydhc.onrender.com/user/info", {
          method: "GET",
          credentials: "include",
        });

        const data = await res.json();
        setUser(data.user || null);
      } catch (err) {
        console.error("User fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    getUser();
  }, []);

  // ------------------------------
  // 2) Remove Interested Trial by ID
  // ------------------------------
  const removeTrial = async (uid) => {
    try {
      await modifyUser("remove", "trial", { uid });

      // Update UI instantly
      setUser((prev) => ({
        ...prev,
        interestedTrials: prev.interestedTrials.filter(
          (item) => item.uid !== uid
        ),
      }));
    } catch (err) {
      console.error("Remove trial error:", err);
    }
  };

  // ------------------------------
  // Loading Skeleton
  // ------------------------------
  if (loading)
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6 animate-pulse">
        <div className="h-12 bg-gray-300 dark:bg-gray-700 rounded-xl w-2/3 mx-auto" />
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded-xl w-1/2 mx-auto" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-40 bg-gray-300 dark:bg-gray-700 rounded-2xl" />
          ))}
        </div>
      </div>
    );

  if (!user)
    return (
      <p className="text-gray-600 dark:text-gray-300 text-center mt-10">
        No user logged in.
      </p>
    );

  const trials = user.interestedTrials || [];

  return (
    <div className="p-8 max-w-5xl mx-auto">

      {/* HEADER */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-semibold tracking-tight bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-transparent bg-clip-text">
          Interested Trials
        </h1>

        <p className="text-gray-500 dark:text-gray-400 mt-3 text-lg">
          These are the trials you've marked as important.
          Manage or remove them anytime.
        </p>
      </div>

      {/* EMPTY STATE */}
      {trials.length === 0 ? (
        <div className="
          text-center 
          py-16 
          bg-white 
          dark:bg-gray-800 
          border 
          dark:border-gray-700 
          rounded-2xl 
          shadow-sm
        ">
          <p className="text-gray-700 dark:text-gray-200 text-lg">
            No interested trials yet.
          </p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Start exploring trials and add the ones you want to follow.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {trials.map((trial) => (
            <div
              key={trial.uid}
              className="
                bg-white 
                dark:bg-gray-900
                rounded-2xl 
                shadow-sm 
                border 
                dark:border-gray-700 
                hover:shadow-md 
                transition-all 
                p-6
              "
            >
              {/* Title */}
              <h2 className="text-2xl font-medium text-gray-900 dark:text-gray-100">
                {trial.title || "Untitled Trial"}
              </h2>

              {/* Description */}
              {trial.condition && (
                <p className="text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">
                  {trial.condition}
                </p>
              )}

              {/* Remove Button */}
              <button
                onClick={() => removeTrial(trial.uid)}
                className="
                  mt-5 
                  bg-gray-900 
                  dark:bg-gray-700
                  text-white 
                  px-4 
                  py-2 
                  rounded-xl 
                  hover:bg-black 
                  dark:hover:bg-gray-600
                  transition 
                "
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
