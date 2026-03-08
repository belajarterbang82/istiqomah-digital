async function testAll() {
    console.log("--- OPTIONS ---");
    try {
        const response1 = await fetch('https://istiqomah-digital.pages.dev/api/claude-test1', {
            method: 'OPTIONS',
            headers: {
                'Access-Control-Request-Method': 'POST',
                'Access-Control-Request-Headers': 'x-api-key, content-type',
                'Origin': 'http://localhost:5500'
            }
        });
        console.log("OPTIONS Status:", response1.status);
        console.log("OPTIONS Body:", await response1.text());
    } catch (e) { console.error(e); }

    console.log("\n--- POST ---");
    try {
        const response2 = await fetch('https://istiqomah-digital.pages.dev/api/claude-test1', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': 'sk-ant-test',
                'Origin': 'http://localhost:5500'
            },
            body: JSON.stringify({
                model: 'claude-3-haiku-20240307',
                max_tokens: 10,
                messages: [{ role: 'user', content: 'Halo' }]
            })
        });
        console.log("POST Status:", response2.status);
        console.log("POST Body:", await response2.text());
    } catch (e) { console.error(e); }
}

testAll();
