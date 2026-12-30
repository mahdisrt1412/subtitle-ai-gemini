export const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
export function key() {
  const k = process.env.GEMINI_API_KEY;
  if (!k) throw new Error("کلید Gemini در تنظیمات میزبانی وارد نشده است.");
  return k;
}
export async function callGemini(path, body) {
  const url = `https://generativelanguage.googleapis.com/v1beta/${path}?key=${encodeURIComponent(key())}`;
  const r = await fetch(url, { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body) });
  const data = await r.json().catch(()=>({}));
  if (!r.ok) throw new Error(data?.error?.message || `Gemini API error ${r.status}`);
  return data;
}
export function json(res, status, data) {
  res.status(status).setHeader("Content-Type","application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}
