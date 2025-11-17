import { useEffect, useState } from "react";
import { modifyUser } from "../util/userModification";

export default function InterestedPublications() {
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
  // 2) Remove Interested Publication
  // ------------------------------
  const removePublication = async (id) => {
    try {
      await modifyUser("remove", "publication", { id });

      // Update UI instantly
      setUser((prev) => ({
        ...prev,
        favoritePublications: prev.favoritePublications.filter(
          (item) => item.id !== id
        ),
      }));
    } catch (err) {
      console.error("Remove publication error:", err);
    }
  };

  if (loading) return <p className="text-gray-600 dark:text-gray-300">Loading…</p>;
  if (!user) return <p className="text-gray-600 dark:text-gray-300">No user logged in.</p>;

  const pubs = user.favoritePublications || [];

  return (
    <div className="p-8 max-w-5xl mx-auto">

      {/* HEADER */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
          Saved Publications
        </h1>

        <p className="text-gray-500 dark:text-gray-400 mt-3 text-lg">
          All the research papers you care about — neatly stored here.
          Feel free to manage or remove them anytime.
        </p>
      </div>

      {/* EMPTY STATE */}
      {pubs.length === 0 ? (
        <div
          className="
            text-center 
            py-16 
            bg-white 
            dark:bg-gray-800 
            border 
            dark:border-gray-700 
            rounded-2xl 
            shadow-sm
          "
        >
          <p className="text-gray-700 dark:text-gray-200 text-lg">
            No saved publications yet.
          </p>

          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Start exploring research and save your favourite papers.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pubs.map((pub) => (
            <div
              key={pub.id}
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
                {pub.title || "Untitled Publication"}
              </h2>

              {/* Description */}
              {pub.abstract && (
                <p className="text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">
                  {pub.abstract.length > 200
                    ? pub.abstract.slice(0, 200) + "..."
                    : pub.abstract}
                </p>
              )}

              {/* Remove Button */}
              <button
                onClick={() => removePublication(pub.id)}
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
