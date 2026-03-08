async function test() {
    try {
        const res = await fetch("http://127.0.0.1:8788/api/claude", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": "sk-ant-...fake"
            },
            body: JSON.stringify({ hello: "world" })
        });
        console.log("Status:", res.status);
        console.log("Text:", await res.text());
    } catch (e) {
        console.error(e);
    }
}
test();
