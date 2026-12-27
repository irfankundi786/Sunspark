import { handleLead } from "../server/lead.js";
import { toVercel } from "../server/http.js";

// Vercel serverless function: POST /api/lead
export default toVercel(handleLead);
