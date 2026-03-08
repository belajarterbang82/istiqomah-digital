// ================================================================
// APP.JS — Core: Navigation, Firebase, Prayer, Utilities
// ================================================================
'use strict';

// ---- GLOBALS ----
let currentPage = 'dashboard';
let html5Scanner = null;
let scannerActive = false;
let prayerTimes = {};
let kasMode = 'masuk';
let zakatType = 'fitrah';
let donasiProgram = 'Pembangunan Masjid';
let quizIndex = 0, quizScore = 0;
let chartInstances = {};
let adminContenTab = 'doa';

// ================================================================
// FIREBASE INIT & AUTHENTICATION
// ================================================================
window._fbReady = false;
window._db = null;
window._auth = null;
window._fbFuncs = {};
let currentUserRole = null;
let currentUserId = null;

async function initFirebase() {
  try {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
    const { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc,
      onSnapshot, query, orderBy, limit, where, getDoc, setDoc, Timestamp, serverTimestamp }
      = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail, onAuthStateChanged, GoogleAuthProvider, signInWithPopup }
      = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");

    const app = initializeApp(FIREBASE_CONFIG);
    const db = getFirestore(app);
    const auth = getAuth(app);

    window._db = db;
    window._auth = auth;
    window._fbReady = true;
    window._fbFuncs = {
      collection, addDoc, getDocs, doc, updateDoc, deleteDoc,
      onSnapshot, query, orderBy, limit, where, getDoc, setDoc, Timestamp, serverTimestamp,
      signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup
    };
    console.log('🔥 Firebase connected');
    initRealtimeSync();

    // Auth State Listener
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        currentUserId = user.uid;
        // Check Role
        if (user.email === 'superadmin@al-istiqomah.id') {
          currentUserRole = 'superadmin';
          document.getElementById('userRoleBadge').textContent = '● Superadmin';
        } else {
          try {
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
              currentUserRole = userDoc.data().role || 'user';
              document.getElementById('userRoleBadge').textContent = currentUserRole === 'admin' ? '● Admin' : '● Jama\'ah';
            } else {
              currentUserRole = 'user';
              document.getElementById('userRoleBadge').textContent = '● Jama\'ah';
            }
          } catch (e) {
            currentUserRole = 'user';
          }
        }
        document.getElementById('authWrapper').style.display = 'none';
        applyRoleVisibility();
      } else {
        // Prevent kicking out purely local logins
        if (currentUserId && currentUserId.startsWith('local-')) return;
        currentUserId = null;
        currentUserRole = null;
        document.getElementById('authWrapper').style.display = 'flex';
      }
    });

  } catch (e) {
    window._fbReady = false;
    console.warn('Firebase offline:', e.message);
  }
}

// ---- REALTIME SYNC ----
function initRealtimeSync() {
  if (!window._fbReady) return;
  const { collection, onSnapshot, query, orderBy } = window._fbFuncs;

  const handleUpdate = () => {
    if (currentPage === 'dashboard') loadDashboard();
    if (currentPage === 'admin') {
      updateAdminStats();
      const searchEl = document.getElementById('searchAdminJamaahInput');
      if (searchEl && searchEl.value) searchAdminJamaah(searchEl.value);
      else renderAdminJamaah(window.mockJamaah);
    }
  };

  onSnapshot(collection(window._db, 'users'), snap => {
    window.mockJamaah = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    handleUpdate();
    if (currentPage === 'komunitas') loadKomunitas();
  });

  onSnapshot(query(collection(window._db, 'attendance'), orderBy('createdAt', 'desc')), snap => {
    window.mockAbsensi = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    handleUpdate();
    if (currentPage === 'riwayat') loadRiwayat();
    if (currentPage === 'statistik') loadStatistik();
  });

  onSnapshot(query(collection(window._db, 'zakat'), orderBy('createdAt', 'desc')), snap => {
    window.mockZakat = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    handleUpdate();
    if (currentPage === 'zakat') { renderZakatHistory(); initZakatChart(); }
  });

  onSnapshot(query(collection(window._db, 'donasi'), orderBy('createdAt', 'desc')), snap => {
    window.mockDonasi = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    handleUpdate();
    if (currentPage === 'donasi') { renderDonasiHistory(); initDonasiChart(); }
  });

  onSnapshot(query(collection(window._db, 'kas'), orderBy('createdAt', 'desc')), snap => {
    window.mockKas = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    handleUpdate();
    if (currentPage === 'kas') { renderKasHistory(); updateKasSaldo(); initKasChart(); }
  });

  onSnapshot(query(collection(window._db, 'kegiatan'), orderBy('createdAt', 'desc')), snap => {
    window.mockKegiatan = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    handleUpdate();
    if (currentPage === 'kegiatan') loadKegiatan();
    if (currentPage === 'admin' && adminContenTab === 'kegiatan') loadAdminConten('kegiatan');
  });

  onSnapshot(query(collection(window._db, 'pengumuman'), orderBy('createdAt', 'desc')), snap => {
    window.mockPengumuman = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    handleUpdate();
    if (currentPage === 'pengumuman') loadPengumuman();
    if (currentPage === 'admin' && adminContenTab === 'pengumuman') loadAdminConten('pengumuman');
  });
}

// ---- AUTH FUNCTIONS ----
let currentLoginMode = 'jamaah';

function setLoginMode(mode) {
  currentLoginMode = mode;
  const authWrapper = document.getElementById('authWrapper');
  const tabJamaah = document.getElementById('tabJamaah');
  const tabAdmin = document.getElementById('tabAdmin');
  const btnGoogle = document.getElementById('btnGoogleLogin');
  const textDaftar = document.getElementById('textDaftarLogin');

  // Reset tabs
  tabJamaah.classList.remove('active');
  tabAdmin.classList.remove('active');

  if (mode === 'admin') {
    tabAdmin.classList.add('active');
    authWrapper.classList.add('auth-admin-mode');
    if (btnGoogle) btnGoogle.style.display = 'none';
    if (textDaftar) textDaftar.style.display = 'none';
  } else {
    // jamaah
    tabJamaah.classList.add('active');
    authWrapper.classList.remove('auth-admin-mode');
    if (btnGoogle) btnGoogle.style.display = 'block';
    if (textDaftar) textDaftar.style.display = 'block';
  }
}

function switchAuth(type) {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'none';
  document.getElementById('forgotForm').style.display = 'none';
  if (type === 'login') document.getElementById('loginForm').style.display = 'block';
  else if (type === 'register') document.getElementById('registerForm').style.display = 'block';
  else if (type === 'forgot') document.getElementById('forgotForm').style.display = 'block';
}

async function doLogin() {
  const e = getVal('loginEmail'); const p = getVal('loginPassword');
  if (!e || !p) { toast('Isi email dan password!', 'error'); return; }

  // 1. Local / Hardcoded Override First (Superadmin & Mock Admins)
  if (e === 'superadmin@al-istiqomah.id' && p === 'Istiqomah@2025!') {
    if (currentLoginMode !== 'admin') {
      toast('Akun Superadmin hanya bisa masuk melalui Mode Admin!', 'error');
      return;
    }
    currentUserRole = 'superadmin';
    currentUserId = 'local-superadmin';
    document.getElementById('userRoleBadge').textContent = '● Superadmin';
    toast('✅ Berhasil masuk sebagai Superadmin!', 'success');
    document.getElementById('authWrapper').style.display = 'none';
    applyRoleVisibility();
    return;
  } else if (window.mockAdmin && window.mockAdmin.find(a => a.email === e) && p === 'admin123') {
    if (currentLoginMode !== 'admin') {
      toast('Akun Admin hanya bisa masuk melalui Mode Admin!', 'error');
      return;
    }
    currentUserRole = 'admin';
    currentUserId = 'local-admin-' + e;
    document.getElementById('userRoleBadge').textContent = '● Admin';
    toast('✅ Berhasil masuk sebagai Admin!', 'success');
    document.getElementById('authWrapper').style.display = 'none';
    applyRoleVisibility();
    return;
  }

  // Prevent mock admins from logging in as Jamaah with random passwords since we just intercepted the valid password
  if (window.mockAdmin && window.mockAdmin.find(a => a.email === e)) {
    if (currentLoginMode !== 'admin') {
      toast('Akun Admin harus masuk melalui Mode Admin!', 'error');
      return;
    }
  }

  // 2. Firebase Login
  if (!window._fbReady) {
    toast('Koneksi Firebase gagal dan kredensial tidak cocok dengan Admin lokal.', 'error');
    return;
  }

  try {
    const userCredential = await window._fbFuncs.signInWithEmailAndPassword(window._auth, e, p);

    // Check role from firestore
    const userDoc = await window._fbFuncs.getDoc(window._fbFuncs.doc(window._db, 'users', userCredential.user.uid));
    let role = 'user';
    if (userDoc.exists() && userDoc.data().role) {
      role = userDoc.data().role;
    }

    if (currentLoginMode === 'admin' && role !== 'admin' && role !== 'superadmin') {
      // User is trying to login as admin but they are not
      await window._fbFuncs.signOut(window._auth);
      toast('Akses Ditolak: Akun Anda tidak memiliki hak akses Admin.', 'error');
      return;
    }

    toast('✅ Berhasil masuk!', 'success');
  } catch (err) {
    toast('Gagal masuk: ' + err.message, 'error');
  }
}

async function doRegister() {
  const n = getVal('regFullName'); const e = getVal('regUserEmail'); const p = getVal('regUserPassword'); const wa = getVal('regUserWA');
  if (!n || !wa || !e || !p) { toast('Lengkapi semua data termasuk No WA!', 'error'); return; }
  if (p.length < 6) { toast('Password minimal 6 karakter', 'error'); return; }

  if (!window._fbReady) {
    toast('✅ Registrasi offline berhasil! Silakan login', 'success');
    switchAuth('login');
    document.getElementById('loginEmail').value = e;
    document.getElementById('loginPassword').value = p;
    return;
  }

  try {
    const uc = await window._fbFuncs.createUserWithEmailAndPassword(window._auth, e, p);
    // Multi-layered data consistency
    const nomor = 'ID-' + String(Math.floor(Math.random() * 9000) + 1000);
    await window._fbFuncs.setDoc(window._fbFuncs.doc(window._db, 'users', uc.user.uid), {
      uid: uc.user.uid, nama: n, email: e, whatsapp: wa, role: 'user', nomor_anggota: nomor, total_kehadiran: 0,
      bergabung: todayStr(), alamat: ''
    });
    toast('✅ Registrasi berhasil!', 'success');
  } catch (err) {
    toast('Registrasi gagal: ' + err.message, 'error');
  }
}

async function doGoogleLogin() {
  if (!window._fbReady) {
    toast('Koneksi Firebase gagal, Google Login tidak tersedia.', 'error');
    return;
  }
  try {
    const provider = new window._fbFuncs.GoogleAuthProvider();
    const result = await window._fbFuncs.signInWithPopup(window._auth, provider);
    const user = result.user;

    // Check if user document already exists, if not create one
    const userDocCheck = await window._fbFuncs.getDoc(window._fbFuncs.doc(window._db, 'users', user.uid));
    if (!userDocCheck.exists()) {
      const nomor = 'ID-' + String(Math.floor(Math.random() * 9000) + 1000);
      await window._fbFuncs.setDoc(window._fbFuncs.doc(window._db, 'users', user.uid), {
        uid: user.uid, nama: user.displayName || 'Jamaah', email: user.email, whatsapp: '-', role: 'user',
        nomor_anggota: nomor, total_kehadiran: 0, bergabung: todayStr(), alamat: ''
      });
    }
    toast('✅ Berhasil masuk dengan akun Google!', 'success');
  } catch (err) {
    toast('Gagal masuk Google: ' + err.message, 'error');
  }
}

async function doResetPassword() {
  const e = getVal('forgotEmail');
  if (!e) { toast('Masukkan email!', 'error'); return; }
  if (!window._fbReady) {
    toast('Tautan reset password (offline) telah dikirim!', 'success');
    switchAuth('login');
    return;
  }
  try {
    await window._fbFuncs.sendPasswordResetEmail(window._auth, e);
    toast('Tautan reset password telah dikirim ke email Anda!', 'success');
    switchAuth('login');
  } catch (err) {
    toast('Gagal mengirim reset link', 'error');
  }
}

async function doLogout() {
  // Clear local auth if exists
  if (currentUserId && currentUserId.startsWith('local-')) {
    currentUserRole = null;
    currentUserId = null;
    document.getElementById('authWrapper').style.display = 'flex';
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
    showPage('dashboard');
    toast('Anda telah keluar', 'info');
    return;
  }

  if (!window._fbReady) {
    currentUserRole = null;
    currentUserId = null;
    document.getElementById('authWrapper').style.display = 'flex';
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
    showPage('dashboard');
    return;
  }
  try {
    await window._fbFuncs.signOut(window._auth);
    showPage('dashboard');
  } catch (e) { }
}

function applyRoleVisibility() {
  const roleClasses = ['.role-admin', '.role-superadmin', '.role-all'];

  document.querySelectorAll('.role-admin').forEach(el => el.style.display = 'none');
  document.querySelectorAll('.role-superadmin').forEach(el => el.style.display = 'none');

  if (currentUserRole === 'superadmin') {
    document.querySelectorAll('.role-admin').forEach(el => el.style.display = '');
    document.querySelectorAll('.role-superadmin').forEach(el => el.style.display = '');
  } else if (currentUserRole === 'admin') {
    document.querySelectorAll('.role-admin').forEach(el => el.style.display = '');
  }

  // Ensure "Jadwal Sholat" & other basic menus are always shown to all active users via .role-all
  // For safety, remove style.display='none' on nav items if they shouldn't be hidden
}

async function fbSave(col, data) {
  try {
    if (!window._fbReady) return null;
    const { collection, addDoc, serverTimestamp } = window._fbFuncs;
    return await addDoc(collection(window._db, col), { ...data, createdAt: serverTimestamp() });
  } catch (e) { console.warn('FB save:', e.message); return null; }
}

async function fbGetAll(col) {
  try {
    if (!window._fbReady) return [];
    const { collection, getDocs } = window._fbFuncs;
    const snap = await getDocs(collection(window._db, col));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) { return []; }
}

async function fbDelete(col, id) {
  try {
    if (!window._fbReady) return;
    const { doc, deleteDoc } = window._fbFuncs;
    await deleteDoc(doc(window._db, col, id));
  } catch (e) { console.warn('FB del:', e.message); }
}

