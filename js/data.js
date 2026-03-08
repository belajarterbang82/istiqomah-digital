// ================================================================
// DATA.JS — Konfigurasi & Data Konten Islam
// ================================================================
'use strict';

// ---- KONFIGURASI MASJID ----
const MASJID = {
  nama: 'Masjid Al-Istiqomah',
  alamat: 'Jl. HML Abdul Syukur RT.001/001, Rawabuntu, Serpong, Tangerang Selatan 15318',
  lat: -6.313536962698104,
  lng: 106.67757545299547,
  radius: 50,
  website: 'https://istiqomah-digital.pages.dev'
};

const FONNTE_TOKEN = 'VTxNE993RpBghH2SEqDJERFhHirNg5rkpzq4nWJC2yDhZCe1s';

// ---- FIREBASE CONFIG ----
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDeMxIAyOgisRSYu0Ym9XAeoDAIiXt0f9A",
  authDomain: "istiqomah-digital-d50ac.firebaseapp.com",
  projectId: "istiqomah-digital-d50ac",
  storageBucket: "istiqomah-digital-d50ac.firebasestorage.app",
  messagingSenderId: "949322900232",
  appId: "1:949322900232:web:51dcd102d271b0841482bd"
};

const CLAUDE_API_KEY = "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";


// ---- MOCK DATA JAMAAH ----
window.mockJamaah = [];
window.mockAbsensi = [];
window.mockZakat = [];
window.mockDonasi = [];
window.mockKas = [];
window.mockKegiatan = [];
window.mockPengumuman = [];

// ---- KONFIGURASI ZAKAT & JADWAL JUM'AT ----
window.configZakat = {
  fitrah: 50000 // Nominal Zakat Fitrah Baznas Tangsel 2026
};

window.mockJumat = [];

