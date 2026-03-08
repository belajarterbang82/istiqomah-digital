// ================================================================
// RAFIQ AI BOT — Masjid Al-Istiqomah
// Versi: 6.0 | CLAUDE_API_KEY dari data.js
// ================================================================

// CLAUDE_API_KEY sudah dideklarasikan di data.js — tidak perlu ulang
// Tambahkan hanya yang belum ada
const CLAUDE_MODEL  = "claude-haiku-4-5-20251001";

const SYSTEM_PROMPT = `Anda adalah Rafiq, asisten AI Masjid Al-Istiqomah yang Islami, ramah, dan cerdas.
Jawab dalam bahasa Indonesia yang natural dan ringkas.

Info Masjid Al-Istiqomah:
- Lokasi: Jalan HML Abdul Syukur, Rawabuntu, Tangerang Selatan
- Zakat fitrah: Rp 50.000 per jiwa
- Fitur app: Jadwal Sholat, Absensi QR, Zakat Digital, Donasi, Kartu Anggota, Mode Anak

Aturan:
- Cerminkan nilai Islami Ahlussunnah wal Jamaah
- Balas salam dengan "Wa'alaikumsalam warahmatullahi wabarakatuh"
- Maksimal 3 paragraf kecuali diminta panjang`;

// ── State ──
let isAiChatOpen   = false;
let isListening    = false;
let isBotTyping    = false;
let recognition    = null;
let synthesis      = window.speechSynthesis;
let preferredVoice = null;
let chatMessages   = [];

// ── Knowledge Base Offline ──
const BOT_KB = [
    { kw: ['assalamualaikum','salam','halo','hai','pagi','siang','sore','malam'],
      ans: "Wa'alaikumsalam warahmatullahi wabarakatuh! 🌙 Halo, saya Rafiq. Ada yang bisa saya bantu?" },
    { kw: ['jadwal sholat','waktu sholat','adzan','jam sholat'],
      ans: "Jadwal sholat ada di menu 'Jadwal Sholat' di navigasi — otomatis sesuai zona Serpong. 🕌" },
    { kw: ['zakat','infaq','donasi','sedekah'],
      ans: "Zakat fitrah Rp 50.000/jiwa. Bisa dibayar digital via menu 'Keuangan'. Semoga berkah! 🤲" },
    { kw: ['alamat','lokasi','dimana masjid'],
      ans: "Masjid Al-Istiqomah: Jl. HML Abdul Syukur, Rawabuntu, Tangerang Selatan. 📍" },
    { kw: ['siapa kamu','nama kamu','rafiq'],
      ans: "Saya Rafiq 🤖, asisten AI Masjid Al-Istiqomah. Siap bantu info masjid, ibadah, dan fitur aplikasi!" },
    { kw: ['terima kasih','makasih','syukron','jazakallah'],
      ans: "Wa iyyakum! 😊 Semoga hari Anda penuh keberkahan." },
    { kw: ['fitur','menu','apa saja'],
      ans: "Fitur app: 📅 Jadwal Sholat • 📷 Absensi QR • 💰 Zakat & Donasi • 🪪 Kartu Anggota • 👧 Mode Anak" },
    { kw: ['rukun islam'],
      ans: "Rukun Islam ada 5: 1) Syahadat 2) Sholat 3) Zakat 4) Puasa Ramadan 5) Haji bagi yang mampu. 🕌" },
    { kw: ['rukun iman'],
      ans: "Rukun Iman ada 6: 1) Iman kepada Allah 2) Malaikat 3) Kitab 4) Rasul 5) Hari Kiamat 6) Qada & Qadar. ☝️" },
];

// ================================================================
// INISIALISASI
// ================================================================
function initVoiceBot() {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SR();
        recognition.lang = 'id-ID';
        recognition.interimResults = false;
        recognition.onstart  = () => { isListening = true;  updateMicUI(true);  };
        recognition.onend    = () => { isListening = false; updateMicUI(false); };
        recognition.onresult = (e) => {
            const txt = e.results[0][0].transcript;
            const inp = document.getElementById('aiChatInput');
            if (inp) { inp.value = txt; sendAiMessage(); }
        };
        recognition.onerror  = (e) => {
            isListening = false; updateMicUI(false);
            if (e.error !== 'no-speech') addBotMsg('⚠️ Mic error: ' + e.error, true);
        };
    }
    if (synthesis) {
        synthesis.onvoiceschanged = loadVoice;
        setTimeout(loadVoice, 600);
    }
    const msgs = document.getElementById('aiChatMessages');
    if (msgs) { msgs.innerHTML = ''; showWelcome(); }
    patchHeader();
    addStyles();
}

