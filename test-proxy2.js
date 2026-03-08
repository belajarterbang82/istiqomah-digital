const testProxy = async (proxyUrl) => {
    try {
        const url = proxyUrl + "https://api.anthropic.com/v1/messages";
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
        const text = await res.text();
        console.log("Data:", text.substring(0, 100));
    } catch (e) {
        console.log("Error:", e.message);
    }
};

(async () => {
    await testProxy("https://thingproxy.freeboard.io/fetch/");
    await testProxy("https://corsproxy.io/?");
})();
