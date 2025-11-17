import { useEffect, useState } from "react";
import { modifyUser } from "../util/userModification";
import { Button } from "../ui/button";

export default function MeetingsPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ---------------------------
  // Fetch user
  // ---------------------------
  useEffect(() => {
    const fetchUser = async () => {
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
    fetchUser();
  }, []);

  // ---------------------------
  // Remove meeting
  // ---------------------------
  const removeMeeting = async (id) => {
    try {
      await modifyUser("remove", "meeting", { id });
      setUser((prev) => ({
        ...prev,
        meetings: prev.meetings.filter((m) => m.id !== id),
      }));
    } catch (err) {
      console.error("Remove meeting error:", err);
    }
  };

  if (loading) return <p className="text-gray-600 dark:text-gray-300">Loading…</p>;
  if (!user) return <p className="text-gray-600 dark:text-gray-300">No user logged in.</p>;

  const meetings = user.meetings || [];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-4xl font-semibold text-center mb-4 text-gray-900 dark:text-gray-100">
        Scheduled Meetings
      </h1>

      <div className="text-center mb-10">
        <p className="text-gray-500 dark:text-gray-400 mt-3 text-lg">
          View all your scheduled meetings with experts and manage them here.
        </p>
      </div>

      {meetings.length === 0 ? (
        <p className="text-center text-gray-600 dark:text-gray-400">
          No meetings scheduled at the moment.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {meetings.map((meeting) => (
            <div
              key={meeting.id}
              className="bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-2xl shadow-sm p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
            >
              {/* Expert name & meeting info */}
              <div>
                <h2 className="text-2xl font-medium text-gray-900 dark:text-gray-100">
                  {meeting.expertName || "Unknown Expert"}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                  Date: {meeting.date} | Time: {meeting.time}
                </p>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                  Topic: {meeting.topic || "No topic specified"}
                </p>
              </div>

              {/* Remove Button */}
              <div className="mt-3 md:mt-0">
                <Button
                  onClick={() => removeMeeting(meeting.id)}
                  className="bg-red-600 hover:bg-red-700 text-white w-full sm:w-auto"
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