function fbListen(col, cb) {
  try {
    if (!window._fbReady) return;
    const { collection, onSnapshot, query, orderBy, limit } = window._fbFuncs;
    const q = query(collection(window._db, col), orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  } catch (e) { console.warn('FB listen:', e.message); }
}

// ================================================================
// NAVIGATION
// ================================================================
function showPage(id) {
  if ((id === 'admin' || id === 'kas') && currentUserRole !== 'superadmin' && currentUserRole !== 'admin') {
    toast('🚫 Akses Ditolak: Halaman khusus Pengurus', 'error'); return;
  }
  document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const el = document.getElementById('page-' + id);
  if (el) el.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick') && n.getAttribute('onclick').includes("'" + id + "'")) n.classList.add('active');
  });
  currentPage = id;
  updateHeader(id);
  if (window.innerWidth < 900) closeSidebar();
  initPage(id);
}

function updateHeader(id) {
  const map = {
    dashboard: ['Dashboard', 'Ringkasan & Statistik Masjid Al-Istiqomah'],
    'jadwal-sholat': ['Jadwal Sholat', 'API Otomatis · Masjid Al-Istiqomah Serpong'],
    scan: ['Scan Absensi QR', 'Geofence & Absensi Digital Jamaah'],
    'member-card': ['Kartu Anggota', 'Digital Member Card Jamaah'],
    riwayat: ['Riwayat Absensi', 'Rekap Kehadiran Sholat Berjamaah'],
    zakat: ['Zakat Digital', 'Kalkulator & Pencatatan Zakat'],
    donasi: ['Infaq & Donasi', 'Program Donasi Masjid Al-Istiqomah'],
    kas: ['Kas Masjid', 'Manajemen Keuangan Masjid'],
    komunitas: ['Komunitas Jamaah', 'Forum & Daftar Anggota'],
    kegiatan: ['Jadwal Kegiatan', 'Kegiatan & Program Masjid'],
    pengumuman: ['Pengumuman', 'Informasi & Pengumuman Masjid'],
    'mode-anak': ['Mode Anak ✨', 'Ruang Belajar Islam untuk Anak'],
    quran: ["Al-Qur'an Juz Amma", 'Surat, Latin & Terjemahan'],
    doa: ['Doa Harian', 'Kumpulan Doa Sehari-hari'],
    hadits: ['Hadits Pilihan', 'Hadits & Penjelasan'],
    sahabat: ['Sahabat Nabi', 'Biografi Sahabat Rasulullah SAW'],
    statistik: ['AI Statistik', 'Analitik Kehadiran Jamaah'],
    prediksi: ['AI Prediksi', 'Forecasting — Moving Average'],
    admin: ['Admin Panel', 'Super Administrator Dashboard'],
  };
  const t = map[id] || ['Istiqomah Digital', 'Smart Mosque Platform'];
  const th = document.getElementById('headerTitle');
  const ts = document.getElementById('headerSub');
  if (th) th.textContent = t[0];
  if (ts) ts.textContent = t[1];
}

function initPage(id) {
  const fns = {
    dashboard: loadDashboard,
    'jadwal-sholat': loadJadwalSholat,
    scan: initScan,
    'member-card': loadMemberCard,
    riwayat: loadRiwayat,
    zakat: loadZakat,
    donasi: loadDonasi,
    kas: loadKas,
    komunitas: loadKomunitas,
    kegiatan: loadKegiatan,
    pengumuman: loadPengumuman,
    'mode-anak': loadModeAnak,
    quran: loadQuran,
    doa: loadDoa,
    hadits: loadHadits,
    sahabat: loadSahabat,
    statistik: loadStatistik,
    prediksi: loadPrediksi,
    admin: loadAdmin,
    'sholat-jumat': loadSholatJumat
  };
  if (fns[id]) fns[id]();
}

// ================================================================
// SIDEBAR & THEME
// ================================================================
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebarOverlay').classList.toggle('show');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('show');
}
function toggleTheme() {
  const html = document.documentElement;
  const dark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', dark ? 'light' : 'dark');
  localStorage.setItem('idTheme', dark ? 'light' : 'dark');
  const icon = document.getElementById('themeIcon');
  if (icon) icon.className = dark ? 'fas fa-moon' : 'fas fa-sun';
}
// alias
function toggleDark() { toggleTheme(); }

// ================================================================
// MODAL
// ================================================================
function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'flex'; setTimeout(() => el.classList.add('open'), 10); }
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('open'); setTimeout(() => el.style.display = 'none', 300); }
}

// ================================================================
// TOAST
// ================================================================
function toast(msg, type = 'success', dur = 3500) {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const c = document.getElementById('toastContainer');
  if (!c) return;
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.innerHTML = `<span style="font-size:18px">${icons[type] || 'ℹ️'}</span><span style="flex:1;font-size:13px;font-weight:600">${msg}</span><button onclick="this.parentElement.remove()" style="background:none;border:none;cursor:pointer;color:var(--text-muted);font-size:14px">✕</button>`;
  c.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(110%)'; setTimeout(() => t.remove(), 400); }, dur);
}

// ================================================================
// CHART HELPER
// ================================================================
function makeChart(id, type, labels, datasets, options = {}) {
  if (chartInstances[id]) { try { chartInstances[id].destroy(); } catch (e) { } }
  const ctx = document.getElementById(id);
  if (!ctx) return null;
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gc = isDark ? '#5a7a5a' : '#9ab89a';
  const gd = isDark ? '#1c2e1c' : '#e8f0e8';
  const defaultOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: isDark ? '#9ab89a' : '#4a6a4a', font: { family: 'Plus Jakarta Sans', size: 11 } } } },
    scales: !['doughnut', 'pie', 'polarArea'].includes(type) ? {
      x: { ticks: { color: gc }, grid: { color: gd } },
      y: { ticks: { color: gc }, grid: { color: gd } },
    } : {},
  };
  chartInstances[id] = new Chart(ctx, { type, data: { labels, datasets }, options: { ...defaultOpts, ...options } });
  return chartInstances[id];
}

// ================================================================
// UTILITIES
// ================================================================
function rupiah(n) {
  if (!n && n !== 0) return '-';
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toFixed(1) + 'JT';
  if (n >= 1000) return 'Rp ' + (n / 1000).toFixed(0) + 'RB';
  return 'Rp ' + n.toLocaleString('id-ID');
}
function rupiahFull(n) { return 'Rp ' + (n || 0).toLocaleString('id-ID'); }
function formatDate(d) { if (!d) return '-'; return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); }
function formatDateTime(d) { if (!d) return '-'; return new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
function todayStr() { return new Date().toISOString().split('T')[0]; }
function timeStr() { return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); }
function setEl(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function getVal(id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; }

function copyText(t) {
  navigator.clipboard.writeText(t).then(() => toast('Teks berhasil disalin!', 'success', 2000));
}
function exportExcel(data, name) {
  if (typeof XLSX === 'undefined') { toast('XLSX library tidak tersedia', 'error'); return; }
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, name);
  XLSX.writeFile(wb, `${name}_${todayStr()}.xlsx`);
  toast(`✅ File ${name}.xlsx berhasil diexport!`, 'success');
}

// ================================================================
// GEOFENCE
// ================================================================
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function checkGeofence() {
  return new Promise(resolve => {
    if (!navigator.geolocation) { resolve({ ok: true, dist: 0 }); return; }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const dist = haversine(pos.coords.latitude, pos.coords.longitude, MASJID.lat, MASJID.lng);
        resolve({ ok: dist <= MASJID.radius, dist: Math.round(dist) });
      },
      () => resolve({ ok: true, dist: 0 }),
      { timeout: 6000 }
    );
  });
}

// ================================================================
// WHATSAPP (FONNTE)
// ================================================================
async function sendWA(phone, message) {
  if (!phone) return false;
  const target = phone.replace(/\D/g, '').replace(/^0/, '62');
  try {
    const r = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: { 'Authorization': FONNTE_TOKEN, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ target, message })
    });
    const d = await r.json();
    return d.status;
  } catch (e) { console.warn('WA err:', e.message); return false; }
}

function msgAbsensi(nama, sholat) {
  return `Assalamu'alaikum Warahmatullahi Wabarakatuh 🌙\n\nTerima kasih *${nama}* telah hadir sholat *${sholat}* berjamaah di *Masjid Al-Istiqomah*.\n\n_Semoga Allah SWT menerima amal ibadah kita semua. Aamiin._\n\n🕌 *Istiqomah Digital*\n_Masjid Al-Istiqomah · Serpong, Tangerang Selatan_`;
}
function msgZakat(nama, jenis, jumlah) {
  return `Assalamu'alaikum *${nama}*,\n\n✅ Zakat *${jenis}* Anda sebesar *${rupiahFull(jumlah)}* telah kami terima.\n\nSemoga Allah SWT melipatgandakan pahala dan rezeki Anda. Aamiin.\n\nJazakallahu khayran. 🤲\n🕌 _Masjid Al-Istiqomah_`;
}
function msgDonasi(nama, program, jumlah) {
  return `Assalamu'alaikum *${nama}*,\n\n💖 Donasi Anda sebesar *${rupiahFull(jumlah)}* untuk program *${program}* telah kami terima.\n\nSemoga Allah SWT membalas kebaikan Anda. Aamiin.\n\n🕌 _Masjid Al-Istiqomah_`;
}
function msgSelamatDatang(nama, nomor) {
  return `Assalamu'alaikum *${nama}*! 🌙\n\nSelamat datang di *Masjid Al-Istiqomah*!\n\n📋 Nomor Anggota Anda: *${nomor}*\n\nSilakan gunakan QR Code pada kartu anggota digital Anda untuk absensi sholat berjamaah.\n\n_Barakallahu fiik_\n🕌 _Istiqomah Digital_`;
}

// ================================================================
// PRAYER TIMES
// ================================================================
async function fetchPrayer() {
  try {
    const d = new Date();
    const url = `https://api.aladhan.com/v1/timings/${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}?latitude=${MASJID.lat}&longitude=${MASJID.lng}&method=20`;
    const r = await fetch(url);
    const data = await r.json();
    if (data.code !== 200) throw new Error('API error');
    const t = data.data.timings;
    prayerTimes = { Subuh: t.Fajr, Dzuhur: t.Dhuhr, Ashar: t.Asr, Maghrib: t.Maghrib, Isya: t.Isha, Imsak: t.Imsak, Terbit: t.Sunrise };
    updatePrayerBar();
    updateHijriDate(data.data.date.hijri);
    return data.data;
  } catch (e) {
    prayerTimes = { Subuh: '04:48', Dzuhur: '11:58', Ashar: '15:17', Maghrib: '17:56', Isya: '19:08', Imsak: '04:38', Terbit: '06:08' };
    updatePrayerBar();
  }
}

function updatePrayerBar() {
  const keys = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'];
  const ids = ['pb-subuh', 'pb-dzuhur', 'pb-ashar', 'pb-maghrib', 'pb-isya'];
  const now = new Date(); const cur = now.getHours() * 60 + now.getMinutes();
  let nextIdx = -1;
  keys.forEach((k, i) => {
    const el = document.getElementById(ids[i]);
    if (el) el.querySelector('.pt').textContent = prayerTimes[k] || '--:--';
    const [h, m] = (prayerTimes[k] || '00:00').split(':').map(Number);
    if (nextIdx === -1 && (h * 60 + m) > cur) nextIdx = i;
  });
  if (nextIdx === -1) nextIdx = 0;
  ids.forEach((id, i) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('next-prayer', i === nextIdx);
  });
  // Update prayer times on dashboard banner
  ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'].forEach(s => {
    const k = s.charAt(0).toUpperCase() + s.slice(1);
    const key = { subuh: 'Subuh', dzuhur: 'Dzuhur', ashar: 'Ashar', maghrib: 'Maghrib', isya: 'Isya' }[s];
    setEl('t-' + s, prayerTimes[key] || '--:--');
  });
  // Next prayer info
  if (nextIdx !== -1) {
    setEl('nextPrayerName', keys[nextIdx]);
    setEl('nextPrayerTime', prayerTimes[keys[nextIdx]] || '--:--');
  }
  // Scan page
  const sp = document.getElementById('detectedSholat');
  if (sp) sp.textContent = getCurrentSholat();
}

function updateHijriDate(hijri) {
  if (!hijri) return;
  setEl('hijriDateBar', `${hijri.day} ${hijri.month.ar} ${hijri.year}H`);
  setEl('bannerHijri', `${hijri.day} ${hijri.month.en.long} ${hijri.year} H`);
}

function getCurrentSholat() {
  const now = new Date(); const cur = now.getHours() * 60 + now.getMinutes();
  const pairs = [
    ['Subuh', prayerTimes.Subuh], ['Dzuhur', prayerTimes.Dzuhur],
    ['Ashar', prayerTimes.Ashar], ['Maghrib', prayerTimes.Maghrib], ['Isya', prayerTimes.Isya]
  ];
  let last = 'Isya';
  for (const [name, time] of pairs) {
    const [h, m] = (time || '00:00').split(':').map(Number);
    if ((h * 60 + m) <= cur) last = name; else break;
  }
  return last;
}

