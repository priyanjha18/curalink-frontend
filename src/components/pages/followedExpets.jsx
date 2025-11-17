import { useEffect, useState } from "react";
import { modifyUser } from "../util/userModification";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

export default function FollowedExpertsPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatMessage, setChatMessage] = useState("");

  // ---------------------------
  // Fetch logged-in user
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
  // Unfollow expert
  // ---------------------------
  const unfollowExpert = async (id) => {
    try {
      await modifyUser("remove", "expert", { id });
      setUser((prev) => ({
        ...prev,
        followedExperts: prev.followedExperts.filter(
          (e) => e.expert.id !== id
        ),
      }));
    } catch (err) {
      console.error("Unfollow error:", err);
    }
  };

  // ---------------------------
  // Skeleton while loading
  // ---------------------------
  if (loading) return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      {[...Array(3)].map((_, idx) => (
        <div key={idx} className="bg-gray-200 dark:bg-gray-700 rounded-2xl p-6 animate-pulse h-28"></div>
      ))}
    </div>
  );

  if (!user) return <p className="text-gray-600 dark:text-gray-300 text-center mt-10">No user logged in.</p>;

  const experts = user.followedExperts || [];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-4xl font-semibold text-center mb-4 text-gray-900 dark:text-gray-100">
        Followed Experts
      </h1>

      <div className="text-center mb-10">
        <p className="text-gray-500 dark:text-gray-400 mt-3 text-lg">
          Keep track of the experts you follow and chat with them anytime.
        </p>
      </div>

      {experts.length === 0 ? (
        <p className="text-center text-gray-600 dark:text-gray-400">
          You are not following any experts yet.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {experts.map((expert) => (
            <div
              key={expert.expert.id}
              className="bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-2xl shadow-sm p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
            >
              {/* Expert info */}
              <div>
                <h2 className="text-2xl font-medium text-gray-900 dark:text-gray-100">
                  {expert.expert.name || "Unknown Expert"}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                  {expert.expert.college || "No college info"} • {expert.expert.degree || "No specialty"}
                </p>
              </div>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mt-3 md:mt-0">
                {/* Chat Dialog */}
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto">
                      Chat
                    </Button>
                  </DialogTrigger>

                  <DialogContent className="max-w-md bg-white dark:bg-gray-900 p-6 rounded-2xl">
                    <DialogHeader>
                      <DialogTitle>Chat with {expert.expert.name}</DialogTitle>
                    </DialogHeader>

                    <div className="mt-4 flex flex-col gap-3 h-60 overflow-y-auto border dark:border-gray-700 p-2 rounded-xl bg-gray-50 dark:bg-gray-800">
                      <p className="text-sm text-gray-700 dark:text-gray-300"><strong>{expert.expert.name}:</strong> Hello!</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300"><strong>You:</strong> Hi, how are you?</p>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Input
                        placeholder="Type a message..."
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                      />
                      <Button
                        onClick={() => setChatMessage("")}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                      >
                        Send
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Unfollow Button */}
                <Button
                  onClick={() => unfollowExpert(expert.expert.id)}
                  className="bg-red-600 hover:bg-red-700 text-white w-full sm:w-auto"
                >
                  Unfollow
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
