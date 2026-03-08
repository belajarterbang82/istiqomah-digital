const fetch = (await import('node-fetch')).default;

async function testCloudflareFunction() {
    try {
        const response = await fetch('https://istiqomah-digital.pages.dev/api/claude', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': 'sk-ant-test'
            },
            body: JSON.stringify({
                model: 'claude-3-haiku-20240307',
                max_tokens: 10,
                messages: [{ role: 'user', content: 'Halo' }]
            })
        });

        console.log("Status:", response.status);
        console.log("Headers:", Object.fromEntries(response.headers.entries()));
        console.log("Response text:", await response.text());
    } catch (err) {
        console.error("Fetch error:", err);
    }
}

testCloudflareFunction();