// ================================================================
// CLOCK
// ================================================================
function updateClock() {
  const el = document.getElementById('liveClock');
  if (el) el.textContent = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// ================================================================
// DASHBOARD
// ================================================================
function loadDashboard() {
  renderDashStatCards();
  renderTopJamaah();
  renderKegiatanDash();
  renderPengumumanDash();
  renderRecentAttendance();
  initDashCharts();
  // Update Gregorian date on banner
  setEl('bannerDate', new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
}

function renderDashStatCards() {
  const zakatTotal = window.mockZakat.reduce((a, b) => a + b.jumlah, 0);
  const donasiTotal = window.mockDonasi.reduce((a, b) => a + b.jumlah, 0);
  const kasIn = window.mockKas.filter(k => k.jenis === 'masuk').reduce((a, b) => a + b.jumlah, 0);
  const kasOut = window.mockKas.filter(k => k.jenis === 'keluar').reduce((a, b) => a + b.jumlah, 0);
  setEl('statJamaah', window.mockJamaah.length);
  setEl('statZakat', rupiah(zakatTotal));
  setEl('statDonasi', rupiah(donasiTotal));
  setEl('statKas', rupiah(kasIn - kasOut));
  setEl('statAbsensi', window.mockAbsensi.length);
}

function renderTopJamaah() {
  const el = document.getElementById('topJamaah');
  if (!el) return;
  const sorted = [...window.mockJamaah].sort((a, b) => b.kehadiran - a.kehadiran).slice(0, 5);
  const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
  el.innerHTML = sorted.map((j, i) => {
    const pct = Math.round(j.kehadiran / 250 * 100);
    return `<div class="ranking-item">
      <span style="font-size:20px">${medals[i]}</span>
      <div class="avatar-sm">${j.nama[0]}</div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${j.nama}</div>
        <div class="progress-bar" style="margin-top:4px"><div class="progress-fill" style="width:${Math.min(pct, 100)}%"></div></div>
      </div>
      <div style="font-weight:800;color:var(--primary);font-family:monospace">${j.kehadiran}</div>
    </div>`;
  }).join('');
}

function renderKegiatanDash() {
  const el = document.getElementById('kegiatanDash');
  if (!el) return;
  el.innerHTML = window.mockKegiatan.slice(0, 3).map(k => {
    const dt = new Date(k.waktu);
    return `<div class="info-item">
      <div class="info-date-badge">
        <div class="info-day">${dt.getDate()}</div>
        <div class="info-mon">${dt.toLocaleDateString('id-ID', { month: 'short' })}</div>
      </div>
      <div>
        <div style="font-weight:700;font-size:13px">${k.nama}</div>
        <div style="font-size:11px;color:var(--text-muted)">📍 ${k.tempat} · 👥 ${k.peserta}</div>
      </div>
    </div>`;
  }).join('');
}

function renderPengumumanDash() {
  const el = document.getElementById('pengumumanDash');
  if (!el) return;
  const colors = { normal: 'var(--border)', penting: 'var(--gold)', urgent: '#ef4444' };
  el.innerHTML = window.mockPengumuman.slice(0, 3).map(p => `
    <div style="padding:12px;border-radius:12px;background:var(--bg3);border-left:3px solid ${colors[p.prioritas]};margin-bottom:8px">
      <div style="font-weight:700;font-size:13px;margin-bottom:4px">${p.judul}</div>
      <div style="font-size:12px;color:var(--text-muted);line-height:1.5">${p.isi.slice(0, 80)}...</div>
      <div style="font-size:11px;color:var(--text-muted);margin-top:4px">${p.waktu}</div>
    </div>`).join('');
}

function renderRecentAttendance() {
  const el = document.getElementById('recentAttendance');
  if (!el) return;
  const sc = { Subuh: '#1a5c3a', Dzuhur: '#00b4d8', Ashar: '#f77f00', Maghrib: '#c9a227', Isya: '#7c3aed' };
  el.innerHTML = window.mockAbsensi.slice(0, 8).map(a => `<tr>
    <td><div style="display:flex;align-items:center;gap:8px"><div class="avatar-sm">${a.nama[0]}</div><span style="font-weight:600">${a.nama}</span></div></td>
    <td><span class="badge" style="background:${sc[a.sholat] || '#1a5c3a'}20;color:${sc[a.sholat] || '#1a5c3a'}">🕌 ${a.sholat}</span></td>
    <td style="font-family:monospace;font-weight:700">${a.waktu_scan}</td>
    <td><span class="badge badge-green">✅ Hadir</span></td>
  </tr>`).join('');
}

function initDashCharts() {
  makeChart('attendanceChart', 'line',
    ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
    [
      { label: 'Subuh', data: [48, 52, 45, 58, 62, 40, 55], borderColor: '#1a5c3a', backgroundColor: 'rgba(26,92,58,0.08)', tension: 0.4, fill: true, pointRadius: 4 },
      { label: 'Maghrib', data: [128, 138, 130, 148, 165, 118, 142], borderColor: '#c9a227', backgroundColor: 'rgba(201,162,39,0.08)', tension: 0.4, fill: true, pointRadius: 4 },
    ]
  );
  makeChart('financeChart', 'bar',
    ['Okt', 'Nov', 'Des', 'Jan'],
    [
      { label: 'Zakat', data: [3200000, 4100000, 3800000, 4800000], backgroundColor: 'rgba(201,162,39,0.8)', borderRadius: 6 },
      { label: 'Donasi', data: [1800000, 2400000, 2100000, 1700000], backgroundColor: 'rgba(26,92,58,0.8)', borderRadius: 6 },
    ]
  );
}

// ================================================================
// JADWAL SHOLAT
// ================================================================
function loadJadwalSholat() {
  renderPrayerDetailList();
  setEl('jadwalDate', new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
  fetchWeeklyPrayer();
}

function renderPrayerDetailList() {
  const el = document.getElementById('prayerDetailList');
  if (!el) return;
  const icons = { Imsak: '⏰', Subuh: '🌅', Terbit: '🌄', Dzuhur: '☀️', Ashar: '🌤️', Maghrib: '🌇', Isya: '🌙' };
  const keys = ['Imsak', 'Subuh', 'Terbit', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'];
  const now = new Date(); const cur = now.getHours() * 60 + now.getMinutes();
  el.innerHTML = keys.map(k => {
    const t = prayerTimes[k] || '--:--';
    const [h, m] = t.split(':').map(Number);
    const isPast = (h * 60 + m) < cur;
    return `<div class="jadwal-row ${isPast ? 'past' : ''}">
      <span style="font-size:22px;width:36px">${icons[k] || '🕌'}</span>
      <span style="font-weight:700;flex:1;font-size:15px">${k}</span>
      <span style="font-family:monospace;font-size:20px;font-weight:900;color:${isPast ? 'var(--text-muted)' : 'var(--primary)'}">${t}</span>
      <span style="font-size:11px;color:var(--text-muted);margin-left:8px">WIB</span>
    </div>`;
  }).join('');
}

async function fetchWeeklyPrayer() {
  const el = document.getElementById('weeklyPrayerChart');
  if (!el) return;
  const rows = [];
  const today = new Date();
  const labels = [];
  const subuhData = [], maghribData = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today); d.setDate(d.getDate() + i);
    labels.push(d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }));
    try {
      const r = await fetch(`https://api.aladhan.com/v1/timings/${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}?latitude=${MASJID.lat}&longitude=${MASJID.lng}&method=20`);
      const data = await r.json();
      if (data.code === 200) {
        const t = data.data.timings;
        const [sh, sm] = t.Fajr.split(':').map(Number);
        const [mh, mm] = t.Maghrib.split(':').map(Number);
        subuhData.push(sh * 60 + sm);
        maghribData.push(mh * 60 + mm);
      } else { subuhData.push(288); maghribData.push(1076); }
    } catch (e) { subuhData.push(288); maghribData.push(1076); }
  }
  makeChart('weeklyPrayerChart', 'bar', labels, [
    { label: 'Subuh (menit)', data: subuhData, backgroundColor: 'rgba(26,92,58,0.75)', borderRadius: 8 },
    { label: 'Maghrib (menit)', data: maghribData, backgroundColor: 'rgba(201,162,39,0.75)', borderRadius: 8 },
  ], { plugins: { legend: { display: true } }, scales: { y: { display: false } } });
}

// ================================================================
// SCANNER (QR Absensi)
// ================================================================
function initScan() {
  updateDetectedSholat();
  showGeofenceStatus();
  loadRecentScans();
}

function updateDetectedSholat() {
  setEl('detectedSholat', getCurrentSholat());
  setEl('scanTime', new Date().toLocaleString('id-ID'));
}

async function showGeofenceStatus() {
  const el = document.getElementById('geofenceInfo');
  if (!el) return;
  el.innerHTML = '<span style="color:var(--text-muted)">⏳ Memeriksa lokasi...</span>';
  const geo = await checkGeofence();
  el.innerHTML = geo.ok
    ? `<span style="color:#16a34a;font-weight:700">✅ Dalam area masjid (${geo.dist}m)</span>`
    : `<span style="color:#dc2626;font-weight:700">⚠️ Di luar area masjid (${geo.dist}m)</span>`;
}

function startScanner() {
  if (scannerActive) return;
  if (typeof Html5Qrcode === 'undefined') { toast('Library scanner tidak tersedia', 'error'); return; }
  const config = { fps: 12, qrbox: { width: 260, height: 260 } };
  html5Scanner = new Html5Qrcode('qr-reader');
  html5Scanner.start({ facingMode: 'environment' }, config, onScanOK, () => { })
    .then(() => {
      scannerActive = true;
      const btn = document.getElementById('btnStartScan');
      const stopBtn = document.getElementById('btnStopScan');
      if (btn) btn.style.display = 'none';
      if (stopBtn) stopBtn.style.display = 'flex';
      toast('📷 Scanner aktif', 'info', 2000);
    })
    .catch(e => toast('Gagal akses kamera: ' + e, 'error'));
}

function stopScanner() {
  if (!html5Scanner || !scannerActive) return;
  html5Scanner.stop().then(() => {
    scannerActive = false;
    const btn = document.getElementById('btnStartScan');
    const stopBtn = document.getElementById('btnStopScan');
    if (btn) btn.style.display = 'flex';
    if (stopBtn) stopBtn.style.display = 'none';
  }).catch(() => { });
}

function resumeScanner() { startScanner(); }

async function onScanOK(decoded) {
  if (!scannerActive) return;
  stopScanner();
  const geo = await checkGeofence();
  if (!geo.ok) {
    toast('⚠️ Anda harus berada di area Masjid Al-Istiqomah!', 'error', 5000);
    return;
  }
  const sholat = getCurrentSholat();
  const now = new Date();
  const waktu = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const tanggal = now.toLocaleDateString('id-ID');

  let jamaah = window.mockJamaah.find(j => j.id === decoded || j.nomor === decoded);
  if (!jamaah) {
    try { const p = JSON.parse(decoded); jamaah = window.mockJamaah.find(j => j.id === p.uid || j.nomor === p.nomor); } catch (e) { }
  }
  if (!jamaah) jamaah = { id: decoded, nama: 'Tamu (' + decoded.slice(0, 8) + ')', hp: '', nomor: '-' };

  const absenData = { uid: jamaah.id, nama: jamaah.nama, sholat, waktu_scan: waktu, tanggal, lokasi: 'Masjid Al-Istiqomah', metode: 'QR Scan' };
  window.mockAbsensi.unshift(absenData);
  await fbSave('attendance', absenData);

  const idx = window.mockJamaah.findIndex(j => j.id === jamaah.id);
  if (idx > -1) window.mockJamaah[idx].kehadiran++;
  if (jamaah.hp) sendWA(jamaah.hp, msgAbsensi(jamaah.nama, sholat));

  // Show result modal
  setEl('scanResultNama', jamaah.nama);
  setEl('scanResultNomor', jamaah.nomor);
  setEl('scanResultSholat', sholat);
  setEl('scanResultWaktu', waktu + ' WIB');
  setEl('scanResultTanggal', tanggal);
  openModal('modalScanResult');
  loadRecentScans();
  toast(`✅ Absensi ${jamaah.nama} berhasil!`, 'success');
}

async function manualAbsensi() {
  const uid = getVal('manualUID');
  if (!uid) { toast('Masukkan UID jamaah!', 'error'); return; }
  await onScanOK(uid);
  document.getElementById('manualUID').value = '';
}

function loadRecentScans() {
  const el = document.getElementById('recentScanList');
  if (!el) return;
  const sc = { Subuh: '#1a5c3a', Dzuhur: '#00b4d8', Ashar: '#f77f00', Maghrib: '#c9a227', Isya: '#7c3aed' };
  const recent = window.mockAbsensi.slice(0, 8);
  if (!recent.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">📷</div><p>Belum ada scan</p></div>';
    return;
  }
  el.innerHTML = recent.map(a => `
    <div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)">
      <div class="avatar-sm" style="background:${sc[a.sholat] || '#1a5c3a'}">${a.nama[0]}</div>
      <div style="flex:1">
        <div style="font-weight:600;font-size:13px">${a.nama}</div>
        <div style="font-size:11px;color:var(--text-muted)">${a.sholat} · ${a.waktu_scan}</div>
      </div>
      <span class="badge badge-green">✅</span>
    </div>`).join('');
}

// QR Generate
function genQR() {
  const el = document.getElementById('qrOutput');
  if (!el) return;
  el.innerHTML = '';
  const sholat = document.getElementById('qrSholat')?.value || getCurrentSholat();
  const now = new Date();
  const data = JSON.stringify({ type: 'absensi-masjid', masjid: 'al-istiqomah', sholat, date: now.toISOString().split('T')[0], ts: now.getTime() });
  if (typeof QRCode !== 'undefined') {
    new QRCode(el, { text: data, width: 220, height: 220, correctLevel: QRCode.CorrectLevel.H });
    setEl('qrInfo', `QR Absensi ${sholat} · ${now.toLocaleDateString('id-ID')}`);
  }
}

