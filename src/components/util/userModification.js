// userModification.js
import axios from "axios";

const BASE_URL = "https://curalink-backend-ydhc.onrender.com/user";

/**
 * Generic API caller for adding/removing items
 * field = "connection" | "expert" | "publication" | "trial" | "meeting"
 * type  = "add" | "remove"
 */
export async function modifyUser(type, field, data) {
  try {
    const res = await axios.post(`${BASE_URL}/${type}/${field}`, data, {
      withCredentials: true,
    });

    return res.data;
  } catch (err) {
    console.error("User modification error:", err);
    throw err;
  }
}
