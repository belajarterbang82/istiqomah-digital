const testProxy = async (proxyUrl) => {
    try {
        const url = proxyUrl + encodeURIComponent("https://api.anthropic.com/v1/messages");
        console.log("Testing:", url);
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': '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',
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-3-haiku-20240307',
                max_tokens: 10,
                messages: [{ role: 'user', content: 'hello' }]
            })
        });
        console.log("Status:", res.status);
        const data = await res.json();
        console.log("Data:", data.error ? data.error : data.content[0].text);
    } catch (e) {
        console.log("Error:", e.message);
    }
};

(async () => {
    console.log("=== corsproxy.io ===");
    await testProxy("https://corsproxy.io/?");
})();