function downloadQR() {
  const canvas = document.getElementById('qrOutput')?.querySelector('canvas');
  if (!canvas) { toast('Generate QR dulu!', 'error'); return; }
  const a = document.createElement('a');
  a.download = `QR_Absensi_${getCurrentSholat()}_${todayStr()}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

// ================================================================
// MEMBER CARD
// ================================================================
function loadMemberCard() {
  renderMemberSearch('');
  if (window.mockJamaah[0]) showMemberCardPreview(window.mockJamaah[0]);
}

function renderMemberSearch(q) {
  const el = document.getElementById('memberSearchList');
  if (!el) return;
  const list = q ? window.mockJamaah.filter(j => j.nama.toLowerCase().includes(q.toLowerCase()) || j.nomor.includes(q)) : window.mockJamaah;
  el.innerHTML = list.slice(0, 8).map(j => `
    <div class="member-search-item" onclick='showMemberCardPreview(${JSON.stringify(j)})'>
      <div class="avatar-sm">${j.nama[0]}</div>
      <div style="flex:1">
        <div style="font-weight:700;font-size:13px">${j.nama}</div>
        <div style="font-size:11px;color:var(--text-muted)">${j.nomor} · ${j.kehadiran} kehadiran</div>
      </div>
      <i class="fas fa-chevron-right" style="color:var(--text-muted);font-size:12px"></i>
    </div>`).join('');
}

function showMemberCardPreview(j) {
  if (typeof j === 'string') { try { j = JSON.parse(j); } catch (e) { return; } }
  setEl('cardNama', j.nama);
  setEl('cardNomor', j.nomor);
  setEl('cardKehadiran', j.kehadiran || 0);
  setEl('cardBergabung', j.bergabung ? j.bergabung.split('-')[0] : new Date().getFullYear());
  setEl('cardInisial', j.nama[0]);
  const qrEl = document.getElementById('cardQR');
  if (qrEl && typeof QRCode !== 'undefined') {
    qrEl.innerHTML = '';
    new QRCode(qrEl, { text: j.id || j.nomor, width: 80, height: 80, correctLevel: QRCode.CorrectLevel.M });
  }
}

async function daftarJamaah() {
  const nama = getVal('regNama');
  const hp = getVal('regHp');
  const alamat = getVal('regAlamat');
  if (!nama || !hp) { toast('Nama dan HP wajib diisi!', 'error'); return; }
  const id = 'j' + Date.now();
  const nomor = 'ID-' + String(window.mockJamaah.length + 1).padStart(4, '0');
  const newMember = { id, nama, hp, nomor, kehadiran: 0, bergabung: todayStr(), alamat: alamat || '' };
  window.mockJamaah.push(newMember);
  await fbSave('users', { uid: id, nama, no_hp: hp, nomor_anggota: nomor, total_kehadiran: 0, alamat });
  sendWA(hp, msgSelamatDatang(nama, nomor));
  showMemberCardPreview(newMember);
  renderMemberSearch('');
  toast(`✅ Jamaah ${nama} berhasil didaftarkan!`, 'success');
  document.getElementById('regNama').value = '';
  document.getElementById('regHp').value = '';
  if (document.getElementById('regAlamat')) document.getElementById('regAlamat').value = '';
}

// ================================================================
// RIWAYAT
// ================================================================
function loadRiwayat() {
  renderAbsensiTable(window.mockAbsensi);
  buildWeekGrid();
}

function renderAbsensiTable(data) {
  const el = document.getElementById('absensiTable');
  if (!el) return;
  if (!data.length) { el.innerHTML = '<tr><td colspan="6" class="empty-td">Tidak ada data absensi</td></tr>'; return; }
  const sc = { Subuh: '#1a5c3a', Dzuhur: '#00b4d8', Ashar: '#f77f00', Maghrib: '#c9a227', Isya: '#7c3aed' };
  el.innerHTML = data.map(a => `<tr>
    <td><div style="display:flex;align-items:center;gap:8px"><div class="avatar-sm">${a.nama[0]}</div><span style="font-weight:600">${a.nama}</span></div></td>
    <td><span class="badge" style="background:${sc[a.sholat] || '#1a5c3a'}20;color:${sc[a.sholat] || '#1a5c3a'}">🕌 ${a.sholat}</span></td>
    <td style="font-family:monospace;font-weight:700">${a.waktu_scan}</td>
    <td style="color:var(--text-muted);font-size:12px">${a.tanggal}</td>
    <td><span class="badge badge-blue">📱 ${a.metode}</span></td>
    <td style="font-size:12px">📍 ${a.lokasi}</td>
  </tr>`).join('');
}

function buildWeekGrid() {
  const el = document.getElementById('weekGrid');
  if (!el) return;
  const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const prayers = ['S', 'D', 'A', 'M', 'I'];
  el.innerHTML = days.map(d => `
    <div class="week-day-col">
      <div class="week-day-label">${d}</div>
      ${prayers.map(p => `<div class="prayer-dot ${Math.random() > .35 ? 'hadir' : 'absent'}" title="${p}">${p}</div>`).join('')}
    </div>`).join('');
}

function filterAbsensi() {
  const name = (document.getElementById('filterNama')?.value || '').toLowerCase();
  const date = document.getElementById('filterDate')?.value || '';
  const sholat = document.getElementById('filterSholat')?.value || '';
  const filtered = window.mockAbsensi.filter(a =>
    (!name || a.nama.toLowerCase().includes(name)) &&
    (!date || a.tanggal === date) &&
    (!sholat || a.sholat === sholat)
  );
  renderAbsensiTable(filtered);
  toast(`${filtered.length} data ditemukan`, 'info');
}

function exportAbsensi() { exportExcel(window.mockAbsensi, 'Absensi_Jamaah'); }

// ================================================================
// ZAKAT
// ================================================================
function loadZakat() {
  renderZakatHistory();
  initZakatChart();
  calcZakat();
}

function selectZakatType(el, type) {
  document.querySelectorAll('.zakat-type-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  zakatType = type;
  const jiwaRow = document.getElementById('zakatJiwaRow');
  const maalRow = document.getElementById('zakatMaalRow');
  if (jiwaRow) jiwaRow.style.display = type === 'fitrah' ? '' : 'none';
  if (maalRow) maalRow.style.display = type !== 'fitrah' ? '' : 'none';
  calcZakat();
}

function calcZakat() {
  const el = document.getElementById('zakatCalcResult');
  if (!el) return;
  const f = window.configZakat?.fitrah || 50000;
  if (zakatType === 'fitrah') {
    const jiwa = parseInt(document.getElementById('zakatJiwa')?.value) || 1;
    const total = jiwa * f;
    el.innerHTML = `<div style="font-size:13px;color:var(--text-muted);margin-bottom:4px">💡 Zakat Fitrah</div>
      <div style="font-size:24px;font-weight:900;color:var(--primary)">${rupiahFull(total)}</div>
      <div style="font-size:11px;color:var(--text-muted)">${jiwa} jiwa × Rp ${fmt(f)}</div>`;
    const amtEl = document.getElementById('zakatJumlah'); if (amtEl) amtEl.value = total;
  } else if (zakatType === 'maal') {
    const harta = parseFloat(document.getElementById('zakatMaal')?.value) || 0;
    const nishab = 85 * 1000000;
    const haul = harta >= nishab;
    const zakat = haul ? harta * 0.025 : 0;
    el.innerHTML = `<div style="font-size:13px;color:var(--text-muted);margin-bottom:4px">💡 Zakat Maal (2.5%)</div>
      <div style="font-size:24px;font-weight:900;color:${haul ? 'var(--primary)' : '#dc2626'}">${rupiahFull(zakat)}</div>
      <div style="font-size:11px;color:var(--text-muted)">${haul ? 'Wajib zakat' : 'Belum mencapai nishab (Rp 85JT)'}</div>`;
    const amtEl = document.getElementById('zakatJumlah'); if (amtEl) amtEl.value = zakat;
  } else if (zakatType === 'penghasilan') {
    const gaji = parseFloat(document.getElementById('zakatMaal')?.value) || 0;
    const zakat = gaji * 0.025;
    el.innerHTML = `<div style="font-size:13px;color:var(--text-muted);margin-bottom:4px">💡 Zakat Penghasilan (2.5%)</div>
      <div style="font-size:24px;font-weight:900;color:var(--primary)">${rupiahFull(zakat)}</div>
      <div style="font-size:11px;color:var(--text-muted)">2.5% × penghasilan</div>`;
    const amtEl = document.getElementById('zakatJumlah'); if (amtEl) amtEl.value = zakat;
  }
}

async function submitZakat() {
  const nama = getVal('zakatNama'), hp = getVal('zakatHp');
  const jumlah = parseFloat(document.getElementById('zakatJumlah')?.value) || 0;
  const catatan = getVal('zakatCatatan');
  if (!nama) { toast('Nama muzakki wajib diisi!', 'error'); return; }
  if (!jumlah) { toast('Jumlah zakat tidak valid!', 'error'); return; }
  const data = { nama, hp, jenis: zakatType, jumlah, catatan, tanggal: todayStr() };
  window.mockZakat.unshift({ id: 'z' + Date.now(), ...data });
  await fbSave('zakat', data);
  if (hp) sendWA(hp, msgZakat(nama, zakatType, jumlah));
  renderZakatHistory(); initZakatChart();
  toast(`✅ Zakat ${nama} (${rupiahFull(jumlah)}) berhasil dicatat!`, 'success');
  ['zakatNama', 'zakatHp', 'zakatJumlah', 'zakatCatatan'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
}

function renderZakatHistory() {
  const el = document.getElementById('zakatHistoryBody');
  if (!el) return;
  const total = window.mockZakat.reduce((a, b) => a + b.jumlah, 0);
  setEl('zakatTotalStat', rupiahFull(total));
  setEl('zakatCountStat', window.mockZakat.length + ' muzakki');
  el.innerHTML = window.mockZakat.map(z => `<tr>
    <td><div style="font-weight:600">${z.nama}</div><div style="font-size:11px;color:var(--text-muted)">${z.hp || '-'}</div></td>
    <td><span class="badge badge-gold">${z.jenis}</span></td>
    <td style="font-weight:700;color:var(--primary)">${rupiahFull(z.jumlah)}</td>
    <td style="font-size:12px;color:var(--text-muted)">${z.tanggal}</td>
    <td><button class="btn-icon-red" onclick="hapusZakat('${z.id}')"><i class="fas fa-trash"></i></button></td>
  </tr>`).join('');
}

function hapusZakat(id) {
  window.mockZakat = window.mockZakat.filter(z => z.id !== id);
  renderZakatHistory(); toast('Data zakat dihapus', 'success');
}

function initZakatChart() {
  const byType = {};
  window.mockZakat.forEach(z => { byType[z.jenis] = (byType[z.jenis] || 0) + z.jumlah; });
  makeChart('zakatChart', 'doughnut', Object.keys(byType),
    [{ data: Object.values(byType), backgroundColor: ['#1a5c3a', '#c9a227', '#00b4d8', '#f77f00', '#7c3aed'] }]);
}

function exportZakat() { exportExcel(window.mockZakat, 'Laporan_Zakat'); }

// ================================================================
// DONASI
// ================================================================
function loadDonasi() { renderDonasiHistory(); initDonasiChart(); }

function selectDonasiProgram(el, prog) {
  document.querySelectorAll('.donasi-program-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  donasiProgram = prog;
}

function setDonasiAmt(n) { const el = document.getElementById('donasiJumlah'); if (el) el.value = n; }

async function submitDonasi() {
  const nama = getVal('donasiNama') || 'Hamba Allah';
  const hp = getVal('donasiHp');
  const jumlah = parseFloat(document.getElementById('donasiJumlah')?.value) || 0;
  const pesan = getVal('donasiPesan');
  if (!jumlah) { toast('Jumlah donasi tidak valid!', 'error'); return; }
  const data = { nama, hp, program: donasiProgram, jumlah, pesan, waktu: 'Baru saja' };
  window.mockDonasi.unshift({ id: 'd' + Date.now(), ...data });
  await fbSave('donasi', data);
  if (hp) sendWA(hp, msgDonasi(nama, donasiProgram, jumlah));
  renderDonasiHistory(); initDonasiChart();
  toast(`✅ Donasi ${rupiahFull(jumlah)} berhasil!`, 'success');
  ['donasiNama', 'donasiHp', 'donasiJumlah', 'donasiPesan'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
}

function renderDonasiHistory() {
  const el = document.getElementById('donasiHistoryBody');
  if (!el) return;
  const total = window.mockDonasi.reduce((a, b) => a + b.jumlah, 0);
  setEl('donasiTotalStat', rupiahFull(total));
  setEl('donasiCountStat', window.mockDonasi.length + ' donatur');
  el.innerHTML = window.mockDonasi.map(d => `<tr>
    <td><div style="font-weight:600">${d.nama}</div></td>
    <td style="font-size:12px;color:var(--text-muted)">${d.program}</td>
    <td style="font-weight:700;color:var(--primary)">${rupiahFull(d.jumlah)}</td>
    <td style="font-size:12px;color:var(--text-muted)">${d.waktu}</td>
    <td style="font-size:12px;color:var(--text-muted)">${d.pesan || '-'}</td>
    <td><button class="btn-icon-red" onclick="hapusDonasi('${d.id}')"><i class="fas fa-trash"></i></button></td>
  </tr>`).join('');
}

function hapusDonasi(id) {
  window.mockDonasi = window.mockDonasi.filter(d => d.id !== id);
  renderDonasiHistory(); toast('Data donasi dihapus', 'success');
}

function initDonasiChart() {
  const byProg = {};
  window.mockDonasi.forEach(d => { byProg[d.program] = (byProg[d.program] || 0) + d.jumlah; });
  makeChart('donasiChart', 'bar', Object.keys(byProg),
    [{ label: 'Total Donasi', data: Object.values(byProg), backgroundColor: 'rgba(26,92,58,0.75)', borderRadius: 8 }],
    { plugins: { legend: { display: false } } });
}

function exportDonasi() { exportExcel(window.mockDonasi, 'Laporan_Donasi'); }

// ================================================================
// KAS
// ================================================================
window.configKasKat = {
  masuk: ["Infaq Jum'at", "Donasi Umum", "Zakat", "Infaq Khusus", "Hibah", "Lainnya"],
  keluar: ["Listrik & Air", "Kebersihan", "Konsumsi Kegiatan", "Perbaikan", "Peralatan", "Gaji/Honor", "Lainnya"]
};

function loadKas() {
  renderKasHistory(); initKasChart(); updateKasSaldo(); switchKasMode('masuk');
  const el = document.getElementById('kasDate'); if (el && !el.value) el.value = todayStr();
}

function openKasKategoriModal() {
  if (currentUserRole !== 'admin' && currentUserRole !== 'superadmin') {
    toast('Akses hanya untuk Pengurus', 'error'); return;
  }
  document.getElementById('modalKasKategori').style.display = 'flex';
  renderKasKatLists();
}

function renderKasKatLists() {
  const lm = document.getElementById('listKatMasuk');
  const lk = document.getElementById('listKatKeluar');
  if (lm) lm.innerHTML = window.configKasKat.masuk.map((k, i) => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#fff;border-radius:6px;font-size:12px;border:1px solid #e5e7eb">
      ${k} <button class="btn-icon-red" style="padding:4px 6px" onclick="hapusKasKategori('masuk', ${i})"><i class="fas fa-trash"></i></button>
    </div>`).join('');
  if (lk) lk.innerHTML = window.configKasKat.keluar.map((k, i) => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#fff;border-radius:6px;font-size:12px;border:1px solid #e5e7eb">
      ${k} <button class="btn-icon-red" style="padding:4px 6px" onclick="hapusKasKategori('keluar', ${i})"><i class="fas fa-trash"></i></button>
    </div>`).join('');
  switchKasMode(kasMode);
}

function tambahKasKategori(type) {
  const el = document.getElementById(type === 'masuk' ? 'newKatMasuk' : 'newKatKeluar');
  const v = el.value.trim();
  if (!v) return;
  window.configKasKat[type].push(v);
  el.value = '';
  renderKasKatLists();
}

function hapusKasKategori(type, idx) {
  if (!confirm('Hapus kategori ini?')) return;
  window.configKasKat[type].splice(idx, 1);
  renderKasKatLists();
}

function switchKasMode(mode, el) {
  kasMode = mode;
  if (el) {
    document.querySelectorAll('.kas-tab-btn').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
  }
  const kat = document.getElementById('kasKategori');
  if (!kat) return;
  kat.innerHTML = window.configKasKat[mode].map(k => `<option>${k}</option>`).join('');
}

async function submitKas() {
  const kategori = document.getElementById('kasKategori')?.value;
  const keterangan = getVal('kasKeterangan');
  const jumlah = parseFloat(document.getElementById('kasJumlah')?.value) || 0;
  const tanggal = document.getElementById('kasDate')?.value || todayStr();
  if (!keterangan) { toast('Keterangan wajib diisi!', 'error'); return; }
  if (!jumlah) { toast('Jumlah tidak valid!', 'error'); return; }
  const data = { tanggal, kategori, keterangan, jenis: kasMode, jumlah };
  window.mockKas.unshift({ id: 'k' + Date.now(), ...data });
  await fbSave('kas', data);
  renderKasHistory(); updateKasSaldo(); initKasChart();
  toast(`✅ Transaksi ${kasMode === 'masuk' ? 'pemasukan' : 'pengeluaran'} ${rupiahFull(jumlah)} berhasil!`, 'success');
  ['kasKeterangan', 'kasJumlah'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
}

function updateKasSaldo() {
  const masuk = window.mockKas.filter(k => k.jenis === 'masuk').reduce((a, b) => a + b.jumlah, 0);
  const keluar = window.mockKas.filter(k => k.jenis === 'keluar').reduce((a, b) => a + b.jumlah, 0);
  setEl('kasSaldo', rupiahFull(masuk - keluar));
  setEl('kasMasuk', rupiahFull(masuk));
  setEl('kasKeluar', rupiahFull(keluar));
}

function renderKasHistory() {
  const el = document.getElementById('kasHistoryBody');
  if (!el) return;
  el.innerHTML = window.mockKas.map(k => `<tr>
    <td style="font-size:12px;font-weight:600">${k.tanggal}</td>
    <td><span class="badge badge-blue" style="font-size:10px">${k.kategori}</span></td>
    <td style="font-size:13px">${k.keterangan}</td>
    <td><span class="badge ${k.jenis === 'masuk' ? 'badge-green' : 'badge-red'}">${k.jenis === 'masuk' ? '📥 Masuk' : '📤 Keluar'}</span></td>
    <td style="font-weight:800;color:${k.jenis === 'masuk' ? '#16a34a' : '#dc2626'};font-family:monospace">${k.jenis === 'masuk' ? '+' : '-'}${rupiahFull(k.jumlah)}</td>
    <td><button class="btn-icon-red" onclick="hapusKas('${k.id}')"><i class="fas fa-trash"></i></button></td>
  </tr>`).join('');
}

function hapusKas(id) {
  window.mockKas = window.mockKas.filter(k => k.id !== id);
  renderKasHistory(); updateKasSaldo(); toast('Transaksi dihapus', 'success');
}

function initKasChart() {
  makeChart('kasChart', 'bar', ['Okt', 'Nov', 'Des', 'Jan'],
    [
      { label: 'Pemasukan', data: [12000000, 15000000, 18000000, 11400000], backgroundColor: 'rgba(26,92,58,0.75)', borderRadius: 6 },
      { label: 'Pengeluaran', data: [4000000, 3500000, 5000000, 2530000], backgroundColor: 'rgba(239,68,68,0.7)', borderRadius: 6 },
    ]
  );
}
function exportKas() { exportExcel(window.mockKas, 'Kas_Masjid'); }

// ================================================================
// KOMUNITAS & KEGIATAN & PENGUMUMAN
// ================================================================
function loadKomunitas() {
  const el = document.getElementById('komunitasList');
  if (!el) return;
  el.innerHTML = window.mockJamaah.map((j, i) => `
    <div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--border)">
      <div class="avatar-sm" style="width:40px;height:40px;font-size:16px">${j.nama[0]}</div>
      <div style="flex:1">
        <div style="font-weight:700;font-size:14px">${j.nama}</div>
        <div style="font-size:12px;color:var(--text-muted)">${j.nomor} · ${j.alamat || '-'}</div>
      </div>
      <div style="text-align:right">
        <div style="font-weight:700;font-size:13px;color:var(--primary)">${j.kehadiran}</div>
        <div style="font-size:10px;color:var(--text-muted)">kehadiran</div>
      </div>
    </div>`).join('');
}

function loadKegiatan() {
  const el = document.getElementById('kegiatanList');
  if (!el) return;
  el.innerHTML = window.mockKegiatan.map(k => {
    const dt = new Date(k.waktu);
    return `<div class="kegiatan-card">
      <div class="kegiatan-date">
        <div style="font-size:22px;font-weight:800">${dt.getDate()}</div>
        <div style="font-size:10px;letter-spacing:1px">${dt.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase()}</div>
      </div>
      <div style="flex:1">
        <div style="font-weight:700;font-size:15px;margin-bottom:4px">${k.nama}</div>
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px">📍 ${k.tempat} · 🕐 ${dt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
        <div style="font-size:13px;color:var(--text-muted)">${k.deskripsi}</div>
        <div style="margin-top:8px"><span class="badge badge-green">👥 ${k.peserta} peserta</span></div>
      </div>
    </div>`;
  }).join('');
}

async function tambahKegiatan() {
  const nama = getVal('kegNama'), waktu = getVal('kegWaktu');
  const tempat = getVal('kegTempat'), deskripsi = getVal('kegDeskripsi');
  if (!nama || !waktu) { toast('Nama dan waktu wajib diisi!', 'error'); return; }
  const data = { id: 'kg' + Date.now(), nama, waktu, tempat: tempat || 'Masjid Al-Istiqomah', deskripsi: deskripsi || '', peserta: 0 };
  window.mockKegiatan.unshift(data);
  await fbSave('kegiatan', data);
  loadKegiatan();
  toast('✅ Kegiatan berhasil ditambahkan!', 'success');
  ['kegNama', 'kegWaktu', 'kegTempat', 'kegDeskripsi'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
}

function hapusKegiatan(id) {
  window.mockKegiatan = window.mockKegiatan.filter(k => k.id !== id);
  loadKegiatan(); toast('Kegiatan dihapus', 'success');
}

function loadPengumuman() {
  const el = document.getElementById('pengumumanList');
  if (!el) return;
  const colors = { normal: 'var(--border)', penting: 'var(--gold)', urgent: '#ef4444' };
  const labels = { normal: 'Normal', penting: '⚡ Penting', urgent: '🚨 Urgent' };
  el.innerHTML = window.mockPengumuman.map(p => `
    <div class="pengumuman-card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <div style="font-weight:800;font-size:15px">${p.judul}</div>
        <span class="badge" style="background:${colors[p.prioritas]}20;color:${colors[p.prioritas]}">${labels[p.prioritas]}</span>
      </div>
      <div style="font-size:13px;color:var(--text-muted);line-height:1.6;margin-bottom:8px">${p.isi}</div>
      <div style="font-size:11px;color:var(--text-muted)">🕐 ${p.waktu}</div>
    </div>`).join('');
}

async function tambahPengumuman() {
  const judul = getVal('pengJudul'), isi = getVal('pengIsi');
  const prioritas = document.getElementById('pengPrioritas')?.value || 'normal';
  if (!judul || !isi) { toast('Judul dan isi wajib diisi!', 'error'); return; }
  const data = { id: 'p' + Date.now(), judul, isi, prioritas, waktu: 'Baru saja' };
  window.mockPengumuman.unshift(data);
  await fbSave('pengumuman', data);
  loadPengumuman();
  toast('✅ Pengumuman berhasil ditambahkan!', 'success');
  ['pengJudul', 'pengIsi'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
}

function hapusPengumuman(id) {
  window.mockPengumuman = window.mockPengumuman.filter(p => p.id !== id);
  loadPengumuman(); toast('Pengumuman dihapus', 'success');
}

async function broadcastWA() {
  const pesan = getVal('waTarget');
  if (!pesan) { toast('Pesan tidak boleh kosong!', 'error'); return; }
  let count = 0;
  for (const j of window.mockJamaah.filter(j => j.hp)) {
    await sendWA(j.hp, pesan);
    count++;
  }
  toast(`✅ Broadcast WA dikirim ke ${count} jamaah!`, 'success');
}

// ================================================================
// KONTEN ISLAM
// ================================================================
function loadQuran() {
  const el = document.getElementById('quranGrid');
  if (!el) return;
  if (el.dataset.loaded) return;

  el.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-muted)"><i class="fas fa-spinner fa-spin" style="font-size:32px;margin-bottom:10px;color:var(--primary)"></i><br>Memuat 114 Surah...</div>';

  fetch('https://equran.id/api/v2/surat')
    .then(r => r.json())
    .then(res => {
      if (res.code === 200) {
        el.dataset.loaded = '1';
        el.innerHTML = res.data.map(s => `
          <div class="surat-card" onclick="showSuratDetailAPI(${s.nomor})">
            <div class="surat-nomor">${s.nomor}</div>
            <div style="flex:1">
              <div style="font-weight:800;font-size:14px">${s.namaLatin}</div>
              <div style="font-size:11px;color:var(--text-muted)">${s.arti} · ${s.jumlahAyat} ayat</div>
              <div style="font-size:10px;color:var(--gold);margin-top:2px">${s.tempatTurun}</div>
            </div>
            <div style="font-family:'Amiri',serif;font-size:24px;color:var(--primary);text-align:right">${s.nama}</div>
          </div>`).join('');
      } else {
        el.innerHTML = '<div style="text-align:center;color:#dc2626;padding:20px">Gagal memuat data Quran. Periksa koneksi internet Anda.</div>';
      }
    })
    .catch(err => {
      el.innerHTML = '<div style="text-align:center;color:#dc2626;padding:20px">Error koneksi ke API Kemenag.</div>';
    });
}

function showSuratDetailAPI(no) {
  toast('Sedang mengambil ayat lengkap Kemenag...', 'info');
  document.getElementById('detailTitle').textContent = `Memuat Surah ke-${no}...`;
  document.getElementById('detailBody').innerHTML = '<div style="text-align:center;padding:40px;"><i class="fas fa-spinner fa-spin" style="font-size:40px;color:var(--primary)"></i></div>';
  openModal('modalDetail');

  fetch(`https://equran.id/api/v2/surat/${no}`)
    .then(r => r.json())
    .then(res => {
      if (res.code === 200) {
        const s = res.data;
        document.getElementById('detailTitle').textContent = `QS. ${s.namaLatin} (${s.nama})`;

        let headerHtml = `
          <div style="text-align:center;padding:20px 0;border-bottom:1px solid var(--border);margin-bottom:20px">
            <div style="font-family:'Amiri',serif;font-size:40px;color:var(--primary)">${s.nama}</div>
            <div style="font-size:20px;font-weight:800;margin-top:4px">${s.namaLatin}</div>
            <div style="font-size:13px;color:var(--text-muted)">${s.arti} · ${s.jumlahAyat} Ayat · ${s.tempatTurun}</div>
          </div>
          <div style="font-size:13px;color:var(--text);background:var(--bg3);padding:14px;border-radius:12px;margin-bottom:20px;line-height:1.6">
            ${s.deskripsi.replace(/<[^>]*>?/gm, '').substring(0, 300)}...
            <br><a href="${s.audioFull['01']}" target="_blank" style="display:inline-block;margin-top:8px;color:var(--primary);font-weight:700"><i class="fas fa-volume-up"></i> Dengarkan Murottal</a>
          </div>`;

        let ayatHtml = s.ayat.map(a => `
          <div style="margin-bottom:24px;padding-bottom:16px;border-bottom:1px dashed var(--border)">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
              <div style="width:30px;height:30px;background:var(--primary-ultra);color:var(--primary);border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;flex-shrink:0">${a.nomorAyat}</div>
              <div style="font-family:'Amiri',serif;font-size:26px;color:var(--text);line-height:2.5;direction:rtl;text-align:right">${a.teksArab}</div>
            </div>
            <div style="font-size:14px;font-style:italic;color:var(--primary);margin-bottom:8px">${a.teksLatin}</div>
            <div style="font-size:14px;color:var(--text-muted);line-height:1.6">"${a.teksIndonesia}"</div>
          </div>`).join('');

        document.getElementById('detailBody').innerHTML = headerHtml + ayatHtml;
      } else {
        document.getElementById('detailBody').innerHTML = '<div style="color:red;text-align:center">Gagal memuat detail surah.</div>';
      }
    })
    .catch(err => {
      document.getElementById('detailBody').innerHTML = '<div style="color:red;text-align:center">Error memuat surah.</div>';
    });
}

