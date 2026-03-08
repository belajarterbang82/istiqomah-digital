
async function testProxy(proxyUrl) {
    try {
        const response = await fetch(proxyUrl, {
            method: 'OPTIONS',
            headers: {
                'Access-Control-Request-Method': 'POST',
                'Access-Control-Request-Headers': 'x-api-key, content-type, anthropic-version',
                'Origin': 'http://localhost:5500'
            }
        });
        console.log(`Proxy ${proxyUrl} OPTIONS status:`, response.status);
        console.log(`Proxy ${proxyUrl} OPTIONS CORS headers:`, response.headers.get('access-control-allow-origin'));
    } catch (err) {
        console.error(`Proxy ${proxyUrl} error:`, err.message);
    }
}

await testProxy('https://corsproxy.io/?url=https://api.anthropic.com/v1/messages');
await testProxy('https://api.allorigins.win/raw?url=https://api.anthropic.com/v1/messages');