// ---- JUZ AMMA (37 Surat: 78-114) ----
window.JUZ_AMMA = [
  { no: 78, nama: "An-Naba'", arab: 'النبأ', latin: "An-Naba'", arti: 'Berita Besar', ayat: 40, pembuka: 'عَمَّ يَتَسَاءَلُونَ', pembuka_latin: "'Amma yatas\u0101'al\u016bn", terjemah_pembuka: 'Tentang apakah mereka saling bertanya-tanya?' },
  { no: 79, nama: "An-Nazi'at", arab: 'النازعات', latin: "An-N\u0101zi'\u0101t", arti: 'Malaikat Pencabut', ayat: 46, pembuka: 'وَالنَّازِعَاتِ غَرْقًا', pembuka_latin: "Wan-n\u0101zi'\u0101ti gharq\u0101", terjemah_pembuka: 'Demi malaikat yang mencabut nyawa' },
  { no: 80, nama: "'Abasa", arab: 'عبس', latin: "'Abasa", arti: 'Bermuka Masam', ayat: 42, pembuka: 'عَبَسَ وَتَوَلَّى', pembuka_latin: "'Abasa wa tawall\u0101", terjemah_pembuka: 'Dia bermuka masam dan berpaling' },
  { no: 81, nama: 'At-Takwir', arab: 'التكوير', latin: 'At-Takw\u012br', arti: 'Penggulungan', ayat: 29, pembuka: 'إِذَا الشَّمْسُ كُوِّرَتْ', pembuka_latin: 'Idzasy-syamsu kuwwirat', terjemah_pembuka: 'Apabila matahari digulung' },
  { no: 82, nama: 'Al-Infitar', arab: 'الإنفطار', latin: 'Al-Infi\u1e6d\u0101r', arti: 'Terbelah', ayat: 19, pembuka: 'إِذَا السَّمَاءُ انْفَطَرَتْ', pembuka_latin: "Idzas-sam\u0101'un fa\u1e6darat", terjemah_pembuka: 'Apabila langit terbelah' },
  { no: 83, nama: 'Al-Mutaffifin', arab: 'المطففين', latin: 'Al-Mu\u1e6daffif\u012bn', arti: 'Orang yang Curang', ayat: 36, pembuka: 'وَيْلٌ لِّلْمُطَفِّفِينَ', pembuka_latin: 'Wailul lil-mu\u1e6daffif\u012bn', terjemah_pembuka: 'Celakalah bagi orang yang curang' },
  { no: 84, nama: 'Al-Insyiqaq', arab: 'الإنشقاق', latin: 'Al-Insyiq\u0101q', arti: 'Terbelah', ayat: 25, pembuka: 'إِذَا السَّمَاءُ انشَقَّتْ', pembuka_latin: "Idzas-sam\u0101'unsyaqqat", terjemah_pembuka: 'Apabila langit terbelah' },
  { no: 85, nama: 'Al-Buruj', arab: 'البروج', latin: 'Al-Bur\u016bj', arti: 'Gugusan Bintang', ayat: 22, pembuka: 'وَالسَّمَاءِ ذَاتِ الْبُرُوجِ', pembuka_latin: "Was-sam\u0101'i dz\u0101til bur\u016bj", terjemah_pembuka: 'Demi langit yang punya gugusan bintang' },
  { no: 86, nama: 'At-Tariq', arab: 'الطارق', latin: 'A\u1e6d-\u1e6c\u0101riq', arti: 'Yang Datang Malam', ayat: 17, pembuka: 'وَالسَّمَاءِ وَالطَّارِقِ', pembuka_latin: "Was-sam\u0101'i wa\u1e6d- \u1e6d\u0101riq", terjemah_pembuka: 'Demi langit dan yang datang malam' },
  { no: 87, nama: "Al-A'la", arab: 'الأعلى', latin: "Al-A'l\u0101", arti: 'Yang Mahatinggi', ayat: 19, pembuka: 'سَبِّحِ اسْمَ رَبِّكَ الْأَعْلَى', pembuka_latin: "Sabbihisma rabbikal-a'l\u0101", terjemah_pembuka: 'Sucikanlah nama Tuhanmu Yang Mahatinggi' },
  { no: 88, nama: 'Al-Ghasyiyah', arab: 'الغاشية', latin: 'Al-Gh\u0101syiyah', arti: 'Hari Pembalasan', ayat: 26, pembuka: 'هَلْ أَتَاكَ حَدِيثُ الْغَاشِيَةِ', pembuka_latin: 'Hal at\u0101ka \u1e25ad\u012btsul-gh\u0101syiyah', terjemah_pembuka: 'Sudahkah sampai kepadamu berita pembalasan?' },
  { no: 89, nama: 'Al-Fajr', arab: 'الفجر', latin: 'Al-Fajr', arti: 'Fajar', ayat: 30, pembuka: 'وَالْفَجْرِ', pembuka_latin: 'Wal-fajr', terjemah_pembuka: 'Demi fajar' },
  { no: 90, nama: 'Al-Balad', arab: 'البلد', latin: 'Al-Balad', arti: 'Negeri', ayat: 20, pembuka: 'لَا أُقْسِمُ بِهَذَا الْبَلَدِ', pembuka_latin: 'L\u0101 uqsimu bih\u0101dzal-balad', terjemah_pembuka: 'Aku bersumpah dengan kota ini (Mekah)' },
  { no: 91, nama: 'Asy-Syams', arab: 'الشمس', latin: 'Asy-Syams', arti: 'Matahari', ayat: 15, pembuka: 'وَالشَّمْسِ وَضُحَاهَا', pembuka_latin: 'Wasy-syamsi wa\u1e0du\u1e25\u0101h\u0101', terjemah_pembuka: 'Demi matahari dan sinarnya' },
  { no: 92, nama: 'Al-Lail', arab: 'الليل', latin: 'Al-Lail', arti: 'Malam', ayat: 21, pembuka: 'وَاللَّيْلِ إِذَا يَغْشَى', pembuka_latin: 'Wal-laili idz\u0101 yaghsy\u0101', terjemah_pembuka: 'Demi malam apabila menutupi' },
  { no: 93, nama: 'Ad-Duha', arab: 'الضحى', latin: 'A\u1e0d-\u1e0cu\u1e25\u0101', arti: 'Waktu Duha', ayat: 11, pembuka: 'وَالضُّحَى', pembuka_latin: 'Wa\u1e0d-\u1e0du\u1e25\u0101', terjemah_pembuka: 'Demi waktu duha' },
  { no: 94, nama: 'Al-Insyirah', arab: 'الإنشراح', latin: 'Al-Insyir\u0101\u1e25', arti: 'Lapang Dada', ayat: 8, pembuka: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ', pembuka_latin: 'Alam nasyra\u1e25 laka \u1e63adrak', terjemah_pembuka: 'Bukankah Kami telah melapangkan dadamu?' },
  { no: 95, nama: 'At-Tin', arab: 'التين', latin: 'At-T\u012bn', arti: 'Pohon Tin', ayat: 8, pembuka: 'وَالتِّينِ وَالزَّيْتُونِ', pembuka_latin: 'Wat-t\u012bni waz-zayt\u016bn', terjemah_pembuka: 'Demi buah tin dan buah zaitun' },
  { no: 96, nama: "Al-'Alaq", arab: 'العلق', latin: "Al-'Alaq", arti: 'Segumpal Darah', ayat: 19, pembuka: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ', pembuka_latin: "Iqra' bismi rabbikal-ladz\u012b khalaq", terjemah_pembuka: 'Bacalah dengan nama Tuhanmu yang menciptakan' },
  { no: 97, nama: 'Al-Qadr', arab: 'القدر', latin: 'Al-Qadr', arti: 'Kemuliaan', ayat: 5, pembuka: 'إِنَّا أَنزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ', pembuka_latin: 'Inn\u0101 anzaln\u0101hu f\u012b lailatil-qadr', terjemah_pembuka: "Kami turunkan Al-Qur'an pada Lailatul Qadr" },
  { no: 98, nama: 'Al-Bayyinah', arab: 'البينة', latin: 'Al-Bayyinah', arti: 'Bukti Nyata', ayat: 8, pembuka: 'لَمْ يَكُنِ الَّذِينَ كَفَرُوا', pembuka_latin: 'Lam yakunil-ladz\u012bna kafar\u016b', terjemah_pembuka: 'Orang-orang kafir tidak akan meninggalkan' },
  { no: 99, nama: 'Az-Zalzalah', arab: 'الزلزلة', latin: 'Az-Zalzalah', arti: 'Guncangan', ayat: 8, pembuka: 'إِذَا زُلْزِلَتِ الْأَرْضُ زِلْزَالَهَا', pembuka_latin: 'Idz\u0101 zulzilatil-ar\u1e0du zilz\u0101lah\u0101', terjemah_pembuka: 'Apabila bumi diguncangkan' },
  { no: 100, nama: "Al-'Adiyat", arab: 'العاديات', latin: "Al-'\u0100diy\u0101t", arti: 'Kuda Perang', ayat: 11, pembuka: 'وَالْعَادِيَاتِ ضَبْحًا', pembuka_latin: "Wal-'\u0101diy\u0101ti \u1e0dab\u1e25\u0101", terjemah_pembuka: 'Demi kuda yang berlari kencang' },
  { no: 101, nama: "Al-Qari'ah", arab: 'القارعة', latin: "Al-Q\u0101ri'ah", arti: 'Hari Kiamat', ayat: 11, pembuka: 'الْقَارِعَةُ', pembuka_latin: "Al-q\u0101ri'ah", terjemah_pembuka: 'Hari kiamat' },
  { no: 102, nama: 'At-Takasur', arab: 'التكاثر', latin: 'At-Tak\u0101tsur', arti: 'Bermegahan', ayat: 8, pembuka: 'أَلْهَاكُمُ التَّكَاثُرُ', pembuka_latin: 'Alh\u0101kumut-tak\u0101tsur', terjemah_pembuka: 'Bermegah-megahan telah melalaikan kamu' },
  { no: 103, nama: 'Al-Asr', arab: 'العصر', latin: 'Al-A\u1e63r', arti: 'Masa', ayat: 3, pembuka: 'وَالْعَصْرِ', pembuka_latin: "Wal-'a\u1e63r", terjemah_pembuka: 'Demi masa' },
  { no: 104, nama: 'Al-Humazah', arab: 'الهمزة', latin: 'Al-Humazah', arti: 'Pengumpat', ayat: 9, pembuka: 'وَيْلٌ لِّكُلِّ هُمَزَةٍ لُّمَزَةٍ', pembuka_latin: 'Wailul likulli humazatil-lumazah', terjemah_pembuka: 'Celakalah bagi setiap pengumpat dan pencela' },
  { no: 105, nama: 'Al-Fil', arab: 'الفيل', latin: 'Al-F\u012bl', arti: 'Gajah', ayat: 5, pembuka: 'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ', pembuka_latin: "Alam tara kaifa fa'ala rabbuka bi-a\u1e63\u1e25\u0101bil-f\u012bl", terjemah_pembuka: 'Tidakkah engkau perhatikan pasukan bergajah?' },
  { no: 106, nama: 'Quraisy', arab: 'قريش', latin: 'Quraisy', arti: 'Suku Quraisy', ayat: 4, pembuka: 'لِإِيلَافِ قُرَيْشٍ', pembuka_latin: "Li-\u012bl\u0101fi quraisy", terjemah_pembuka: 'Karena kebiasaan orang-orang Quraisy' },
  { no: 107, nama: "Al-Ma'un", arab: 'الماعون', latin: "Al-M\u0101'\u016bn", arti: 'Barang Berguna', ayat: 7, pembuka: 'أَرَأَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ', pembuka_latin: "Ara'aytal-ladz\u012b yukaddzibu bid-d\u012bn", terjemah_pembuka: 'Tahukah kamu yang mendustakan agama?' },
  { no: 108, nama: 'Al-Kautsar', arab: 'الكوثر', latin: 'Al-Kautsar', arti: 'Nikmat Banyak', ayat: 3, pembuka: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ', pembuka_latin: "Inn\u0101 a'\u1e6dayn\u0101kal-kautsar", terjemah_pembuka: 'Kami telah memberimu nikmat yang banyak' },
  { no: 109, nama: 'Al-Kafirun', arab: 'الكافرون', latin: 'Al-K\u0101fir\u016bn', arti: 'Orang-orang Kafir', ayat: 6, pembuka: 'قُلْ يَا أَيُّهَا الْكَافِرُونَ', pembuka_latin: 'Qul y\u0101 ayyuhal-k\u0101fir\u016bn', terjemah_pembuka: 'Katakanlah: Wahai orang-orang kafir!' },
  { no: 110, nama: 'An-Nasr', arab: 'النصر', latin: 'An-Na\u1e63r', arti: 'Pertolongan', ayat: 3, pembuka: 'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ', pembuka_latin: "Idz\u0101 j\u0101'a na\u1e63rull\u0101hi wal-fat\u1e25", terjemah_pembuka: 'Apabila telah datang pertolongan Allah' },
  { no: 111, nama: 'Al-Masad', arab: 'المسد', latin: 'Al-Masad', arti: 'Sabut', ayat: 5, pembuka: 'تَبَّتْ يَدَا أَبِي لَهَبٍ وَتَبَّ', pembuka_latin: 'Tabbat yad\u0101 ab\u012b lahabiw wa tabb', terjemah_pembuka: 'Binasalah kedua tangan Abu Lahab!' },
  { no: 112, nama: 'Al-Ikhlas', arab: 'الإخلاص', latin: 'Al-Ikhl\u0101\u1e63', arti: 'Ikhlas', ayat: 4, pembuka: 'قُلْ هُوَ اللَّهُ أَحَدٌ', pembuka_latin: 'Qul huwall\u0101hu a\u1e25ad', terjemah_pembuka: 'Katakanlah: Dialah Allah, Yang Maha Esa' },
  { no: 113, nama: 'Al-Falaq', arab: 'الفلق', latin: 'Al-Falaq', arti: 'Fajar', ayat: 5, pembuka: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', pembuka_latin: "Qul a'\u016bdzu bi-rabbil-falaq", terjemah_pembuka: 'Aku berlindung kepada Tuhan yang menguasai fajar' },
  { no: 114, nama: 'An-Nas', arab: 'الناس', latin: 'An-N\u0101s', arti: 'Manusia', ayat: 6, pembuka: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', pembuka_latin: "Qul a'\u016bdzu bi-rabbin-n\u0101s", terjemah_pembuka: 'Aku berlindung kepada Tuhan manusia' },
];

// ---- DOA HARIAN (15 Doa) ----
window.DOA_DATA = [
  { id: 'd01', nama: 'Doa Sebelum Makan', emoji: '🍽️', arab: 'بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ', latin: "Bismill\u0101hi wa 'al\u0101 barakatill\u0101h", terjemah: 'Dengan nama Allah dan atas berkah Allah.', faedah: 'Dibaca agar makanan menjadi berkah dan terhindar dari setan.' },
  { id: 'd02', nama: 'Doa Sesudah Makan', emoji: '🤲', arab: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ', latin: "Al\u1e25amdulill\u0101hil-ladz\u012b a\u1e6d'aman\u0101 wa saq\u0101n\u0101", terjemah: 'Segala puji bagi Allah yang memberi kami makan dan minum.', faedah: 'Ungkapan syukur atas nikmat makan yang diberikan Allah.' },
  { id: 'd03', nama: 'Doa Sebelum Tidur', emoji: '🌙', arab: 'بِاسْمِكَ اللَّهُمَّ أَحْيَا وَأَمُوتُ', latin: 'Bismika All\u0101humma a\u1e25y\u0101 wa am\u016bt', terjemah: 'Dengan nama-Mu ya Allah, aku hidup dan mati.', faedah: 'Penyerahan diri kepada Allah sebelum tidur.' },
  { id: 'd04', nama: 'Doa Bangun Tidur', emoji: '☀️', arab: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا', latin: "Al\u1e25amdulill\u0101hil-ladz\u012b a\u1e25y\u0101n\u0101 ba'da m\u0101 am\u0101tan\u0101", terjemah: 'Segala puji bagi Allah yang menghidupkan kami setelah mematikan kami.', faedah: 'Syukur masih diberi kehidupan hari ini.' },
  { id: 'd05', nama: 'Doa Masuk Masjid', emoji: '🕌', arab: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', latin: "All\u0101hummaf-ta\u1e25 l\u012b abw\u0101ba ra\u1e25matik", terjemah: 'Ya Allah, bukakanlah pintu-pintu rahmat-Mu.', faedah: 'Agar mendapat rahmat Allah saat masuk masjid.' },
  { id: 'd06', nama: 'Doa Keluar Masjid', emoji: '🚪', arab: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ', latin: "All\u0101humma inn\u012b as'aluka min fa\u1e0dlik", terjemah: 'Ya Allah, aku memohon karunia-Mu.', faedah: 'Permohonan karunia Allah saat keluar masjid.' },
  { id: 'd07', nama: 'Doa Belajar', emoji: '📚', arab: 'رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا', latin: "Rabbi zidn\u012b 'ilm\u0101 warzuqn\u012b fahman", terjemah: 'Ya Tuhanku, tambahkanlah ilmu dan pemahaman.', faedah: 'Agar Allah memberikan kemudahan dalam belajar.' },
  { id: 'd08', nama: 'Doa Naik Kendaraan', emoji: '🚗', arab: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا', latin: 'Sub\u1e25\u0101nal-ladz\u012b sakhkhara lan\u0101 h\u0101dz\u0101', terjemah: 'Maha Suci Allah yang telah menundukkan kendaraan ini.', faedah: 'Perlindungan selama perjalanan.' },
  { id: 'd09', nama: 'Doa Masuk Kamar Mandi', emoji: '🚿', arab: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ', latin: "All\u0101humma inn\u012b a'\u016bdzu bika minal-khubutsi wal-khab\u0101'its", terjemah: 'Ya Allah, aku berlindung dari gangguan setan.', faedah: 'Perlindungan dari gangguan jin di kamar mandi.' },
  { id: 'd10', nama: 'Doa Keluar Kamar Mandi', emoji: '✨', arab: 'غُفْرَانَكَ الْحَمْدُ لِلَّهِ الَّذِي أَذْهَبَ عَنِّي الْأَذَى', latin: "Ghufr\u0101naka. Al\u1e25amdulill\u0101h", terjemah: '(Aku memohon) ampunan-Mu. Segala puji bagi Allah.', faedah: 'Syukur setelah keluar kamar mandi.' },
  { id: 'd11', nama: 'Doa Ketika Bersin', emoji: '🤧', arab: 'الْحَمْدُ لِلَّهِ', latin: 'Al\u1e25amdulill\u0101h', terjemah: 'Segala puji bagi Allah.', faedah: 'Diucapkan saat bersin. Jawab: Yarhamukallah.' },
  { id: 'd12', nama: 'Doa Mendengar Adzan', emoji: '📢', arab: 'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ', latin: "All\u0101humma rabba h\u0101dzihid-da'watit-t\u0101mmah", terjemah: 'Ya Allah, Tuhan yang memiliki seruan yang sempurna ini.', faedah: 'Dibaca setelah adzan selesai.' },
  { id: 'd13', nama: 'Doa Minta Rezeki', emoji: '💰', arab: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ', latin: "All\u0101hummak-fin\u012b bi\u1e25al\u0101lika 'an \u1e25ar\u0101mik", terjemah: 'Ya Allah, cukupkanlah aku dengan rezeki halal-Mu.', faedah: 'Permohonan rezeki yang halal dan berkah.' },
  { id: 'd14', nama: 'Doa Pagi Hari', emoji: '🌅', arab: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ', latin: "A\u1e63ba\u1e25n\u0101 wa a\u1e63ba\u1e25al-mulku lill\u0101hi wal\u1e25amdulill\u0101h", terjemah: 'Kami memasuki pagi dan kerajaan milik Allah.', faedah: 'Dzikir pagi untuk memulai hari dengan mengingat Allah.' },
  { id: 'd15', nama: 'Doa Ketika Hujan', emoji: '🌧️', arab: 'اللَّهُمَّ صَيِّبًا نَافِعًا', latin: "All\u0101humma \u1e63ayyiban n\u0101fi'an", terjemah: 'Ya Allah, jadikanlah hujan yang membawa manfaat.', faedah: 'Agar hujan membawa keberkahan.' },
];

// ---- HADITS PILIHAN (10) ----
window.HADITS_DATA = [
  { no: 1, tema: 'Niat', arab: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ', latin: "Innamal-a'm\u0101lu bin-niyy\u0101t", terjemah: 'Sesungguhnya amalan tergantung pada niatnya.', rawi: 'HR. Bukhari & Muslim', penjelasan: 'Hadits paling penting. Niat yang ikhlas karena Allah menjadi syarat diterimanya setiap amal ibadah.' },
  { no: 2, tema: 'Saudara Muslim', arab: 'الْمُسْلِمُ أَخُو الْمُسْلِمِ لَا يَظْلِمُهُ وَلَا يُسْلِمُهُ', latin: 'Al-muslimu akhul-muslimi l\u0101 ya\u1e93limuhu', terjemah: 'Muslim adalah saudara bagi muslim, tidak menzaliminya.', rawi: 'HR. Bukhari', penjelasan: 'Persaudaraan Islam adalah ikatan yang sangat kuat. Sesama Muslim wajib saling menjaga.' },
  { no: 3, tema: 'Manfaat', arab: 'خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ', latin: "Khairun-n\u0101si anfa'uhum lin-n\u0101s", terjemah: 'Sebaik-baik manusia adalah yang paling bermanfaat bagi orang lain.', rawi: 'HR. Thabrani', penjelasan: 'Islam mendorong umatnya untuk selalu memberikan manfaat kepada sesama.' },
  { no: 4, tema: 'Kebersihan', arab: 'الطَّهَارَةُ شَطْرُ الإِيمَانِ', latin: 'A\u1e6d-\u1e6dah\u0101ratu sya\u1e6drul-im\u0101n', terjemah: 'Kebersihan adalah sebagian dari iman.', rawi: 'HR. Muslim', penjelasan: 'Islam sangat memperhatikan kebersihan lahir dan batin sebagai bagian dari ibadah.' },
  { no: 5, tema: 'Silaturahmi', arab: 'مَنْ أَحَبَّ أَنْ يُبْسَطَ لَهُ فِي رِزْقِهِ فَلْيَصِلْ رَحِمَهُ', latin: 'Man a\u1e25abba an yubsa\u1e6da lah\u016b f\u012b rizqih\u012b falya\u1e63il ra\u1e25imah', terjemah: 'Siapa ingin dilapangkan rezekinya hendaklah menyambung silaturahmi.', rawi: 'HR. Bukhari', penjelasan: 'Silaturahmi melapangkan rezeki dan memanjangkan umur. Jaga hubungan baik selalu.' },
  { no: 6, tema: 'Takwa', arab: 'اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ', latin: 'Ittaqill\u0101ha \u1e25aithum\u0101 kunta', terjemah: 'Bertakwalah kepada Allah di mana pun kamu berada.', rawi: 'HR. Tirmidzi', penjelasan: 'Takwa adalah benteng utama seorang Muslim, harus hadir di mana pun kita berada.' },
  { no: 7, tema: 'Sholat', arab: 'الصَّلَاةُ عِمَادُ الدِّينِ', latin: "A\u1e63-\u1e63al\u0101tu 'im\u0101dud-d\u012bn", terjemah: 'Sholat adalah tiang agama.', rawi: 'HR. Baihaqi', penjelasan: 'Sholat adalah ibadah paling utama setelah syahadah, pembeda Muslim dan kafir.' },
  { no: 8, tema: 'Lisan', arab: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ', latin: "Man k\u0101na yu'minu bill\u0101hi wal-yaumil-\u0101khiri falyaqul khair\u0101 au liya\u1e63mut", terjemah: 'Beriman kepada Allah? Berkata baik atau diam.', rawi: 'HR. Bukhari & Muslim', penjelasan: 'Lisan adalah anggota tubuh paling berbahaya. Diam lebih baik dari kata tidak bermanfaat.' },
  { no: 9, tema: 'Sedekah', arab: 'الصَّدَقَةُ تُطْفِئُ الْخَطِيئَةَ', latin: "A\u1e63-\u1e63adaqatu tu\u1e6dfi'ul-kha\u1e6d\u012b'ah", terjemah: 'Sedekah dapat menghapus dosa.', rawi: 'HR. Tirmidzi', penjelasan: 'Sedekah memiliki keutamaan luar biasa: menghapus dosa dan melindungi dari bencana.' },
  { no: 10, tema: 'Sabar', arab: 'وَمَا أُعْطِيَ أَحَدٌ عَطَاءً خَيْرًا وَأَوْسَعَ مِنَ الصَّبْرِ', latin: "Wa m\u0101 u'\u1e6diya a\u1e25adun 'a\u1e6d\u0101'an khair\u0101 minas-\u1e63abr", terjemah: 'Tidak ada pemberian yang lebih baik selain kesabaran.', rawi: 'HR. Bukhari & Muslim', penjelasan: 'Sabar adalah akhlak paling mulia. Orang sabar mendapat pahala tanpa batas dari Allah.' },
];

// ---- KISAH NABI ----
window.KISAH_NABI = [
  { nama: 'Nabi Adam AS', emoji: '🌱', gelar: 'Manusia Pertama', kisah: 'Nabi Adam AS adalah manusia pertama yang diciptakan Allah dari tanah. Allah menciptakannya dengan tangan-Nya langsung dan meniupkan roh. Para malaikat diperintahkan bersujud kepada Adam sebagai penghormatan, kecuali iblis yang sombong.\n\nAllah menempatkan Adam dan Hawa di surga. Namun iblis menggoda keduanya hingga memakan buah terlarang. Mereka pun diturunkan ke bumi.\n\nDi bumi, Adam dan Hawa bertobat dengan sungguh-sungguh. Allah menerima tobat mereka. Adam kemudian menjadi khalifah pertama di bumi.\n\n✨ Hikmah: Tobat yang sungguh-sungguh selalu diterima Allah.' },
  { nama: 'Nabi Ibrahim AS', emoji: '🔥', gelar: 'Khalilullah (Kekasih Allah)', kisah: "Nabi Ibrahim AS mempertanyakan kesalahan penyembahan berhala sejak muda. Beliau menghancurkan berhala-berhala dan mengakibatkan murka Raja Namrud. Ibrahim dilempar ke api yang besar, namun atas perintah Allah, api menjadi dingin dan sejuk.\n\nBersama putranya Ismail, Nabi Ibrahim membangun Ka'bah yang menjadi kiblat umat Islam. Beliau diuji dengan perintah menyembelih putranya, namun karena keimanannya Allah menggantinya dengan seekor domba.\n\n✨ Hikmah: Iman yang teguh mampu melewati ujian seberat apapun." },
  { nama: 'Nabi Musa AS', emoji: '🌊', gelar: 'Kalimullah (Yang Bicara dengan Allah)', kisah: "Nabi Musa AS lahir di Mesir saat Firaun memerintahkan pembunuhan bayi laki-laki Israel. Ibu Musa menghanyutkannya di sungai Nil dan ditemukan keluarga Firaun.\n\nAllah mengutus Musa ke Firaun yang menolak dengan sombong. Ketika dikejar di tepi Laut Merah, Musa memukul laut dengan tongkatnya dan laut terbelah. Bani Israel selamat, Firaun tenggelam.\n\n✨ Hikmah: Kebenaran selalu mengalahkan kezaliman. Allah selalu bersama orang beriman." },
  { nama: 'Nabi Yusuf AS', emoji: '👑', gelar: 'Nabi yang Tampan', kisah: "Nabi Yusuf AS dibuang saudara-saudaranya ke dalam sumur karena iri. Beliau dibeli sebagai budak di Mesir. Di rumah tuannya, Yusuf diuji oleh istri tuannya yang mencoba menggodanya. Yusuf menolak tegas dan dipenjara.\n\nDi penjara, Yusuf menafsirkan mimpi Firaun tentang 7 tahun kemakmuran dan 7 tahun paceklik. Ia pun diangkat menjadi menteri pangan Mesir.\n\nAkhirnya saudara-saudaranya datang dan Yusuf memaafkan mereka.\n\n✨ Hikmah: Menjaga diri dari godaan dosa adalah kunci kemuliaan. Sabar berbuah manis." },
  { nama: 'Nabi Muhammad SAW', emoji: '🌙', gelar: 'Khatamul Anbiya (Penutup Nabi)', kisah: "Nabi Muhammad SAW lahir di Mekah, 12 Rabiul Awal tahun Gajah (570 M). Pada usia 40 tahun, menerima wahyu pertama di Gua Hira: 'Iqra!' (Bacalah!). Istri beliau Khadijah adalah orang pertama masuk Islam.\n\nDakwah di Mekah penuh rintangan. Setelah 13 tahun, beliau hijrah ke Madinah dan membangun masyarakat Islam yang kuat.\n\nBeliau wafat 12 Rabiul Awal 11H setelah menunaikan Haji Wada', meninggalkan Al-Quran dan Sunnah sebagai warisan abadi.\n\n✨ Hikmah: Nabi Muhammad SAW adalah teladan terbaik dalam segala aspek kehidupan." },
  { nama: 'Nabi Isa AS', emoji: '✨', gelar: 'Ruhullah (Roh dari Allah)', kisah: "Nabi Isa AS lahir secara mukjizat dari Maryam binti Imran tanpa ayah. Mukjizatnya: menyembuhkan orang buta, penyakit kusta, menghidupkan orang mati dengan izin Allah.\n\nKetika orang-orang kafir bermaksud menyalibnya, Allah menyelamatkan Nabi Isa dengan mengangkatnya ke langit. Wajahnya diserupakan kepada orang lain.\n\n✨ Hikmah: Nabi Isa adalah bukti kekuasaan Allah yang tak terbatas. Beliau akan turun kembali di akhir zaman." },
];

// ---- SAHABAT NABI ----
window.SAHABAT_NABI = [
  { nama: 'Abu Bakar Ash-Shiddiq RA', gelar: 'As-Shiddiq · Khalifah Pertama', emoji: '⭐', bio: "Abu Bakar adalah sahabat paling utama Rasulullah SAW. Mendapat gelar 'As-Shiddiq' karena membenarkan Isra' Mi'raj tanpa ragu. Mendampingi Nabi hijrah, bersembunyi di Gua Tsur.\n\nSebagai khalifah pertama, memerangi pembangkang zakat dan menghimpun mushaf Al-Quran.\n\n💫 Sifat mulia: Dermawan (menyumbangkan seluruh hartanya), lembut, bijaksana." },
  { nama: 'Umar bin Khattab RA', gelar: 'Al-Faruq · Khalifah Kedua', emoji: '⚔️', bio: "Umar awalnya musuh Islam yang keras. Tersentuh Al-Quran saat mendengar adiknya membaca, lalu masuk Islam. Keislamannya memberi kekuatan besar bagi kaum Muslim.\n\nSebagai khalifah kedua, terkenal adil, tegas, dan sederhana. Islam menyebar ke Persia, Syam, Mesir, dan Irak.\n\n💫 Sifat mulia: Adil, tegas dalam kebenaran, sederhana, memperhatikan rakyat kecil." },
  { nama: 'Utsman bin Affan RA', gelar: 'Dzun Nurain · Khalifah Ketiga', emoji: '📖', bio: "Utsman mendapat gelar 'Dzun Nurain' (Pemilik Dua Cahaya) karena menikahi dua putri Rasulullah SAW.\n\nPrestasi terbesar: pembukuan Al-Quran dalam Mushaf Utsmani yang menjadi standar hingga kini. Sangat dermawan, membeli sumur untuk diwakafkan kepada kaum Muslim.\n\n💫 Sifat mulia: Sangat dermawan, pemalu, lembut hati, mencintai Al-Quran." },
  { nama: 'Ali bin Abi Thalib RA', gelar: "Karramallahu Wajhah · Khalifah Keempat", emoji: '🦁', bio: "Ali adalah sepupu sekaligus menantu Rasulullah SAW, suami Fatimah Az-Zahra. Masuk Islam saat masih kanak-kanak.\n\nDijuluki 'Pintu Ilmu' — Rasulullah bersabda: 'Aku adalah kota ilmu dan Ali adalah pintunya.'\n\nAli syahid saat hendak sholat Subuh, dibunuh dengan pedang beracun. Menjelang wafat berpesan agar si pembunuh diperlakukan adil.\n\n💫 Sifat mulia: Sangat cerdas, berani, adil, dan zuhud." },
  { nama: 'Bilal bin Rabbah RA', gelar: 'Muadzin Pertama Islam', emoji: '📢', bio: "Bilal adalah budak berkulit hitam dari Habasyah. Ketika masuk Islam, disiksa oleh tuannya dengan ditindih batu panas. Bilal terus berteriak 'Ahad...Ahad...'\n\nAbu Bakar membeli kemerdekaan Bilal. Rasulullah memilih Bilal sebagai muadzin pertama karena suaranya yang merdu.\n\nSaat Fathu Makkah, Bilal naik ke atas Ka'bah dan mengumandangkan adzan — momen bersejarah yang sangat emosional.\n\n💫 Sifat mulia: Tabah dalam siksaan, tulus dalam keimanan." },
  { nama: 'Khadijah binti Khuwailid RA', gelar: 'Ummul Mukminin Pertama', emoji: '💎', bio: "Khadijah adalah wanita paling mulia dalam Islam. Seorang janda pengusaha sukses dan terhormat di Mekah yang meminang Muhammad SAW.\n\nKhadijah adalah orang pertama yang masuk Islam dan membenarkan wahyu. Beliau mengorbankan seluruh hartanya untuk perjuangan Islam.\n\nRasulullah selalu mengenang Khadijah bahkan setelah beliau wafat.\n\n💫 Sifat mulia: Setia, cerdas, dermawan, sandaran Rasulullah di masa sulit." },
];

// ---- QUIZ DATA (15 Soal) ----
window.QUIZ_DATA = [
  { q: 'Siapakah nabi pertama dalam Islam?', options: ['Nabi Muhammad SAW', 'Nabi Adam AS', 'Nabi Ibrahim AS', 'Nabi Nuh AS'], jawaban: 1 },
  { q: 'Berapa jumlah rukun Islam?', options: ['3', '4', '5', '6'], jawaban: 2 },
  { q: 'Berapa jumlah rukun iman?', options: ['4', '5', '6', '7'], jawaban: 2 },
  { q: "Apa arti 'Assalamu'alaikum'?", options: ['Selamat pagi', 'Semoga keselamatan atasmu', 'Terima kasih', 'Sampai jumpa'], jawaban: 1 },
  { q: 'Kitab suci agama Islam adalah?', options: ['Taurat', 'Injil', 'Zabur', 'Al-Quran'], jawaban: 3 },
  { q: 'Sholat wajib dalam sehari ada berapa kali?', options: ['3', '4', '5', '6'], jawaban: 2 },
  { q: "Sholat apa yang dilakukan pada hari Jum'at?", options: ['Sholat Idul Fitri', "Sholat Jum'at", 'Sholat Tarawih', 'Sholat Tahajud'], jawaban: 1 },
  { q: 'Bulan apakah umat Islam berpuasa?', options: ['Syawal', 'Rajab', 'Ramadhan', 'Dzulhijjah'], jawaban: 2 },
  { q: 'Apa yang dibaca saat mulai makan?', options: ['Alhamdulillah', 'Bismillah', 'Subhanallah', 'Allahu Akbar'], jawaban: 1 },
  { q: 'Nabi Muhammad SAW lahir di kota?', options: ['Madinah', 'Mekah', 'Yerusalem', 'Baghdad'], jawaban: 1 },
  { q: 'Tempat ibadah umat Islam disebut?', options: ['Gereja', 'Pura', 'Masjid', 'Wihara'], jawaban: 2 },
  { q: 'Kiblat umat Islam menghadap ke?', options: ['Madinah', 'Yerusalem', "Ka'bah di Mekah", 'Mesir'], jawaban: 2 },
  { q: "Siapa sahabat Nabi yang mendapat gelar 'As-Shiddiq'?", options: ['Umar bin Khattab', 'Utsman bin Affan', 'Ali bin Abi Thalib', 'Abu Bakar'], jawaban: 3 },
  { q: 'Zakat fitrah wajib dikeluarkan pada?', options: ['Awal Ramadhan', 'Pertengahan Ramadhan', 'Sebelum Idul Fitri', 'Sesudah Idul Adha'], jawaban: 2 },
  { q: 'Surat terpendek dalam Al-Quran adalah?', options: ['Al-Ikhlas', 'Al-Kautsar', 'Al-Asr', 'An-Nasr'], jawaban: 1 },
];

// ---- IQRO DATA ----
// ---- IQRO DATA ----
window.IQRO_DATA = {
  1: {
    judul: "Iqro' 1 - Pengenalan Huruf Hijaiyah Tunggal", deskripsi: 'Belajar membaca huruf hijaiyah berharakat fathah (bacaan A) secara terpisah.', halaman: [
      { huruf: ['أَ', 'بَ', 'تَ', 'ثَ'], keterangan: 'Alif, Ba, Ta, Tsa' },
      { huruf: ['جَ', 'حَ', 'خَ', 'دَ', 'ذَ'], keterangan: 'Jim, Ha, Kha, Dal, Dzal' },
      { huruf: ['رَ', 'زَ', 'سَ', 'شَ', 'صَ'], keterangan: 'Ra, Zai, Sin, Syin, Shad' },
      { huruf: ['ضَ', 'طَ', 'ظَ', 'عَ', 'غَ'], keterangan: 'Dhad, Tha, Zha, Ain, Ghain' },
      { huruf: ['فَ', 'قَ', 'كَ', 'لَ', 'مَ'], keterangan: 'Fa, Qaf, Kaf, Lam, Mim' },
      { huruf: ['نَ', 'وَ', 'هَ', 'يَ'], keterangan: 'Nun, Waw, Ha, Ya' },
      { huruf: ['أَ بَ تَ', 'ثَ جَ حَ', 'خَ دَ ذَ'], keterangan: 'Latihan merangkai 3 huruf' }
    ]
  },
  2: {
    judul: "Iqro' 2 - Huruf Bersambung & Harakat Lanjutan", deskripsi: 'Mengenal bentuk huruf bersambung dan harakat Kasrah (I) & Dhammah (U).', halaman: [
      { huruf: ['بَـ', 'ـبـ', 'ـب', 'ب'], keterangan: 'Perubahan bentuk huruf Ba' },
      { huruf: ['سَـ', 'ـسـ', 'ـس', 'س'], keterangan: 'Perubahan bentuk huruf Sin' },
      { huruf: ['أِ', 'بِ', 'تِ', 'ثِ', 'جِ'], keterangan: 'Harakat Kasrah (I)' },
      { huruf: ['أُ', 'بُ', 'تُ', 'ثُ', 'جُ'], keterangan: 'Harakat Dhammah (U)' },
      { huruf: ['كُتِبَ', 'قُرِئَ', 'سُئِلَ'], keterangan: 'Latihan 3 harakat' },
    ]
  },
  3: {
    judul: "Iqro' 3 - Fathah Panjang & Kasrah Panjang", deskripsi: 'Mengenal huruf Mad (bacaan panjang).', halaman: [
      { huruf: ['بَا', 'تَا', 'ثَا', 'جَا'], keterangan: 'Mad Fathah (Panjang A)' },
      { huruf: ['بِي', 'تِي', 'ثِي', 'جِي'], keterangan: 'Mad Kasrah (Panjang I)' },
      { huruf: ['بُو', 'تُو', 'ثُو', 'جُو'], keterangan: 'Mad Dhammah (Panjang U)' },
      { huruf: ['قَالُوا', 'كَانُوا', 'آمَنُوا'], keterangan: 'Latihan Mad thabi\'i' },
    ]
  },
  4: {
    judul: "Iqro' 4 - Tanwin & Huruf Mati (Sukun)", deskripsi: 'Mengenal bacaan Tanwin (an, in, un) dan huruf Sukun.', halaman: [
      { huruf: ['أً', 'أٍ', 'أٌ', 'بً', 'بٍ', 'بٌ'], keterangan: 'Fathatain, Kasratain, Dhammatain' },
      { huruf: ['أَبْ', 'أَتْ', 'أَثْ', 'أَجْ'], keterangan: 'Pengenalan Sukun (Huruf Mati)' },
      { huruf: ['مَسْجِدٌ', 'مَكْتَبٌ', 'مُسْلِمٌ'], keterangan: 'Latihan kata dengan sukun & tanwin' },
      { huruf: ['وَالْفَجْرِ', 'وَاللَّيْلِ', 'وَالضُّحَى'], keterangan: 'Alif Lam Qamariyah & Syamsiyah' },
    ]
  },
  5: {
    judul: "Iqro' 5 - Tasydid, Waqaf & Tajwid Dasar", deskripsi: 'Mengenal Tasydid (huruf ganda) dan aturan Waqaf (berhenti).', halaman: [
      { huruf: ['أَبَّ', 'أَتَّ', 'أَجَّ', 'أَدَّ'], keterangan: 'Tasydid (Huruf Ditekan/Ganda)' },
      { huruf: ['إِيَّاكَ', 'مُحَمَّدٌ', 'رَبِّ'], keterangan: 'Latihan kata dengan Tasydid' },
      { huruf: ['نُوْنْ', 'مِيْمْ', 'قَلْقَلَةٌ'], keterangan: 'Cara membaca saat Waqaf (berhenti)' },
      { huruf: ['مِنْ بَعْدِ', 'مِنْ قَبْلِ', 'أَنْعَمْتَ'], keterangan: 'Latihan dengung (Ghunnah, Ikhfa, Idzhar)' },
    ]
  },
  6: {
    judul: "Iqro' 6 - Membaca Al-Qur'an Langsung", deskripsi: 'Latihan membaca ayat-ayat Al-Quran dengan tajwid yang benar.', halaman: [
      { huruf: ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'], keterangan: 'Basmalah lengkap' },
      { huruf: ['الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ'], keterangan: 'Al-Fatihah ayat 2' },
      { huruf: ['إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ'], keterangan: 'Al-Kautsar ayat 1' },
      { huruf: ['قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ'], keterangan: 'Al-Ikhlas ayat 1-2' },
      { huruf: ['وَمَا يُدْرِيكَ لَعَلَّ السَّاعَةَ تَكُونُ قَرِيبًا'], keterangan: 'Ayat panjang campuran tajwid' },
      { huruf: ['يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ'], keterangan: 'Latihan bacaan panjang dan dengung' }
    ]
  },
};

console.log('✅ Data.js loaded — Istiqomah Digital v2.0');
