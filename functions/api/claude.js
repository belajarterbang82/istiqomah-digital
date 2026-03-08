export async function onRequest({ request, env }) {
    const CORS = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, x-api-key",
        "Access-Control-Max-Age": "86400",
    };

    // Handle preflight
    if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: CORS });
    }

    if (request.method !== "POST") {
        return new Response(JSON.stringify({ message: "Claude Proxy aktif. Kirim POST request." }), {
            status: 200, headers: { "Content-Type": "application/json", ...CORS }
        });
    }

    try {
        const body = await request.json();

        // Ambil API key: dari header, atau dari env variable (lebih aman)
        const apiKey = request.headers.get("x-api-key")
                    || env?.CLAUDE_API_KEY
                    || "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";

        if (!apiKey) {
            return new Response(JSON.stringify({ error: "Missing Claude API Key" }), {
                status: 400, headers: { "Content-Type": "application/json", ...CORS }
            });
        }

        const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": apiKey,
                "anthropic-version": "2023-06-01"
            },
            body: JSON.stringify(body),
        });

        const data = await anthropicRes.text();

        return new Response(data, {
            status: anthropicRes.status,
            headers: { "Content-Type": "application/json", ...CORS }
        });

    } catch (err) {
        return new Response(JSON.stringify({ error: "Proxy error: " + err.message }), {
            status: 500, headers: { "Content-Type": "application/json", ...CORS }
        });
    }
}