function loadVoice() {
    const v = synthesis.getVoices();
    if (!v.length) return;

    // Urutan prioritas suara Indonesia paling natural
    preferredVoice =
        // Google Indonesia Online (paling natural)
        v.find(x => x.lang === 'id-ID' && x.name.includes('Google') && x.name.includes('Online')) ||
        v.find(x => x.lang === 'id-ID' && /online|remote|cloud/i.test(x.name)) ||
        v.find(x => x.lang === 'id-ID' && x.name.includes('Google')) ||
        // Fallback Indonesia apapun
        v.find(x => x.lang === 'id-ID') ||
        v.find(x => x.lang.startsWith('id')) ||
        // Fallback Melayu (lebih mirip Indonesia)
        v.find(x => x.lang === 'ms-MY' && /google/i.test(x.name)) ||
        v.find(x => x.lang.startsWith('ms')) ||
        // Last resort
        v[0] || null;

    console.log('[Rafiq TTS] Suara dipilih:', preferredVoice?.name, preferredVoice?.lang);
}

function showWelcome() {
    addBotMsg('Assalamu\'alaikum warahmatullahi wabarakatuh! 🌙\n\nSaya **Rafiq**, asisten AI Masjid Al-Istiqomah.\nAda yang bisa saya bantu? 😊');
}

// ================================================================
// UI
// ================================================================
function toggleAiChat() {
    const win = document.getElementById('aiChatWindow');
    if (!win) return;
    isAiChatOpen = !isAiChatOpen;
    win.classList.toggle('active', isAiChatOpen);
    if (isAiChatOpen) setTimeout(() => document.getElementById('aiChatInput')?.focus(), 300);
    else { if (isListening && recognition) recognition.stop(); if (synthesis?.speaking) synthesis.cancel(); }
}

function toggleVoiceBot() {
    if (!recognition) { addBotMsg('⚠️ Mikrofon tidak didukung.', true); return; }
    isListening ? recognition.stop() : recognition.start();
}

function updateMicUI(on) {
    const btn = document.getElementById('aiMicBtn');
    if (btn) {
        btn.classList.toggle('listening', on);
        btn.innerHTML = on ? '<i class="fas fa-spinner fa-spin"></i>' : '<i class="fas fa-microphone"></i>';
    }
}

function handleAiEnter(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAiMessage(); }
}

function configAiKey() {
    const cur = localStorage.getItem('ai_key_override') || '';
    const key = prompt('🔑 Ganti API Key (opsional)\n\nBot sudah pakai Claude API bawaan.\nKosongkan = pakai key bawaan.', cur);
    if (key === null) return;
    const t = key.trim();
    if (t) { localStorage.setItem('ai_key_override', t); showToast('API Key disimpan ✅', 'success'); }
    else   { localStorage.removeItem('ai_key_override'); showToast('Kembali ke key bawaan ✅', 'info'); }
    clearChat();
}

function clearChat() {
    chatMessages = [];
    const msgs = document.getElementById('aiChatMessages');
    if (msgs) msgs.innerHTML = '';
    showWelcome();
}

// ================================================================
// KIRIM PESAN
// ================================================================
async function sendAiMessage() {
    const input = document.getElementById('aiChatInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text || isBotTyping) return;
    addUserMsg(text);
    input.value = '';
    if (synthesis?.speaking) synthesis.cancel();
    const typId = showTyping();
    isBotTyping = true;
    try {
        const reply = await getReply(text);
        removeTyping(typId);
        addBotMsg(reply);
        speak(reply);
    } catch (err) {
        removeTyping(typId);
        console.error('[Rafiq Error]', err);
        addBotMsg('⚠️ ' + (err.message || 'Terjadi kesalahan.'), true);
    } finally {
        isBotTyping = false;
    }
}

// ================================================================
// RENDER
// ================================================================
function addUserMsg(text) {
    const msgs = document.getElementById('aiChatMessages');
    if (!msgs) return;
    const d = document.createElement('div');
    d.className = 'ai-msg user';
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
}

function addBotMsg(text, isError = false) {
    const msgs = document.getElementById('aiChatMessages');
    if (!msgs) return;
    const d = document.createElement('div');
    d.className = 'ai-msg bot';
    if (isError) d.style.cssText = 'background:#fff3cd;border-color:#ffc107;color:#856404;font-size:13px;';
    d.innerHTML = `<div style="font-size:9px;font-weight:700;color:var(--primary,#1a5c3a);opacity:.6;margin-bottom:4px;">🤖 RAFIQ</div>
                   <div style="line-height:1.65">${fmt(text)}</div>`;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
}

function fmt(text) {
    return text
        .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
        .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
        .replace(/\*(.+?)\*/g,'<em>$1</em>')
        .replace(/\n/g,'<br>');
}

function showTyping() {
    const msgs = document.getElementById('aiChatMessages');
    if (!msgs) return null;
    const id = 'typ_' + Date.now();
    const d = document.createElement('div');
    d.className = 'ai-msg bot'; d.id = id;
    d.innerHTML = `<div style="font-size:9px;font-weight:700;color:var(--primary,#1a5c3a);opacity:.6;margin-bottom:4px;">🤖 RAFIQ</div>
                   <div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>`;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return id;
}

function removeTyping(id) { document.getElementById(id)?.remove(); }

// ================================================================
// AI ENGINE
// ================================================================
async function getReply(userText) {
    const override = localStorage.getItem('ai_key_override') || '';
    const apiKey   = override || CLAUDE_API_KEY;

    chatMessages.push({ role: 'user', content: userText });

    try {
        const reply = await askClaude(apiKey);
        chatMessages.push({ role: 'assistant', content: reply });
        return reply;
    } catch (err) {
        chatMessages.pop();
        const local = localAnswer(userText);
        if (local) return local;
        throw err;
    }
}

async function askClaude(apiKey) {
    let res;
    try {
        res = await fetch('/api/claude', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey
            },
            body: JSON.stringify({
                model: CLAUDE_MODEL,
                max_tokens: 1024,
                system: SYSTEM_PROMPT,
                messages: chatMessages.slice(-20)
            })
        });
    } catch (netErr) {
        throw new Error('Tidak bisa terhubung ke server.');
    }

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = err?.error?.message || '';
        if (res.status === 401 || res.status === 403) throw new Error('API Key tidak valid.');
        if (res.status === 429) throw new Error('Batas penggunaan tercapai. Coba lagi sebentar.');
        if (res.status === 404) throw new Error('Proxy tidak ditemukan. Pastikan functions/api/claude.js ter-deploy.');
        throw new Error('Error HTTP ' + res.status + (msg ? ': ' + msg : ''));
    }

    const data = await res.json();
    const text = data?.content?.[0]?.text;
    if (!text) throw new Error('Claude tidak mengembalikan teks.');
    return text.trim();
}