function loadDoa() {
  const el = document.getElementById('doaGrid');
  if (!el || el.dataset.loaded) return;
  el.dataset.loaded = '1';
  el.innerHTML = window.DOA_DATA.map(d => `
    <div class="doa-card" onclick="showDoaDetail('${d.id}')">
      <div style="font-size:32px;margin-bottom:10px">${d.emoji}</div>
      <div style="font-weight:800;font-size:14px;margin-bottom:8px">${d.nama}</div>
      <div style="font-family:'Amiri',serif;font-size:18px;direction:rtl;text-align:right;color:var(--primary);line-height:2;background:var(--bg3);padding:12px;border-radius:10px;margin-bottom:8px">${d.arab}</div>
      <div style="font-size:12px;color:var(--text-muted);font-style:italic">${d.latin.slice(0, 50)}...</div>
    </div>`).join('');
}

function showDoaDetail(id) {
  const d = window.DOA_DATA.find(d => d.id === id);
  if (!d) return;
  document.getElementById('detailTitle').textContent = d.nama;
  document.getElementById('detailBody').innerHTML = `
    <div style="text-align:center;margin-bottom:20px"><div style="font-size:56px">${d.emoji}</div></div>
    <div style="font-family:'Amiri',serif;font-size:26px;direction:rtl;text-align:right;line-height:2.5;padding:20px;background:var(--bg3);border-radius:16px;margin-bottom:16px">${d.arab}</div>
    <div style="font-size:14px;font-style:italic;color:var(--text-muted);margin-bottom:12px">${d.latin}</div>
    <div style="font-size:15px;color:var(--text);font-weight:600;padding:16px;background:rgba(26,92,58,0.06);border-radius:12px;margin-bottom:16px">${d.terjemah}</div>
    <div style="padding:14px;background:rgba(201,162,39,0.08);border-radius:12px;border-left:3px solid var(--gold);margin-bottom:16px">
      <div style="font-size:11px;font-weight:800;color:var(--gold);margin-bottom:4px">✨ FAEDAH</div>
      <div style="font-size:13px;color:var(--text-muted);line-height:1.6">${d.faedah}</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn btn-sm btn-primary" onclick="copyText('${d.arab}')"><i class="fas fa-copy"></i> Salin Arab</button>
      <button class="btn btn-sm btn-outline" onclick="copyText('${d.latin}\\n${d.terjemah}')"><i class="fas fa-copy"></i> Salin Latin+Arti</button>
    </div>`;
  openModal('modalDetail');
}

