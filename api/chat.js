import { handleChat } from "../server/chat.js";
import { toVercel } from "../server/http.js";

// Vercel serverless function: POST /api/chat
export default toVercel(handleChat);
