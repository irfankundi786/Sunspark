import { handleLead } from "../server/lead.js";
import { MAX_LEAD_BYTES, toVercel } from "../server/http.js";

// Vercel serverless function: POST /api/lead
export default toVercel(handleLead, MAX_LEAD_BYTES);
