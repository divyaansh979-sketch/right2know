export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/ai") {
      if (request.method !== "POST") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
      }

      if (!env.GEMINI_API_KEY) {
        return Response.json(
          { error: "GEMINI_API_KEY is not configured in Cloudflare." },
          { status: 500 }
        );
      }

      const body = await request.json();
      const prompt = body?.prompt || body?.message || JSON.stringify(body);

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await geminiRes.json();
      const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

      return Response.json({ text, raw: data }, { status: geminiRes.status });
    }

    return env.ASSETS.fetch(request);
  },
};