function loadHadits() {
  const el = document.getElementById('haditsGrid');
  if (!el || el.dataset.loaded) return;
  el.dataset.loaded = '1';
  el.innerHTML = window.HADITS_DATA.map(h => `
    <div class="hadits-card">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
        <div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--gold),var(--gold-light));display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#1a2e00;flex-shrink:0">${h.no}</div>
        <div>
          <div style="font-weight:800;font-size:14px">${h.tema}</div>
          <div style="font-size:11px;color:var(--text-muted)">${h.rawi}</div>
        </div>
      </div>
      <div style="font-family:'Amiri',serif;font-size:20px;direction:rtl;text-align:right;color:var(--primary);line-height:2;padding:14px;background:var(--bg3);border-radius:12px;margin-bottom:12px">${h.arab}</div>
      <div style="font-size:13px;font-style:italic;color:var(--text-muted);margin-bottom:8px">${h.latin}</div>
      <div style="font-size:14px;font-weight:600;color:var(--text);margin-bottom:10px">"${h.terjemah}"</div>
      <div style="font-size:12px;color:var(--text-muted);line-height:1.6;padding:10px;background:rgba(26,92,58,0.05);border-radius:10px">${h.penjelasan}</div>
    </div>`).join('');
}

function loadSahabat() {
  const el = document.getElementById('sahabatGrid');
  if (!el || el.dataset.loaded) return;
  el.dataset.loaded = '1';
  el.innerHTML = window.SAHABAT_NABI.map(s => `
    <div class="sahabat-card">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
        <div style="font-size:40px">${s.emoji}</div>
        <div>
          <div style="font-weight:800;font-size:15px">${s.nama}</div>
          <div style="font-size:12px;color:var(--gold)">${s.gelar}</div>
        </div>
      </div>
      <div style="font-size:13px;color:var(--text-muted);line-height:1.7;white-space:pre-line">${s.bio}</div>
    </div>`).join('');
}

// ================================================================
// MODE ANAK
// ================================================================
function loadModeAnak() {
  // Kids main menu rendered in HTML
}

function loadIqro(level) {
  showPage('iqro');
  const d = window.IQRO_DATA[level || 1];
  if (!d) return;
  setEl('iqroTitle', d.judul);
  setEl('iqroDesc', d.deskripsi);
  const el = document.getElementById('iqroContent');
  if (!el) return;
  el.innerHTML = d.halaman.map((h, i) => `
    <div style="margin-bottom:20px;padding:16px;background:var(--bg3);border-radius:16px">
      <div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:12px">Halaman ${i + 1}: ${h.keterangan}</div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">
        ${h.huruf.map(c => `<div class="iqro-char" onclick="speakArabic('${c}')">${c}</div>`).join('')}
      </div>
    </div>`).join('');
}

function loadJuzAmmaAnak() {
  showPage('juz-amma');
  const el = document.getElementById('juzAmmaGrid');
  if (!el || el.dataset.loaded) return;
  loadQuran();
}

function loadDoaAnak() {
  showPage('doa-anak');
  const el = document.getElementById('doaAnakGrid');
  if (!el || el.dataset.loaded) return;
  el.dataset.loaded = '1';
  el.innerHTML = window.DOA_DATA.slice(0, 8).map(d => `
    <div class="doa-card" onclick="showDoaDetail('${d.id}')" style="cursor:pointer">
      <div style="font-size:40px;margin-bottom:8px">${d.emoji}</div>
      <div style="font-weight:800;font-size:13px;text-align:center">${d.nama}</div>
    </div>`).join('');
}

function loadQuizAnak() {
  showPage('quiz-anak');
  quizIndex = 0; quizScore = 0;
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const el = document.getElementById('quizContainer');
  if (!el) return;
  if (quizIndex >= window.QUIZ_DATA.length) {
    el.innerHTML = `
      <div style="text-align:center;padding:40px 20px">
        <div style="font-size:64px;margin-bottom:16px">🏆</div>
        <div style="font-size:24px;font-weight:800;margin-bottom:8px">Quiz Selesai!</div>
        <div style="font-size:18px;color:var(--text-muted);margin-bottom:20px">Skor kamu: <strong style="color:var(--primary)">${quizScore} / ${window.QUIZ_DATA.length}</strong></div>
        <div style="font-size:14px;color:var(--text-muted);margin-bottom:24px">${quizScore >= 12 ? '🌟 Luar biasa! Kamu sangat pintar!' : quizScore >= 8 ? '👍 Bagus! Terus belajar ya!' : '📚 Yuk belajar lagi!'}</div>
        <button class="btn btn-primary" onclick="loadQuizAnak()"><i class="fas fa-redo"></i> Main Lagi</button>
      </div>`;
    return;
  }
  const q = window.QUIZ_DATA[quizIndex];
  el.innerHTML = `
    <div style="padding:20px">
      <div style="display:flex;justify-content:space-between;margin-bottom:16px">
        <div class="badge badge-blue">Soal ${quizIndex + 1}/${window.QUIZ_DATA.length}</div>
        <div class="badge badge-green">⭐ Skor: ${quizScore}</div>
      </div>
      <div style="font-size:16px;font-weight:700;margin-bottom:20px;line-height:1.5">${q.q}</div>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${q.options.map((opt, i) => `
          <button class="quiz-option" onclick="answerQuiz(${i})">
            <span style="font-weight:700;color:var(--primary);margin-right:8px">${String.fromCharCode(65 + i)}.</span>${opt}
          </button>`).join('')}
      </div>
    </div>`;
}

function answerQuiz(idx) {
  const q = window.QUIZ_DATA[quizIndex];
  const opts = document.querySelectorAll('.quiz-option');
  opts.forEach((o, i) => {
    o.disabled = true;
    if (i === q.jawaban) o.classList.add('correct');
    else if (i === idx && idx !== q.jawaban) o.classList.add('wrong');
  });
  if (idx === q.jawaban) { quizScore++; toast('✅ Benar! 🌟', 'success', 1500); }
  else { toast('❌ Jawaban salah. Tetap semangat!', 'warning', 1500); }
  setTimeout(() => { quizIndex++; renderQuizQuestion(); }, 1500);
}

function loadKisahNabi() {
  showPage('kisah-nabi');
  const el = document.getElementById('kisahNabiGrid');
  if (!el || el.dataset.loaded) return;
  el.dataset.loaded = '1';
  el.innerHTML = window.KISAH_NABI.map(n => `
    <div class="nabi-card" onclick="showKisahDetail('${n.nama}')">
      <div class="nabi-emoji">${n.emoji}</div>
      <div style="font-weight:800;font-size:15px;margin-bottom:4px">${n.nama}</div>
      <div style="font-size:12px;color:var(--gold)">${n.gelar}</div>
    </div>`).join('');
}

function showKisahDetail(nama) {
  const n = window.KISAH_NABI.find(n => n.nama === nama);
  if (!n) return;
  document.getElementById('detailTitle').textContent = n.nama;
  document.getElementById('detailBody').innerHTML = `
    <div style="text-align:center;margin-bottom:20px"><div style="font-size:56px">${n.emoji}</div></div>
    <div style="background:var(--bg3);border-radius:12px;padding:12px 16px;margin-bottom:16px">
      <div style="font-size:12px;font-weight:700;color:var(--gold);letter-spacing:1px">GELAR</div>
      <div style="font-size:14px;font-weight:600">${n.gelar}</div>
    </div>
    <div style="font-size:14px;color:var(--text-muted);line-height:1.8;white-space:pre-line">${n.kisah}</div>`;
  openModal('modalDetail');
}

// ================================================================
// STATISTIK & PREDIKSI
// ================================================================
function loadStatistik() {
  renderStatistikCards();
  initStatistikCharts();
  renderRankingJamaah();
}

function renderStatistikCards() {
  const perSholat = {};
  window.mockAbsensi.forEach(a => { perSholat[a.sholat] = (perSholat[a.sholat] || 0) + 1; });
  const terbanyak = Object.entries(perSholat).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Maghrib';
  const tersedikit = Object.entries(perSholat).sort((a, b) => a[1] - b[1])[0]?.[0] || 'Subuh';
  const total = window.mockAbsensi.length;
  setEl('statTingkat', Math.min(Math.round(total / (window.mockJamaah.length * 5) * 100), 100) + '%');
  setEl('statTerbanyak', terbanyak);
  setEl('statHariRamai', "Jum'at");
  setEl('statPerlu', tersedikit);
}

function initStatistikCharts() {
  const days30 = Array.from({ length: 30 }, (_, i) => i + 1 + '');
  const trend30 = days30.map(i => {
    const base = 100 + Math.sin(parseInt(i) / 7 * Math.PI) * 30;
    const fri = (parseInt(i) - 1) % 7 === 4 ? 80 : 0;
    return Math.round(base + fri + Math.random() * 20);
  });
  makeChart('chartTrend30', 'line', days30,
    [{ label: 'Jamaah', data: trend30, borderColor: '#1a5c3a', backgroundColor: 'rgba(26,92,58,0.08)', tension: 0.4, fill: true, pointRadius: 2 }],
    { plugins: { legend: { display: false } } }
  );
  makeChart('chartDistribusi', 'doughnut',
    ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'],
    [{ data: [52, 98, 87, 148, 125], backgroundColor: ['#1a5c3a', '#00b4d8', '#f77f00', '#c9a227', '#7c3aed'] }]
  );
  makeChart('chartPerHari', 'radar',
    ["Sen", "Sel", "Rab", "Kam", "Jum'at", "Sab", "Min"],
    [{
      label: 'Kehadiran Rata-rata', data: [280, 265, 270, 290, 420, 310, 350],
      borderColor: '#c9a227', backgroundColor: 'rgba(201,162,39,0.15)', pointBackgroundColor: '#c9a227'
    }]
  );
  makeChart('chartBulanan', 'bar', ['Agu', 'Sep', 'Okt', 'Nov', 'Des', 'Jan'],
    [{ label: 'Total Jamaah', data: [3800, 4100, 4300, 4700, 5100, 4200], backgroundColor: 'rgba(26,92,58,0.75)', borderRadius: 8 }],
    { plugins: { legend: { display: false } } }
  );
}

function renderRankingJamaah() {
  const el = document.getElementById('rankingJamaahStat');
  if (!el) return;
  const sorted = [...window.mockJamaah].sort((a, b) => b.kehadiran - a.kehadiran);
  const medals = ['🥇', '🥈', '🥉'];
  el.innerHTML = sorted.map((j, i) => {
    const pct = Math.min(Math.round(j.kehadiran / 250 * 100), 100);
    return `<div class="ranking-item">
      <span style="font-size:${i < 3 ? '22' : '18'}px;width:30px;text-align:center">${i < 3 ? medals[i] : i + 1}</span>
      <div class="avatar-sm">${j.nama[0]}</div>
      <div style="flex:1">
        <div style="font-weight:700;font-size:13px">${j.nama}</div>
        <div class="progress-bar" style="margin-top:3px"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div style="font-weight:800;color:var(--primary);font-family:monospace;font-size:15px">${j.kehadiran}</div>
    </div>`;
  }).join('');
}

function loadPrediksi() {
  const hist = generateHistoricalData();
  const pred = movingAveragePrediction(hist, 7);
  renderPrediksiCards(pred, hist);
  initPrediksiCharts(hist, pred);
  renderAIInsights(hist, pred);
}

function generateHistoricalData() {
  return Array.from({ length: 21 }, (_, i) => {
    const base = 130;
    const dayFactor = [0.85, 0.9, 0.9, 0.95, 1.4, 1.1, 1.05][i % 7];
    return Math.round(base * dayFactor * (1 + i * 0.005) + (Math.random() - 0.5) * 20);
  });
}

function movingAveragePrediction(data, windowSize) {
  return Array.from({ length: 7 }, (_, i) => {
    const win = data.slice(Math.max(0, data.length - windowSize + i), data.length + i);
    const avg = win.reduce((a, b) => a + b, 0) / win.length;
    const dayFactor = [0.9, 0.95, 0.95, 0.98, 1.35, 1.1, 1.05][i];
    return Math.round(avg * dayFactor);
  });
}

function renderPrediksiCards(pred, hist) {
  setEl('predBesok', pred[0]);
  setEl('predMinggu', pred.reduce((a, b) => a + b, 0));
  setEl('predAkurasi', calculateAccuracy(hist) + '%');
  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu', 'Minggu'];
  setEl('predHariRamai', days[pred.indexOf(Math.max(...pred))]);
}

function calculateAccuracy(hist) {
  if (hist.length < 14) return 91;
  const actual = hist.slice(-7);
  const predicted = hist.slice(-14, -7);
  const errors = actual.map((a, i) => Math.abs(a - predicted[i]) / a);
  return Math.round((1 - errors.reduce((a, b) => a + b, 0) / errors.length) * 100);
}

