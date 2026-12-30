import { MODEL, key, json } from "./_gemini.js";
export default async function handler(req, res) {
  if (req.method !== "GET") return json(res,405,{error:"Method not allowed"});
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}?key=${encodeURIComponent(key())}`);
    const d = await r.json().catch(()=>({}));
    if (!r.ok) throw new Error(d?.error?.message || `HTTP ${r.status}`);
    return json(res,200,{connected:true,model:MODEL,modelName:d.displayName || MODEL,checkedAt:new Date().toISOString()});
  } catch(e) { return json(res,200,{connected:false,model:MODEL,error:e.message,checkedAt:new Date().toISOString()}); }
}
