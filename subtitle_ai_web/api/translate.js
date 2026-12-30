import { MODEL, callGemini, json } from "./_gemini.js";
export default async function handler(req, res) {
  if (req.method !== "POST") return json(res,405,{error:"Method not allowed"});
  try {
    const { entries, genre, context, style, targetLanguage, glossary } = req.body || {};
    if (!Array.isArray(entries) || !entries.length || entries.length > 35) return json(res,400,{error:"هر درخواست باید بین ۱ تا ۳۵ دیالوگ داشته باشد."});
    const numbered = entries.map((e,i)=>`${i+1}. ${String(e.text ?? "").replace(/\s+/g," ").trim()}`).join("\n");
    const prompt = `شما مترجم حرفه‌ای زیرنویس هستید. متن زیر را به ${targetLanguage || "فارسی"} ترجمه کن.
موضوع/ژانر: ${genre || "عمومی"}
اطلاعات داستان و شخصیت‌ها: ${context || "ارائه نشده"}
لحن: ${style || "طبیعی و محاوره‌ای"}
واژه‌نامه اجباری: ${glossary || "ندارد"}
قواعد:
- معنی، شوخی، کنایه، لحن و رابطه شخصیت‌ها را با توجه به ژانر و بافت حفظ کن.
- ترجمه روان و مناسب زیرنویس باشد.
- ترتیب و تعداد خطوط دقیقاً حفظ شود.
- هیچ توضیح اضافه‌ای ننویس.
- پاسخ فقط شماره‌گذاری‌شده باشد، دقیقاً مانند 1. ترجمه
متن:
${numbered}`;
    const d = await callGemini(`models/${encodeURIComponent(MODEL)}:generateContent`,{
      contents:[{role:"user",parts:[{text:prompt}]}],
      generationConfig:{temperature:0.35,responseMimeType:"text/plain"}
    });
    const output=d?.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
    if(!output) throw new Error("پاسخ قابل استفاده‌ای از Gemini دریافت نشد.");
    const map=new Map();
    for(const line of output.split(/\r?\n/)){const m=line.match(/^\s*(\d+)[.)、-]\s*(.*)$/);if(m)map.set(Number(m[1]),m[2].trim());}
    const translations=entries.map((_,i)=>map.get(i+1)||"");
    if(translations.some(x=>!x))throw new Error("خروجی Gemini کامل نبود؛ دوباره تلاش کنید.");
    return json(res,200,{translations,model:MODEL});
  } catch(e) { return json(res,500,{error:e.message}); }
}
