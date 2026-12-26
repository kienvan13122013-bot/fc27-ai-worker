export default {
  async fetch(request, env) {
    const allowedOrigin = "https://kienvan13122013-bot.github.io";
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": origin === allowedOrigin ? origin : allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: cors });

    try {
      const { prompt } = await request.json();
      if (!prompt || typeof prompt !== "string" || prompt.length > 4000) {
        return new Response(JSON.stringify({ err: "Prompt không hợp lệ" }), {
          status: 400, headers: { ...cors, "Content-Type": "application/json" }
        });
      }

      const model = "gemini-2.5-flash";
      const apiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );

      const data = await apiRes.json().catch(() => ({}));
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!apiRes.ok || !text) {
        return new Response(JSON.stringify({ err: data?.error?.message || `HTTP ${apiRes.status}` }), {
          status: apiRes.status || 502, headers: { ...cors, "Content-Type": "application/json" }
        });
      }

      return new Response(JSON.stringify({ text, model }), {
        headers: { ...cors, "Content-Type": "application/json" }
      });
    } catch (e) {
      return new Response(JSON.stringify({ err: e.message || "Proxy error" }), {
        status: 500, headers: { ...cors, "Content-Type": "application/json" }
      });
    }
  }
};
