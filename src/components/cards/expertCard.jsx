import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { MapPin, User2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { modifyUser } from "../util/userModification";

export default function ExpertCard({ expert }) {
  const stored = sessionStorage.getItem("userData") || JSON.stringify({ isResearcher: false });
  const isResearcher = JSON.parse(stored).isResearcher || false;

  const [isMeetingModal, setIsMeetingModal] = useState(false);
  const [isConnectModal, setIsConnectModal] = useState(false);

  const [follow, setFollow] = useState(false);
  const [connection, setConnection] = useState(false);

  const [connectionMessage, setConnectionMessage] = useState("");

  const { id, name, qualification, college, bio, specialties, researchInterests, homepage, score = 0 } =
    expert;

  const [meeting, setMeeting] = useState({
    date: "",
    time: "",
    topic: "",
  });

  const rat = isResearcher ? "Collaboration" : "Connection";

  const handleMeetingChange = (e) => {
    const { name, value } = e.target;
    setMeeting((prev) => ({ ...prev, [name]: value }));
  };

  /** ---------------------------
   *  FOLLOW / UNFOLLOW
   ---------------------------- */
  const handleFollow = async () => {
    if (follow) {
      await modifyUser("remove", "expert", { uid: id });
      setFollow(false);
    } else {
      await modifyUser("add", "expert", { expert });
      setFollow(true);
    }
  };

  /** ---------------------------
   *  CONNECTION REQUEST (WITH MESSAGE)
   ---------------------------- */
  const handleConnectionRequest = async () => {
    if (!connectionMessage.trim()) {
      alert("Please write a short message before sending.");
      return;
    }

    if (connection) {
      await modifyUser("remove", "connection", { id: id });
      setConnection(false);
    } else {
      await modifyUser("add", "connection", {
        expert,
        message: connectionMessage,
        id:id,
      });
      setConnection(true);
    }

    setConnectionMessage("");
    setIsConnectModal(false);
  };

  /** ---------------------------
   *  MEETING SCHEDULING
   ---------------------------- */
  const handleScheduleMeeting = async () => {
    if (!meeting.date || !meeting.time || !meeting.topic) {
      alert("Fill all meeting details first!");
      return;
    }

    await modifyUser("add", "meeting", {
      expertName: name,
      ...meeting,
      id:id,
    });

    setIsMeetingModal(false);

    setMeeting({
      date: "",
      time: "",
      topic: "",
    });
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-3xl bg-indigo-50 dark:bg-neutral-900 border border-indigo-200 dark:border-neutral-700 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 p-6 mb-6"
    >
      {/* HEADER */}
      <div className="flex items-center justify-between mb-3">
        <a
          href={homepage || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="text-2xl font-semibold text-indigo-900 dark:text-indigo-100 flex items-center gap-2 hover:underline"
        >
          <User2 className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
          {name}
        </a>
        <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-700 dark:text-indigo-200 text-xs px-3 py-1 rounded-full">
          {qualification}
        </Badge>
      </div>

      <div className="flex items-center gap-2 mb-2 text-indigo-700 dark:text-indigo-300">
        <MapPin className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
        <span className="text-sm font-medium">{college}</span>
      </div>

      <p className="text-indigo-800 dark:text-indigo-200 mb-3 leading-relaxed">{bio}</p>

      {/* MATCH SCORE */}
      <div className="mb-4">
        <div className="flex justify-between mb-1 text-sm font-medium text-indigo-700 dark:text-indigo-200">
          <span>Match Score</span>
          <span>{score}%</span>
        </div>
        <div className="w-full bg-indigo-200 dark:bg-neutral-700 h-2 rounded-full relative overflow-hidden">
          <div
            className="h-2 rounded-full transition-all duration-500 bg-indigo-600 dark:bg-indigo-400 shadow-[0_0_10px_2px_rgba(129,140,248,0.7)]"
            style={{ width: `${score}%` }}
          ></div>
        </div>
      </div>

      {/* SPECIALTIES */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-indigo-900 dark:text-indigo-100 mb-2">Specialties:</h4>
        <div className="flex flex-wrap gap-2">
          {specialties.map((spec, idx) => (
            <span
              key={idx}
              className="bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-50 text-xs px-3 py-1 rounded-full"
            >
              {spec}
            </span>
          ))}
        </div>
      </div>

      {/* RESEARCH INTERESTS */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-indigo-900 dark:text-indigo-100 mb-2">
          Research Interests:
        </h4>
        <div className="flex flex-wrap gap-2">
          {researchInterests.map((interest, idx) => (
            <span
              key={idx}
              className="bg-indigo-50 dark:bg-indigo-700 text-indigo-700 dark:text-indigo-50 text-xs px-3 py-1 rounded-md"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="flex flex-col md:flex-row gap-3 mt-4">

        {/* CONNECTION REQUEST BUTTON */}
        <Dialog open={isConnectModal} onOpenChange={setIsConnectModal}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto">
              {connection ? `Remove ${rat}` : `Request ${rat}`}
            </Button>
          </DialogTrigger>

          <DialogContent className="max-w-md bg-white dark:bg-neutral-900 p-6 rounded-2xl">
            <DialogHeader>
              <DialogTitle>Send {rat} Request</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <Label>Message</Label>
              <Input
                placeholder="Write a warm message..."
                value={connectionMessage}
                onChange={(e) => setConnectionMessage(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                onClick={handleConnectionRequest}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Send Request
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* FOLLOW */}
        <Button
          variant="outline"
          className="border-indigo-500 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-neutral-800 w-full sm:w-auto"
          onClick={handleFollow}
        >
          {follow ? "Unfollow" : "Follow"}
        </Button>

        {/* MEETING SCHEDULER */}
        <Dialog open={isMeetingModal} onOpenChange={setIsMeetingModal}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-900 dark:bg-indigo-700 hover:bg-indigo-800 text-white w-full sm:w-auto">
              Schedule Meeting
            </Button>
          </DialogTrigger>

          <DialogContent className="max-w-md bg-white dark:bg-neutral-900 p-6 rounded-2xl">
            <DialogHeader>
              <DialogTitle>Schedule Meeting with {name}</DialogTitle>
            </DialogHeader>

            <div className="space-y-3 py-4">
              <div>
                <Label>Date</Label>
                <Input type="date" name="date" value={meeting.date} onChange={handleMeetingChange} />
              </div>

              <div>
                <Label>Time</Label>
                <Input type="time" name="time" value={meeting.time} onChange={handleMeetingChange} />
              </div>

              <div>
                <Label>Topic</Label>
                <Input
                  placeholder="Enter discussion topic"
                  name="topic"
                  value={meeting.topic}
                  onChange={handleMeetingChange}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                onClick={handleScheduleMeeting}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Confirm Meeting
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </motion.div>
  );
}
