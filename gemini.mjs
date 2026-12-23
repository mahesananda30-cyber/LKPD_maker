const MODEL = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
const balas = (status, message) => Response.json({ error: { message } }, { status });

export default async (req) => {
  if (req.method !== "POST") return balas(405, "Metode tidak didukung");
  const asal = req.headers.get("origin");
  if (asal && asal !== new URL(req.url).origin) return balas(403, "Ditolak");
  const kunci = process.env.GEMINI_API_KEY;
  if (!kunci) return balas(401, "GEMINI_API_KEY belum diisi di Netlify");
  let b;
  try { b = await req.json(); } catch { return balas(400, "Data tidak terbaca"); }
  if (!MODEL.includes(b.model) || !Array.isArray(b.parts)) return balas(400, "Permintaan salah");
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${b.model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": kunci },
    body: JSON.stringify({
      contents: [{ parts: b.parts }],
      generationConfig: b.json ? { responseMimeType: "application/json" } : {},
    }),
  });
  return new Response(r.body, { status: r.status, headers: { "Content-Type": "application/json" } });
};

export const config = { path: "/api/gemini" };