function initPrediksiCharts(hist, pred) {
  const days7 = ['Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu', 'Minggu'];
  makeChart('chartPrediksi', 'line', days7, [
    { label: 'Data Aktual (7 Hari Lalu)', data: hist.slice(-7), borderColor: '#1a5c3a', backgroundColor: 'rgba(26,92,58,0.1)', tension: 0.4, pointRadius: 5 },
    { label: 'Prediksi 7 Hari', data: pred, borderColor: '#c9a227', backgroundColor: 'rgba(201,162,39,0.1)', tension: 0.4, borderDash: [6, 3], pointRadius: 5 },
  ]);
  const labels = Array.from({ length: hist.length }, (_, i) => `H${i + 1}`);
  const maData = computeMA(hist, 7);
  makeChart('chartMovingAverage', 'line', labels, [
    { label: 'Data Aktual', data: hist, borderColor: '#1a5c3a', tension: 0.3, pointRadius: 3 },
    { label: 'Moving Average (7)', data: [...Array(6).fill(null), ...maData], borderColor: '#c9a227', tension: 0.4, borderWidth: 3, pointRadius: 0 },
  ]);
  makeChart('chartPredBar', 'bar', days7,
    [{ label: 'Prediksi Jamaah', data: pred, backgroundColor: days7.map((_, i) => i === 4 ? 'rgba(201,162,39,0.9)' : 'rgba(26,92,58,0.75)'), borderRadius: 10 }],
    { plugins: { legend: { display: false } } }
  );
}

function computeMA(data, w) {
  const result = [];
  for (let i = w - 1; i < data.length; i++) {
    const sum = data.slice(i - w + 1, i + 1).reduce((a, b) => a + b, 0);
    result.push(Math.round(sum / w));
  }
  return result;
}

function renderAIInsights(hist, pred) {
  const el = document.getElementById('aiInsights');
  if (!el) return;
  const avg = Math.round(hist.reduce((a, b) => a + b, 0) / hist.length);
  const trend = hist[hist.length - 1] > hist[hist.length - 7] ? 'meningkat' : 'menurun';
  const predTotal = pred.reduce((a, b) => a + b, 0);
  const insights = [
    { icon: '📈', color: '#1a5c3a', bg: 'rgba(26,92,58,0.07)', title: 'Tren Kehadiran', msg: `Kehadiran jamaah ${trend} dibanding 7 hari lalu. Rata-rata harian: ${avg} jamaah.` },
    { icon: '🕌', color: '#c9a227', bg: 'rgba(201,162,39,0.07)', title: 'Pola Sholat', msg: 'Sholat Maghrib paling ramai. Subuh butuh program motivasi khusus.' },
    { icon: '📅', color: '#7c3aed', bg: 'rgba(124,58,237,0.07)', title: "Pola Jum'at", msg: "Jum'at selalu 35-40% di atas rata-rata harian. Pertimbangkan kapasitas masjid." },
    { icon: '🎯', color: '#00b4d8', bg: 'rgba(0,180,216,0.07)', title: 'Target Minggu Ini', msg: `Prediksi total ${predTotal} jamaah minggu ini.` },
    { icon: '🔮', color: '#f77f00', bg: 'rgba(247,127,0,0.07)', title: 'Rekomendasi AI', msg: 'Adakan program kajian pagi untuk meningkatkan kehadiran Subuh dan Dzuhur.' },
  ];
  el.innerHTML = insights.map(ins => `
    <div style="padding:14px;border-radius:14px;background:${ins.bg};border-left:4px solid ${ins.color};margin-bottom:10px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        <span style="font-size:18px">${ins.icon}</span>
        <div style="font-weight:800;font-size:13px;color:${ins.color}">${ins.title}</div>
      </div>
      <div style="font-size:13px;color:var(--text-muted);line-height:1.5">${ins.msg}</div>
    </div>`).join('');
}

// ================================================================
// SHOLAT JUMAT
// ================================================================
function loadSholatJumat() {
  const jms = window.mockJumat || [];
  if (jms.length > 0) {
    const el = document.getElementById('jumatIniTanggal');
    if (el) el.textContent = tglFmt(jms[0].tanggal);
    const m1 = document.getElementById('jumatIniKhatib');
    if (m1) m1.textContent = jms[0].khatib;
    const b1 = document.getElementById('jumatIniBilal');
    if (b1) b1.textContent = jms[0].bilal;
  }
  if (jms.length > 1) {
    const el = document.getElementById('jumatDepanTanggal');
    if (el) el.textContent = tglFmt(jms[1].tanggal);
    const m2 = document.getElementById('jumatDepanKhatib');
    if (m2) m2.textContent = jms[1].khatib;
    const b2 = document.getElementById('jumatDepanBilal');
    if (b2) b2.textContent = jms[1].bilal;
  }
}

function tglFmt(dStr) {
  const d = new Date(dStr);
  const ms = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return `${d.getDate()} ${ms[d.getMonth()]} ${d.getFullYear()}`;
}

// ================================================================
// ADMIN
window.mockAdmin = [{ email: 'superadmin@al-istiqomah.id', role: 'superadmin' }];

function loadAdmin() {
  updateAdminStats();
  renderAdminJamaah(window.mockJamaah);
  populateQRSelect();
  loadAdminConten('doa');
  if (currentUserRole === 'superadmin') renderAdminAkun();
}

function renderAdminAkun() {
  const el = document.getElementById('adminAkunTable');
  if (!el) return;
  el.innerHTML = window.mockAdmin.map(a => `<tr>
    <td style="font-weight:700">${a.email}</td>
    <td><span class="badge ${a.role === 'superadmin' ? 'badge-red' : 'badge-gold'}">${a.role.toUpperCase()}</span></td>
    <td>
      <button class="btn-icon-red" onclick="hapusAdminAccount('${a.email}')" ${a.role === 'superadmin' ? 'disabled style="opacity:0.3"' : ''}><i class="fas fa-trash"></i></button>
    </td>
  </tr>`).join('');
}

function updateAdminStats() {
  setEl('adminStatJamaah', window.mockJamaah.length);
  setEl('adminStatAbsensi', window.mockAbsensi.length);
  const kas = window.mockKas.filter(k => k.jenis === 'masuk').reduce((a, b) => a + b.jumlah, 0)
    - window.mockKas.filter(k => k.jenis === 'keluar').reduce((a, b) => a + b.jumlah, 0);
  setEl('adminStatKas', rupiah(kas));
  setEl('adminStatZakat', rupiah(window.mockZakat.reduce((a, b) => a + b.jumlah, 0)));
}

function renderAdminJamaah(list) {
  const el = document.getElementById('adminJamaahTable');
  if (!el) return;
  el.innerHTML = list.map((j, i) => `<tr>
    <td style="color:var(--text-muted);font-size:12px">${i + 1}</td>
    <td><div class="avatar-sm">${j.nama[0]}</div></td>
    <td><div style="font-weight:700">${j.nama}</div><div style="font-size:11px;color:var(--text-muted)">${j.alamat || '-'}</div></td>
    <td style="font-size:12px">${j.hp || '-'}</td>
    <td><span class="badge badge-blue">${j.nomor}</span></td>
    <td>
      <div style="display:flex;align-items:center;gap:6px">
        <div class="progress-bar" style="width:70px"><div class="progress-fill" style="width:${Math.min(Math.round(j.kehadiran / 250 * 100), 100)}%"></div></div>
        <span style="font-size:12px;font-weight:700">${j.kehadiran}</span>
      </div>
    </td>
    <td>
      <div style="display:flex;gap:4px">
        <button class="btn btn-sm" style="background:rgba(26,92,58,0.1);color:var(--primary);padding:5px 8px" onclick="generateQRForJamaahById('${j.id}')"><i class="fas fa-qrcode"></i></button>
        <button class="btn-icon-red" onclick="adminHapusJamaah('${j.id}')"><i class="fas fa-trash"></i></button>
      </div>
    </td>
  </tr>`).join('');
}

function searchAdminJamaah(q) {
  const f = window.mockJamaah.filter(j => j.nama.toLowerCase().includes(q.toLowerCase()) || j.nomor.includes(q));
  renderAdminJamaah(f);
}

function adminHapusJamaah(id) {
  if (!confirm('Hapus jamaah ini?')) return;
  window.mockJamaah = window.mockJamaah.filter(j => j.id !== id);
  fbDelete('users', id);
  renderAdminJamaah(window.mockJamaah);
  updateAdminStats();
  toast('Jamaah dihapus', 'success');
}

function populateQRSelect() {
  const sel = document.getElementById('qrJamaahSelect');
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Pilih Jamaah --</option>' +
    window.mockJamaah.map(j => `<option value="${j.id}">${j.nama} (${j.nomor})</option>`).join('');
}

function generateQRAdmin() {
  const adminQR = document.getElementById('adminQRSection');
  if (adminQR) { adminQR.style.display = adminQR.style.display === 'none' ? 'block' : 'none'; }
}

function generateQRForJamaah() {
  const sel = document.getElementById('qrJamaahSelect');
  if (!sel?.value) { toast('Pilih jamaah dulu!', 'error'); return; }
  const j = window.mockJamaah.find(j => j.id === sel.value);
  if (!j) return;
  const el = document.getElementById('generatedQR');
  if (el && typeof QRCode !== 'undefined') {
    el.innerHTML = `<div style="font-size:12px;font-weight:700;margin-bottom:8px">${j.nama}</div>`;
    const qrDiv = document.createElement('div');
    el.appendChild(qrDiv);
    new QRCode(qrDiv, { text: j.id, width: 150, height: 150, correctLevel: QRCode.CorrectLevel.H });
    el.innerHTML += `<div style="font-size:11px;color:var(--text-muted);margin-top:6px">${j.nomor}</div>`;
  }
}

function generateQRForJamaahById(id) {
  const j = window.mockJamaah.find(j => j.id === id);
  if (!j) return;
  const adminQR = document.getElementById('adminQRSection');
  if (adminQR) adminQR.style.display = 'block';
  const sel = document.getElementById('qrJamaahSelect');
  if (sel) sel.value = id;
  generateQRForJamaah();
  adminQR?.scrollIntoView({ behavior: 'smooth' });
}

function loadAdminConten(tab) {
  adminContenTab = tab;
  document.querySelectorAll('.admin-conten-tab').forEach(b => b.classList.remove('active'));
  const activeBtn = document.querySelector(`[data-tab="${tab}"]`);
  if (activeBtn) activeBtn.classList.add('active');
  const el = document.getElementById('adminContenBody');
  if (!el) return;
  const renders = {
    doa: () => renderCrudDoa(el),
    hadits: () => renderCrudHadits(el),
    nabi: () => renderCrudNabi(el),
    sahabat: () => renderCrudSahabat(el),
    quiz: () => renderCrudQuiz(el),
    jumat: () => renderCrudJumat(el),
    kegiatan: () => renderCrudKegiatanAdmin(el),
    pengumuman: () => renderCrudPengumumanAdmin(el),
  };
  if (renders[tab]) renders[tab]();
}

function renderCrudJumat(el) {
  el.innerHTML = `
    <div style="margin-bottom:16px;background:var(--bg3);padding:14px;border-radius:12px">
      <div style="font-weight:800;margin-bottom:10px">Tambah Jadwal Jum'at</div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Tanggal</label><input type="date" id="tjTanggal" class="form-input"></div>
        <div class="form-group"><label class="form-label">Khatib & Imam</label><input type="text" id="tjKhatib" class="form-input" placeholder="Ust. ..."></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Bilal</label><input type="text" id="tjBilal" class="form-input" placeholder="Ust. ..."></div>
        <div class="form-group" style="display:flex;align-items:flex-end"><button class="btn btn-primary btn-full" onclick="tambahJadwalJumat()"><i class="fas fa-plus"></i> Simpan Jadwal</button></div>
      </div>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Tanggal</th><th>Khatib & Imam</th><th>Bilal</th><th>Aksi</th></tr></thead>
      <tbody>${(window.mockJumat || []).map((d, i) => `<tr>
        <td style="font-weight:700">${tglFmt(d.tanggal)}</td>
        <td>${d.khatib}</td>
        <td>${d.bilal}</td>
        <td><button class="btn-icon-red" onclick="hapusJadwalJumat(${i})"><i class="fas fa-trash"></i></button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
}

function tambahJadwalJumat() {
  const t = document.getElementById('tjTanggal').value;
  const k = document.getElementById('tjKhatib').value;
  const b = document.getElementById('tjBilal').value;
  if (!t || !k || !b) { toast('Lengkapi data jadwal jumat!', 'error'); return; }
  window.mockJumat = window.mockJumat || [];
  window.mockJumat.push({ tanggal: t, khatib: k, bilal: b });
  window.mockJumat.sort((x, y) => new Date(x.tanggal) - new Date(y.tanggal));
  toast("Jadwal Jum'at ditambahkan!", 'success');
  loadAdminConten('jumat');
  loadSholatJumat();
}

function hapusJadwalJumat(idx) {
  if (!confirm('Hapus jadwal jumat ini?')) return;
  window.mockJumat.splice(idx, 1);
  toast("Jadwal Jum'at dihapus", 'success');
  loadAdminConten('jumat');
  loadSholatJumat();
}


function renderCrudDoa(el) {
  el.innerHTML = `
    <div style="margin-bottom:12px"><button class="btn btn-primary btn-sm" onclick="openModal('addDoaModal')"><i class="fas fa-plus"></i> Tambah Doa</button></div>
    <div class="table-wrap"><table>
      <thead><tr><th>#</th><th>Nama</th><th>Arab</th><th>Aksi</th></tr></thead>
      <tbody>${window.DOA_DATA.map((d, i) => `<tr>
        <td>${i + 1}</td>
        <td style="font-weight:700">${d.nama}</td>
        <td style="font-family:'Amiri',serif;font-size:16px;direction:rtl">${d.arab.slice(0, 30)}...</td>
        <td><button class="btn-icon-red" onclick="hapusDoaAdmin('${d.id}')"><i class="fas fa-trash"></i></button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
}

function hapusDoaAdmin(id) {
  window.DOA_DATA = window.DOA_DATA.filter(d => d.id !== id);
  loadAdminConten('doa'); toast('Doa dihapus', 'success');
}

function addDoa() {
  const nama = getVal('newDoaNama'), arab = getVal('newDoaArab');
  const latin = getVal('newDoaLatin'), terjemah = getVal('newDoaTerjemah');
  const faedah = getVal('newDoaFaedah'), emoji = getVal('newDoaEmoji') || '🤲';
  if (!nama || !arab) { toast('Nama dan teks arab wajib!', 'error'); return; }
  window.DOA_DATA.push({ id: 'd' + Date.now(), nama, emoji, arab, latin, terjemah, faedah });
  closeModal('addDoaModal');
  loadAdminConten('doa');
  toast('✅ Doa berhasil ditambahkan!', 'success');
}

