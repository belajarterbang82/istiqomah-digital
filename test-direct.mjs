const fetch = (await import('node-fetch')).default;

async function testDirectAnthropic() {
    try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': 'sk-ant-test',
                'anthropic-version': '2023-06-01',
                // This header tells Anthropic to allow requests from the browser
                'anthropic-dangerously-allow-browser': 'true'
            },
            body: JSON.stringify({
                model: 'claude-3-haiku-20240307',
                max_tokens: 10,
                messages: [{ role: 'user', content: 'Halo' }]
            })
        });

        console.log("Status:", response.status);
        console.log("Response text:", await response.text());
    } catch (err) {
        console.error("Fetch error:", err);
    }
}

testDirectAnthropic();
