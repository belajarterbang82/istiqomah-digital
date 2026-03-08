async function test() {
    try {
        const res = await fetch("http://127.0.0.1:8788/api/claude", {
            method: "OPTIONS"
        });
        console.log("Status:", res.status);
        console.log("Headers:", [...res.headers.entries()]);
    } catch (e) {
        console.error(e);
    }
}
test();