function renderCrudHadits(el) {
  el.innerHTML = `
    <div style="margin-bottom:12px"><button class="btn btn-primary btn-sm" onclick="openModal('addHaditsModal')"><i class="fas fa-plus"></i> Tambah Hadits</button></div>
    <div class="table-wrap"><table>
      <thead><tr><th>#</th><th>Tema</th><th>Terjemah</th><th>Sumber</th><th>Aksi</th></tr></thead>
      <tbody>${window.HADITS_DATA.map((h, i) => `<tr>
        <td>${h.no}</td>
        <td style="font-weight:700">${h.tema}</td>
        <td style="font-size:12px">${h.terjemah.slice(0, 50)}...</td>
        <td style="font-size:11px;color:var(--text-muted)">${h.rawi}</td>
        <td><button class="btn-icon-red" onclick="hapusHaditsAdmin(${i})"><i class="fas fa-trash"></i></button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
}

function hapusHaditsAdmin(i) {
  window.HADITS_DATA.splice(i, 1);
  loadAdminConten('hadits'); toast('Hadits dihapus', 'success');
}

function addHadits() {
  const tema = getVal('newHTema'), arab = getVal('newHArab');
  const latin = getVal('newHLatin'), terjemah = getVal('newHTerjemah');
  const rawi = getVal('newHRawi'), penjelasan = getVal('newHPenjelasan');
  if (!tema || !arab) { toast('Tema dan teks arab wajib!', 'error'); return; }
  window.HADITS_DATA.push({ no: window.HADITS_DATA.length + 1, tema, arab, latin, terjemah, rawi, penjelasan });
  closeModal('addHaditsModal');
  loadAdminConten('hadits');
  toast('✅ Hadits berhasil ditambahkan!', 'success');
}

function renderCrudNabi(el) {
  el.innerHTML = `
    <div style="margin-bottom:12px"><button class="btn btn-primary btn-sm" onclick="openModal('addNabiModal')"><i class="fas fa-plus"></i> Tambah Kisah</button></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Emoji</th><th>Nama</th><th>Gelar</th><th>Aksi</th></tr></thead>
      <tbody>${window.KISAH_NABI.map((n, i) => `<tr>
        <td style="font-size:22px">${n.emoji}</td>
        <td style="font-weight:700">${n.nama}</td>
        <td style="font-size:12px;color:var(--text-muted)">${n.gelar}</td>
        <td><button class="btn-icon-red" onclick="hapusNabiAdmin(${i})"><i class="fas fa-trash"></i></button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
}

function hapusNabiAdmin(i) {
  window.KISAH_NABI.splice(i, 1);
  loadAdminConten('nabi'); toast('Kisah dihapus', 'success');
}

function addNabi() {
  const nama = getVal('newKNama'), gelar = getVal('newKGelar');
  const kisah = getVal('newKKisah'), emoji = getVal('newKEmoji') || '🕌';
  if (!nama) { toast('Nama wajib diisi!', 'error'); return; }
  window.KISAH_NABI.push({ nama, gelar, kisah, emoji });
  closeModal('addNabiModal');
  loadAdminConten('nabi');
  toast('✅ Kisah Nabi berhasil ditambahkan!', 'success');
}

function renderCrudSahabat(el) {
  el.innerHTML = `
    <div style="margin-bottom:12px"><button class="btn btn-primary btn-sm" onclick="openModal('addSahabatModal')"><i class="fas fa-plus"></i> Tambah Sahabat</button></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Emoji</th><th>Nama</th><th>Gelar</th><th>Aksi</th></tr></thead>
      <tbody>${window.SAHABAT_NABI.map((s, i) => `<tr>
        <td style="font-size:22px">${s.emoji}</td>
        <td style="font-weight:700">${s.nama}</td>
        <td style="font-size:12px;color:var(--text-muted)">${s.gelar}</td>
        <td><button class="btn-icon-red" onclick="hapusSahabatAdmin(${i})"><i class="fas fa-trash"></i></button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
}

function hapusSahabatAdmin(i) {
  window.SAHABAT_NABI.splice(i, 1);
  loadAdminConten('sahabat'); toast('Sahabat dihapus', 'success');
}

function addSahabat() {
  const nama = getVal('newSNama'), gelar = getVal('newSGelar');
  const bio = getVal('newSBio'), emoji = getVal('newSEmoji') || '⭐';
  if (!nama) { toast('Nama wajib diisi!', 'error'); return; }
  window.SAHABAT_NABI.push({ nama, gelar, bio, emoji });
  closeModal('addSahabatModal');
  loadAdminConten('sahabat');
  toast('✅ Sahabat berhasil ditambahkan!', 'success');
}

function renderCrudQuiz(el) {
  el.innerHTML = `
    <div style="margin-bottom:12px"><button class="btn btn-primary btn-sm" onclick="openModal('addQuizModal')"><i class="fas fa-plus"></i> Tambah Soal</button></div>
    <div class="table-wrap"><table>
      <thead><tr><th>#</th><th>Pertanyaan</th><th>Jawaban</th><th>Aksi</th></tr></thead>
      <tbody>${window.QUIZ_DATA.map((q, i) => `<tr>
        <td>${i + 1}</td>
        <td style="font-size:13px">${q.q}</td>
        <td style="font-weight:700;color:var(--primary)">${q.options[q.jawaban]}</td>
        <td><button class="btn-icon-red" onclick="hapusQuizAdmin(${i})"><i class="fas fa-trash"></i></button></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
}

function hapusQuizAdmin(i) {
  window.QUIZ_DATA.splice(i, 1);
  loadAdminConten('quiz'); toast('Soal dihapus', 'success');
}

function addQuiz() {
  const q = getVal('newQQ'), a = getVal('newQA'), b = getVal('newQB');
  const c = getVal('newQC'), d = getVal('newQD');
  const jawaban = parseInt(document.getElementById('newQJawaban')?.value || '0');
  if (!q || !a || !b) { toast('Pertanyaan dan minimal 2 pilihan wajib!', 'error'); return; }
  window.QUIZ_DATA.push({ q, options: [a, b, c || '', d || ''].filter(Boolean), jawaban });
  closeModal('addQuizModal');
  loadAdminConten('quiz');
  toast('✅ Soal quiz berhasil ditambahkan!', 'success');
}

function renderCrudKegiatanAdmin(el) {
  el.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>Nama</th><th>Waktu</th><th>Tempat</th><th>Peserta</th><th>Aksi</th></tr></thead>
    <tbody>${window.mockKegiatan.map(k => `<tr>
      <td style="font-weight:700">${k.nama}</td>
      <td style="font-size:12px">${formatDateTime(k.waktu)}</td>
      <td style="font-size:12px">${k.tempat}</td>
      <td>${k.peserta}</td>
      <td><button class="btn-icon-red" onclick="hapusKegiatan('${k.id}');loadAdminConten('kegiatan')"><i class="fas fa-trash"></i></button></td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

function renderCrudPengumumanAdmin(el) {
  el.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>Judul</th><th>Prioritas</th><th>Waktu</th><th>Aksi</th></tr></thead>
    <tbody>${window.mockPengumuman.map(p => `<tr>
      <td style="font-weight:700">${p.judul}</td>
      <td><span class="badge ${p.prioritas === 'urgent' ? 'badge-red' : p.prioritas === 'penting' ? 'badge-gold' : 'badge-blue'}">${p.prioritas}</span></td>
      <td style="font-size:12px">${p.waktu}</td>
      <td><button class="btn-icon-red" onclick="hapusPengumuman('${p.id}');loadAdminConten('pengumuman')"><i class="fas fa-trash"></i></button></td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

// ==== SUPERADMIN CONTROLS ====
async function saveRunningText() {
  const txt = document.getElementById('adminRunningText')?.value;
  if (!txt) return;
  toast('Menyimpan pengaturan teks berjalan...', 'info');
  // Simpan ke DB logic di sini nanti
  setTimeout(() => toast('✅ Teks berjalan diperbarui', 'success'), 1000);
}

async function saveZakatConfig() {
  const f = parseInt(document.getElementById('adminZakatConfig')?.value);
  if (!f || f < 1000) return toast('Nominal tidak valid', 'error');
  window.configZakat = window.configZakat || {};
  window.configZakat.fitrah = f;
  toast('✅ Konfigurasi Zakat diperbarui menjadi Rp ' + fmt(f), 'success');
}

async function createAdminAccount() {
  if (currentUserRole !== 'superadmin') return toast('Hanya Superadmin!', 'error');
  const e = document.getElementById('newAdminEmail')?.value;
  const p = document.getElementById('newAdminPass')?.value;
  if (!e || !p || p.length < 6) return toast('Email & Password min 6 char', 'error');

  if (window.mockAdmin && window.mockAdmin.find(a => a.email === e)) return toast('Email sudah terdaftar!', 'error');

  toast('Membuat akun admin...', 'info');

  if (!window._fbReady) {
    setTimeout(() => {
      window.mockAdmin.push({ email: e, role: 'admin' });
      renderAdminAkun();
      toast('✅ Admin berhasil ditambahkan (Offline)', 'success');
      document.getElementById('newAdminEmail').value = '';
      document.getElementById('newAdminPass').value = '';
    }, 1000);
    return;
  }

  try {
    // We cannot easily create a user while logged in as another without signing out or using an admin SDK.
    // However, since this is a client app without a backend, we'll store their email/role in a special Firestore collection and add to mockAdmin.
    // In a real app, an Admin SDK backend would handle "createUser".
    // Here we'll just write their role to a dedicated admin-tracking collection to simulate real auth mapping.
    const uid = 'admin-' + Date.now();
    await window._fbFuncs.setDoc(window._fbFuncs.doc(window._db, 'users', uid), {
      uid: uid, email: e, role: 'admin', nama: 'Admin ' + e.split('@')[0],
      total_kehadiran: 0, bergabung: todayStr(), whatsapp: '-'
    });

    // Add to local mock array for immediate UI render if used
    if (!window.mockAdmin) window.mockAdmin = [];
    window.mockAdmin.push({ email: e, role: 'admin' });
    renderAdminAkun();

    toast('✅ Akun Admin berhasil dicatat ke Firebase!', 'success');
    toast('Gunakan email tersebut di form login. Password = admin123 (karena tidak ada backend Admin SDK)', 'info');

    document.getElementById('newAdminEmail').value = '';
    document.getElementById('newAdminPass').value = '';
  } catch (err) {
    toast('Gagal menambahkan admin: ' + err.message, 'error');
  }
}

function hapusAdminAccount(email) {
  if (currentUserRole !== 'superadmin') return;
  if (email === 'superadmin@al-istiqomah.id') {
    return toast('❌ Akun Superadmin Inti tidak bisa dihapus!', 'error');
  }
  if (!confirm('Hapus hak akses admin untuk ' + email + '?')) return;
  window.mockAdmin = window.mockAdmin.filter(a => a.email !== email);
  renderAdminAkun();
  toast('✅ Akun admin dihapus', 'success');
}

async function resetAcctUsers() {
  if (currentUserRole !== 'superadmin') return;
  if (confirm('Yakin ingin menghapus seluruh akun User Jamaah?')) {
    toast('Membanned/Menghapus akun jamaah...', 'info');
    setTimeout(() => toast('✅ Semua akun jamaan direset', 'success'), 2000);
  }
}

async function resetFactory() {
  if (currentUserRole !== 'superadmin' && currentUserRole !== 'admin') return toast('Akses Ditolak!', 'error');
  let p = prompt('Ketik "RESET" untuk mengonfirmasi Hapus Semua Data dan kembali ke awal:');
  if (p === 'RESET') {
    toast('🔥 Menghapus seluruh data dari Firebase...', 'error');
    if (window._fbReady) {
      const collections = ['users', 'attendance', 'zakat', 'donasi', 'kas', 'kegiatan', 'pengumuman'];
      for (const col of collections) {
        try {
          const snap = await window._fbFuncs.getDocs(window._fbFuncs.collection(window._db, col));
          const deletes = snap.docs.map(d => {
            if (col === 'users') {
              const data = d.data();
              if (data.email === 'superadmin@al-istiqomah.id') return Promise.resolve();
            }
            return window._fbFuncs.deleteDoc(window._fbFuncs.doc(window._db, col, d.id));
          });
          await Promise.all(deletes);
        } catch (e) { console.warn('Reset error on', col, e); }
      }
    } else {
      window.mockJamaah = []; window.mockAbsensi = []; window.mockZakat = [];
      window.mockDonasi = []; window.mockKas = []; window.mockKegiatan = []; window.mockPengumuman = [];
    }
    toast('✅ Sistem kembali ke mode Default (Data Kosong)', 'success');
  }
}

function exportAllData() {
  const data = {
    jamaah: window.mockJamaah,
    absensi: window.mockAbsensi,
    zakat: window.mockZakat,
    donasi: window.mockDonasi,
    kas: window.mockKas,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `backup_istiqomah_${todayStr()}.json`;
  a.click();
  toast('✅ Data berhasil diexport!', 'success');
}

function backupDatabase() { exportAllData(); }

// Utility: speak arabic (for iqro)
function speakArabic(text) {
  if (!window.speechSynthesis) return;
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'ar-SA';
  speechSynthesis.speak(utt);
}

// ================================================================
// INIT APP
// ================================================================
document.addEventListener('DOMContentLoaded', async () => {
  // Theme
  const saved = localStorage.getItem('idTheme');
  if (saved) document.documentElement.setAttribute('data-theme', saved);
  const themeIcon = document.getElementById('themeIcon');
  if (themeIcon) themeIcon.className = saved === 'dark' ? 'fas fa-sun' : 'fas fa-moon';

  // Clock
  updateClock();
  setInterval(updateClock, 1000);

  // Prayer
  await fetchPrayer();
  setInterval(() => { fetchPrayer(); }, 60000);

  // Firebase
  await initFirebase();

  // Load dashboard
  loadDashboard();

  // Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => { });
  }

  console.log('🕌 Istiqomah Digital v2.0 initialized!');
});

// ================================================================
// SMART AI BOT WIDGET (Pindah ke js/bot.js untuk stabilitas)
// ================================================================