function localAnswer(prompt) {
    const low = prompt.toLowerCase();
    for (const item of BOT_KB) {
        if (item.kw.some(k => low.includes(k))) return item.ans;
    }
    return null;
}

// ================================================================
// TTS
// ================================================================
function cleanForSpeech(text) {
    return text
        // Hapus markdown
        .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
        .replace(/_{1,2}([^_]+)_{1,2}/g, '$1')
        .replace(/#{1,6}\s*/g, '')
        .replace(/`{1,3}[^`]*`{1,3}/g, '')
        // Hapus emoji & simbol unicode
        .replace(/[\u{1F000}-\u{1FFFF}]/gu, '')
        .replace(/[\u{2600}-\u{26FF}]/gu, '')
        .replace(/[\u{2700}-\u{27BF}]/gu, '')
        .replace(/[\u{1F300}-\u{1F9FF}]/gu, '')
        .replace(/[\u{FE00}-\u{FEFF}]/gu, '')
        // Hapus simbol • · → ← ✓ ✗ dll
        .replace(/[•·→←↑↓✓✗✔✘★☆♦♠♣♥]/g, '')
        // Hapus URL
        .replace(/https?:\/\/\S+/g, '')
        // Ganti simbol dengan kata
        .replace(/&/g, ' dan ')
        .replace(/%/g, ' persen ')
        .replace(/\+/g, ' ditambah ')
        // Bersihkan spasi berlebih
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function speak(text) {
    if (!synthesis) return;
    synthesis.cancel();

    const clean = cleanForSpeech(text);
    if (!clean) return;

    // Pecah teks panjang jadi beberapa bagian agar tidak terpotong
    const sentences = clean.match(/[^.!?\n]+[.!?\n]*/g) || [clean];

    let idx = 0;
    function speakNext() {
        if (idx >= sentences.length) return;
        const sentence = sentences[idx++].trim();
        if (!sentence) { speakNext(); return; }

        const utt = new SpeechSynthesisUtterance(sentence);
        utt.lang   = 'id-ID';
        utt.volume = 1;
        utt.rate   = 0.92;   // sedikit lebih lambat = lebih jelas
        utt.pitch  = 1.0;    // pitch normal = tidak terdengar robot

        if (preferredVoice) utt.voice = preferredVoice;
        utt.onend = speakNext;
        utt.onerror = speakNext;
        synthesis.speak(utt);
    }
    speakNext();
}

// ================================================================
// STYLES & HEADER
// ================================================================
function addStyles() {
    if (document.getElementById('rafiq-styles')) return;
    const s = document.createElement('style');
    s.id = 'rafiq-styles';
    s.textContent = `.ai-clear-btn{background:none;border:none;color:rgba(255,255,255,.65);font-size:14px;cursor:pointer;padding:4px 8px;border-radius:6px;transition:.2s}.ai-clear-btn:hover{background:rgba(255,255,255,.15);color:#fff}`;
    document.head.appendChild(s);
}

function patchHeader() {
    const hdr = document.querySelector('.ai-chat-header');
    if (!hdr || hdr.dataset.patched) return;
    hdr.dataset.patched = '1';
    const btns = hdr.querySelector('div:last-child');
    if (btns) {
        const clr = document.createElement('button');
        clr.className = 'ai-clear-btn';
        clr.title = 'Hapus riwayat';
        clr.innerHTML = '<i class="fas fa-trash-alt"></i>';
        clr.onclick = () => confirm('Hapus riwayat percakapan?') && clearChat();
        btns.insertBefore(clr, btns.firstChild);
    }
}

// ── Boot ──
document.addEventListener('DOMContentLoaded', () => setTimeout(initVoiceBot, 500));
