// Forum3000.jsx
import React, { useState, useEffect } from "react";
import { FaHeart, FaPlus, FaComment } from "react-icons/fa";
import axios from "axios";

export default function Forum3000() {
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState("new");
  const [topic, setTopic] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newPost, setNewPost] = useState({ title: "", question: "", topic: "Other" });
  const [commentInputs, setCommentInputs] = useState({});
  const [expandedPosts, setExpandedPosts] = useState({}); // track expansion per post

  const TOPICS = [
    "Patient Experience",
    "Clinical Question",
    "Treatment Discussion",
    "Medical Research",
    "Case Study",
    "Other"
  ];

  const loggedInUser = "YourUserName";

  const axiosInstance = axios.create({
    baseURL: "https://curalink-backend-ydhc.onrender.com/forum",
    withCredentials: true,
  });

  const fetchPosts = async () => {
    try {
      const res = await axiosInstance.get("/posts", { params: { sort, topic } });
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [sort, topic]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post("/post", newPost);
      setShowModal(false);
      setNewPost({ title: "", question: "", topic: "Other" });
      fetchPosts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLikeToggle = async (post) => {
    try {
      const url = post.likes.includes(loggedInUser)
        ? `/posts/${post._id}/unlike`
        : `/posts/${post._id}/like`;

      await axiosInstance.post(url);

      // update locally to avoid full fetch
      setPosts((prev) =>
        prev.map((p) =>
          p._id === post._id
            ? {
                ...p,
                likes: post.likes.includes(loggedInUser)
                  ? p.likes.filter((u) => u !== loggedInUser)
                  : [...p.likes, loggedInUser],
                likeCount: post.likes.includes(loggedInUser)
                  ? p.likeCount - 1
                  : (p.likeCount || 0) + 1,
              }
            : p
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (postId) => {
    const text = commentInputs[postId];
    if (!text) return;
    try {
      await axiosInstance.post(`/posts/${postId}/comment`, { text });
      setCommentInputs({ ...commentInputs, [postId]: "" });

      // update locally
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? {
                ...p,
                comments: [...p.comments, { name: loggedInUser, text }],
              }
            : p
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const toggleExpand = (postId) => {
    setExpandedPosts((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <h1 className="text-5xl font-bold mb-2 text-center bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-pink-500 to-yellow-500">
        Forum
      </h1>
      <p className="mb-8 text-center text-gray-700 dark:text-gray-300 max-w-2xl mx-auto text-lg">
        Connect, chat, and read posts from other users. Share your experiences, ask questions, and join the discussion.
      </p>

      {/* Filters */}
      <div className="flex flex-wrap justify-center items-center gap-4 mb-8">
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="new">Newest</option>
          <option value="old">Oldest</option>
          <option value="mostLiked">Most Liked</option>
        </select>

        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Topics</option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <button
          className="bg-indigo-600 text-white p-3 rounded-full hover:bg-indigo-700 shadow-md"
          onClick={() => setShowModal(true)}
        >
          <FaPlus size={18} />
        </button>
      </div>

      {/* Posts Grid */}
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <div
            key={post._id}
            className="bg-white dark:bg-gray-800 rounded-3xl transition-all duration-300 p-5 flex flex-col justify-between border border-transparent dark:border-gray-700 hover:shadow-2xl hover:backdrop-blur-sm hover:-translate-y-1"
          >
            <div>
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{post.title}</h3>
                <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded-full">{post.topic}</span>
              </div>

              <p className="text-gray-800 dark:text-gray-200 mb-3 text-lg">{post.question}</p>

              <div className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                By {post.createdBy} • {new Date(post.createdAt).toLocaleString()}
              </div>
            </div>

            {/* Like & Comment toggle */}
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => handleLikeToggle(post)}
                className={`flex items-center gap-3 text-2xl ${post.likes.includes(loggedInUser) ? "text-red-500" : "text-gray-500 dark:text-gray-300"}`}
              >
                <FaHeart size={28} /> {post.likeCount || 0}
              </button>

              <button
                onClick={() => toggleExpand(post._id)}
                className="flex items-center gap-2 text-xl text-gray-500 dark:text-gray-300"
              >
                <FaComment size={24} /> {post.comments.length}
              </button>
            </div>

            {/* Expandable comments */}
            {expandedPosts[post._id] && (
              <div className="flex flex-col gap-3">
                <div className="max-h-40 overflow-y-auto">
                  {post.comments.map((c, idx) => (
                    <div key={idx} className="border-t pt-1 text-base text-gray-800 dark:text-gray-200">
                      <span className="font-semibold">{c.name}</span>: {c.text}
                    </div>
                  ))}
                </div>

                {/* Comment Input */}
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    value={commentInputs[post._id] || ""}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post._id]: e.target.value })}
                    className="border rounded-xl px-3 py-2 w-2/3 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-base"
                  />
                  <button
                    onClick={() => handleComment(post._id)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl w-1/3 hover:bg-indigo-700 text-base"
                  >
                    Comment
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* CREATE POST MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl w-full max-w-md shadow-lg">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">Create New Post</h2>
            <form onSubmit={handleCreatePost} className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Title"
                value={newPost.title}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                className="border rounded-xl px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-base"
                required
              />
              <textarea
                placeholder="Question / Content"
                value={newPost.question}
                onChange={(e) => setNewPost({ ...newPost, question: e.target.value })}
                className="border rounded-xl px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-base"
                rows={4}
                required
              />
              <select
                value={newPost.topic}
                onChange={(e) => setNewPost({ ...newPost, topic: e.target.value })}
                className="border rounded-xl px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-base"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <div className="flex justify-end gap-2 mt-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-xl">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700">
                  Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
