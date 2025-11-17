import { useEffect, useState } from "react";
import { modifyUser } from "../util/userModification";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

export default function ConnectionsRequestsPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatMessage, setChatMessage] = useState("");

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
        console.log(data.user);
      } catch (err) {
        console.error("User fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  // ---------------------------
  // Remove connection request
  // ---------------------------
  const removeRequest = async (id) => {
    try {
      await modifyUser("remove", "connection", { id });
      setUser((prev) => ({
        ...prev,
        connectionRequests: prev.connectionRequests.filter((c) => c.id !== id),
      }));
    } catch (err) {
      console.error("Remove connection request error:", err);
    }
  };

  if (loading)
    return <p className="text-gray-600 dark:text-gray-300">Loading…</p>;
  if (!user)
    return (
      <p className="text-gray-600 dark:text-gray-300">No user logged in.</p>
    );

  const requests = user.connectionRequests || [];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-4xl font-semibold text-center mb-4 text-gray-900 dark:text-gray-100">
        Connection Requests
      </h1>

      <div className="text-center mb-10">
        <p className="text-gray-500 dark:text-gray-400 mt-3 text-lg">
          Connect and chat with experts globally at your fingertips
        </p>
      </div>

      {requests.length === 0 ? (
        <p className="text-center text-gray-600 dark:text-gray-400">
          No connection requests at the moment.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-2xl shadow-sm p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
            >
              {/* Expert name & message */}
              <div>
                <h2 className="text-2xl font-medium text-gray-900 dark:text-gray-100">
                  {req.expert.name || "Unknown Expert"}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                  {req.message || "wants to connect with you."}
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
                      <DialogTitle>Chat with {req.expert.name}</DialogTitle>
                    </DialogHeader>

                    <div className="mt-4 flex flex-col gap-3 h-60 overflow-y-auto border dark:border-gray-700 p-2 rounded-xl bg-gray-50 dark:bg-gray-800">
                      {/* Dummy chat messages */}
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        <strong>{req.expert.name}:</strong> Hello!
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        <strong>You:</strong> Hi, thanks for connecting.
                      </p>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Input
                        placeholder="Type a message..."
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                      />
                      <Button
                        onClick={() => {
                          // For dummy UI just clear input
                          setChatMessage("");
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                      >
                        Send
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Remove Button */}
                <Button
                  onClick={() => removeRequest(req.id)}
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
