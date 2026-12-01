/* Ruang Belajar — Bangun Ruang
   LMS demo: materi, video, kuis, absensi, game. Tanpa dependensi. */
(() => {
  "use strict";

  const KEY = "lms-br-v1";
  const SESSION_MS = 90 * 1000; // kode absensi berganti tiap 90 detik
  const PASS_RATE = 70;

  /* ---------------- data ---------------- */
  const SHAPES = [
    {
      id: "kubus", name: "Kubus", tag: "6 sisi persegi",
      desc: "Semua rusuknya sama panjang dan keenam sisinya persegi yang kongruen.",
      formulas: [
        ["Volume", "V = s³"],
        ["Luas permukaan", "Lp = 6s²"],
        ["Diagonal ruang", "d = s√3"]
      ],
      example: { q: "Kubus dengan rusuk 5 cm. Hitung volume dan luas permukaannya.", a: "V = 5³ = 125 cm³. Lp = 6 × 5² = 150 cm²." },
      calc: {
        fields: [["s", "Rusuk (cm)"]],
        run: v => [
          ["Volume", `${fmt(v.s ** 3)} cm³`],
          ["Luas permukaan", `${fmt(6 * v.s ** 2)} cm²`]
        ]
      }
    },
    {
      id: "balok", name: "Balok", tag: "3 pasang sisi",
      desc: "Sisi-sisi yang berhadapan sama dan sejajar; terdiri dari tiga pasang persegi panjang.",
      formulas: [
        ["Volume", "V = p × l × t"],
        ["Luas permukaan", "Lp = 2(pl + pt + lt)"]
      ],
      example: { q: "Balok berukuran 8 cm × 5 cm × 4 cm. Hitung volume dan luas permukaannya.", a: "V = 8 × 5 × 4 = 160 cm³. Lp = 2(40 + 32 + 20) = 184 cm²." },
      calc: {
        fields: [["p", "Panjang (cm)"], ["l", "Lebar (cm)"], ["t", "Tinggi (cm)"]],
        run: v => [
          ["Volume", `${fmt(v.p * v.l * v.t)} cm³`],
          ["Luas permukaan", `${fmt(2 * (v.p * v.l + v.p * v.t + v.l * v.t))} cm²`]
        ]
      }
    },
    {
      id: "prisma", name: "Prisma", tag: "alas & atap sama",
      desc: "Dua alas kongruen yang sejajar, dihubungkan sisi-sisi tegak berbentuk persegi panjang.",
      formulas: [
        ["Volume", "V = La × t"],
        ["Luas permukaan", "Lp = 2La + Ka × t"]
      ],
      example: { q: "Prisma segitiga dengan luas alas 12 cm² dan tinggi 10 cm. Berapa volumenya?", a: "V = 12 × 10 = 120 cm³." },
      calc: {
        fields: [["la", "Luas alas (cm²)"], ["ka", "Keliling alas (cm)"], ["t", "Tinggi prisma (cm)"]],
        run: v => [
          ["Volume", `${fmt(v.la * v.t)} cm³`],
          ["Luas permukaan", `${fmt(2 * v.la + v.ka * v.t)} cm²`]
        ]
      }
    },
    {
      id: "limas", name: "Limas", tag: "puncak tunggal",
      desc: "Alas berbentuk poligon dengan sisi-sisi tegak berbentuk segitiga yang bertemu di satu titik puncak.",
      formulas: [
        ["Volume", "V = ⅓ × La × t"],
        ["Luas permukaan", "Lp = La + jumlah luas sisi tegak"]
      ],
      example: { q: "Limas persegi dengan sisi alas 10 cm dan tinggi 12 cm. Berapa volumenya?", a: "La = 100 cm². V = ⅓ × 100 × 12 = 400 cm³." },
      calc: {
        fields: [["la", "Luas alas (cm²)"], ["t", "Tinggi limas (cm)"], ["st", "Jumlah luas sisi tegak (cm²)"]],
        run: v => [
          ["Volume", `${fmt(v.la * v.t / 3)} cm³`],
          ["Luas permukaan", `${fmt(v.la + v.st)} cm²`]
        ]
      }
    },
    {
      id: "tabung", name: "Tabung", tag: "2 lingkaran sejajar",
      desc: "Dua lingkaran sejajar sebagai alas dan atap, dihubungkan selimut lengkung.",
      formulas: [
        ["Volume", "V = πr²t"],
        ["Luas permukaan", "Lp = 2πr(r + t)"]
      ],
      example: { q: "Tabung berjari-jari 7 cm dan tinggi 10 cm (π = 22/7).", a: "V = 22/7 × 49 × 10 = 1.540 cm³. Lp = 2 × 22/7 × 7 × 17 = 748 cm²." },
      calc: {
        fields: [["r", "Jari-jari (cm)"], ["t", "Tinggi (cm)"]],
        run: v => [
          ["Volume", `${fmt(Math.PI * v.r ** 2 * v.t)} cm³`],
          ["Luas permukaan", `${fmt(2 * Math.PI * v.r * (v.r + v.t))} cm²`]
        ]
      }
    },
    {
      id: "kerucut", name: "Kerucut", tag: "alas lingkaran",
      desc: "Alas lingkaran dengan selimut yang mengerucut ke satu titik puncak.",
      formulas: [
        ["Volume", "V = ⅓πr²t"],
        ["Luas permukaan", "Lp = πr(r + s)"],
        ["Garis pelukis", "s = √(r² + t²)"]
      ],
      example: { q: "Kerucut dengan r = 3 cm dan t = 4 cm (π = 3,14).", a: "s = √(9 + 16) = 5 cm. V = ⅓ × 3,14 × 9 × 4 = 37,68 cm³. Lp = 3,14 × 3 × 8 = 75,36 cm²." },
      calc: {
        fields: [["r", "Jari-jari (cm)"], ["t", "Tinggi (cm)"]],
        run: v => {
          const s = Math.hypot(v.r, v.t);
          return [
            ["Garis pelukis", `${fmt(s)} cm`],
            ["Volume", `${fmt(Math.PI * v.r ** 2 * v.t / 3)} cm³`],
            ["Luas permukaan", `${fmt(Math.PI * v.r * (v.r + s))} cm²`]
          ];
        }
      }
    },
    {
      id: "bola", name: "Bola", tag: "tanpa rusuk",
      desc: "Bangun ruang tanpa sisi datar dan tanpa rusuk; semua titik pada permukaan berjarak sama dari pusat.",
      formulas: [
        ["Volume", "V = 4/3 πr³"],
        ["Luas permukaan", "Lp = 4πr²"]
      ],
      example: { q: "Bola berjari-jari 10 cm (π = 3,14).", a: "V = 4/3 × 3,14 × 1.000 = 4.186,67 cm³. Lp = 4 × 3,14 × 100 = 1.256 cm²." },
      calc: {
        fields: [["r", "Jari-jari (cm)"]],
        run: v => [
          ["Volume", `${fmt(4 / 3 * Math.PI * v.r ** 3)} cm³`],
          ["Luas permukaan", `${fmt(4 * Math.PI * v.r ** 2)} cm²`]
        ]
      }
    }
  ];

  const VIDEOS = [
    { id: "WEMpM4PDYC0", title: "Mengenal Bangun Ruang Kubus", desc: "Unsur-unsur kubus: sisi, rusuk, dan titik sudut." },
    { id: "RZUnF70ejOU", title: "Bangun Ruang Sisi Lengkung", desc: "Tabung, kerucut, dan bola untuk jenjang SMP." },
    { id: "Dl2ZKxNUcO4", title: "Luas Permukaan Kubus, Balok, dan Prisma", desc: "Konsep luas permukaan dengan contoh soal." },
    { id: "-JI3QOZOPbs", title: "Cara Menentukan Volume Kerucut", desc: "Langkah menghitung volume kerucut." }
  ];

  const QUIZ_BANK = {
    datar: [
      { q: "Kubus memiliki rusuk 6 cm. Berapa volumenya?", o: ["36 cm³", "144 cm³", "216 cm³", "432 cm³"], a: 2, why: "V = s³ = 6 × 6 × 6 = 216 cm³." },
      { q: "Balok berukuran 8 cm × 5 cm × 4 cm. Berapa volumenya?", o: ["17 cm³", "80 cm³", "160 cm³", "320 cm³"], a: 2, why: "V = p × l × t = 8 × 5 × 4 = 160 cm³." },
      { q: "Luas permukaan kubus dengan rusuk 5 cm adalah …", o: ["25 cm²", "100 cm²", "125 cm²", "150 cm²"], a: 3, why: "Lp = 6s² = 6 × 25 = 150 cm²." },
      { q: "Limas persegi dengan sisi alas 10 cm dan tinggi 12 cm. Volumenya …", o: ["120 cm³", "400 cm³", "600 cm³", "1.200 cm³"], a: 1, why: "La = 10 × 10 = 100 cm². V = ⅓ × 100 × 12 = 400 cm³." },
      { q: "Prisma segitiga: luas alas 12 cm² dan tinggi prisma 10 cm. Volumenya …", o: ["60 cm³", "120 cm³", "240 cm³", "480 cm³"], a: 1, why: "V = La × t = 12 × 10 = 120 cm³." },
      { q: "Luas permukaan balok 8 cm × 5 cm × 4 cm adalah …", o: ["92 cm²", "160 cm²", "184 cm²", "368 cm²"], a: 2, why: "Lp = 2(40 + 32 + 20) = 184 cm²." }
    ],
    lengkung: [
      { q: "Tabung berjari-jari 7 cm dan tinggi 10 cm (π = 22/7). Volumenya …", o: ["440 cm³", "770 cm³", "1.540 cm³", "3.080 cm³"], a: 2, why: "V = πr²t = 22/7 × 49 × 10 = 1.540 cm³." },
      { q: "Luas permukaan tabung berjari-jari 7 cm dan tinggi 10 cm (π = 22/7) adalah …", o: ["440 cm²", "594 cm²", "748 cm²", "1.540 cm²"], a: 2, why: "Lp = 2πr(r + t) = 2 × 22/7 × 7 × 17 = 748 cm²." },
      { q: "Kerucut dengan r = 6 cm dan t = 8 cm (π = 3,14). Volumenya …", o: ["150,72 cm³", "301,44 cm³", "452,16 cm³", "904,32 cm³"], a: 1, why: "V = ⅓πr²t = ⅓ × 3,14 × 36 × 8 = 301,44 cm³." },
      { q: "Luas permukaan bola berjari-jari 3 cm (π = 3,14) adalah …", o: ["28,26 cm²", "56,52 cm²", "113,04 cm²", "226,08 cm²"], a: 2, why: "Lp = 4πr² = 4 × 3,14 × 9 = 113,04 cm²." }
    ]
  };

  const STAGES = [
    {
      key: "datar", short: "Sisi datar", weight: 45, quiz: "datar",
      title: "Bangun Ruang Sisi Datar",
      desc: "Kubus, balok, prisma, dan limas: rumus volume dan luas permukaan.",
      shapes: ["kubus", "balok", "prisma", "limas"]
    },
    {
      key: "lengkung", short: "Sisi lengkung", weight: 35, quiz: "lengkung",
      title: "Bangun Ruang Sisi Lengkung",
      desc: "Tabung, kerucut, dan bola: rumus volume dan luas permukaan.",
      shapes: ["tabung", "kerucut", "bola"]
    },
    {
      key: "tantangan", short: "Tantangan", weight: 20, quiz: null,
      title: "Tantangan Rumus",
      desc: "Cocokkan bangun ruang dengan rumus volume dalam permainan berwaktu.",
      shapes: []
    }
  ];

  const PAIRS = [
    { id: "kubus", name: "Kubus", formula: "V = s³" },
    { id: "balok", name: "Balok", formula: "V = p × l × t" },
    { id: "tabung", name: "Tabung", formula: "V = πr²t" },
    { id: "kerucut", name: "Kerucut", formula: "V = ⅓πr²t" },
    { id: "limas", name: "Limas", formula: "V = ⅓ × La × t" },
    { id: "bola", name: "Bola", formula: "V = 4/3 πr³" }
  ];

  /* ---------------- helpers ---------------- */
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => (Math.round(n * 100) / 100).toLocaleString("id-ID", { maximumFractionDigits: 2 });
  const pad2 = n => String(n).padStart(2, "0");
  const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const DEFAULT = () => ({
    profile: null,
    xp: 0,
    read: [],
    stageQuiz: { datar: { best: 0, attempts: 0 }, lengkung: { best: 0, attempts: 0 } },
    game: { best: 0 },
    attendance: [],
    demoUnlock: false
  });

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return DEFAULT();
      return Object.assign(DEFAULT(), JSON.parse(raw));
    } catch { return DEFAULT(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* mode privat */ }
  }

  const state = load();
  let timers = [];
  function clearTimers() { timers.forEach(clearInterval); timers = []; }
  function every(fn, ms) { fn(); timers.push(setInterval(fn, ms)); }

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2400);
  }

  const badgeOf = () => state.xp >= 120 ? "Master Bangun Ruang" : state.xp >= 50 ? "Detektif Rumus" : "Penjelajah Baru";

  function addXp(n) {
    if (n <= 0) return;
    state.xp += n;
    save();
    const chip = $("#xpValue");
    if (chip) chip.textContent = state.xp;
  }

  /* ---------------- model tahapan ---------------- */
  const shapeById = id => SHAPES.find(s => s.id === id);
  const stageOfShape = id => STAGES.find(st => st.shapes.includes(id));
  const quizPassOf = key => Math.ceil(QUIZ_BANK[key].length * PASS_RATE / 100);
  const quizRatioOf = key => Math.min(1, state.stageQuiz[key].best / QUIZ_BANK[key].length);
  const readCountOf = st => st.shapes.filter(id => state.read.includes(id)).length;
  const stageProgress = st => {
    if (st.key === "tantangan") return Math.min(1, state.game.best / (PAIRS.length * 10));
    const material = st.shapes.length ? readCountOf(st) / st.shapes.length : 0;
    return 0.6 * material + 0.4 * quizRatioOf(st.quiz);
  };
  const quizPassed = key => state.stageQuiz[key].best >= quizPassOf(key);
  const stageDone = st => {
    if (st.key === "tantangan") return state.game.best >= 40;
    return readCountOf(st) === st.shapes.length && quizPassed(st.quiz);
  };
  const stageUnlocked = st => {
    if (st.key === "datar") return true;
    if (state.demoUnlock) return true;
    if (st.key === "lengkung") return stageDone(STAGES[0]);
    return state.game.best >= 40 || stageDone(STAGES[1]);
  };
  const overallPct = () => Math.round(STAGES.reduce((n, st) => n + st.weight * stageProgress(st), 0));

  function nextStep() {
    const [s1, s2, s3] = STAGES;
    for (const st of [s1, s2]) {
      if (stageDone(st) || !stageUnlocked(st)) continue;
      const unread = st.shapes.find(id => !state.read.includes(id));
      if (unread) return { label: `Baca materi ${shapeById(unread).name}`, go: "materi", shape: unread };
      return { label: `Kerjakan Kuis ${st.key === "datar" ? "1" : "2"}`, go: "kuis" };
    }
    if (!stageDone(s3)) return { label: "Main Tantangan Rumus", go: "game" };
    return null;
  }

  function stageStatus(st) {
    if (stageDone(st)) return { text: "Selesai", cls: "teal" };
    if (!stageUnlocked(st)) return { text: "Terkunci", cls: "" };
    return { text: "Berjalan", cls: "gold" };
  }

  /* ---------------- illustrations ---------------- */
  const INK = "#111111";
  const SHAPE_ART = {
    kubus: `<svg viewBox="0 0 160 160" role="img" aria-label="Kubus">
      <polygon points="80,78 140,46 140,112 80,144" fill="#6A7BB4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="20,46 80,78 80,144 20,112" fill="#FF71CE" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="80,14 140,46 80,78 20,46" fill="#FFCE5C" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    </svg>`,
    balok: `<svg viewBox="0 0 160 160" role="img" aria-label="Balok">
      <polygon points="60,74 150,54 150,112 60,132" fill="#6A7BB4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="30,44 60,74 60,132 30,102" fill="#FF71CE" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="30,44 120,24 150,54 60,74" fill="#FFCE5C" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    </svg>`,
    prisma: `<svg viewBox="0 0 160 160" role="img" aria-label="Prisma segitiga">
      <polygon points="30,132 118,132 148,110 60,110" fill="#6A7BB4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="74,42 104,20 148,110 118,132" fill="#86CCCA" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="30,132 74,42 118,132" fill="#FF71CE" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    </svg>`,
    limas: `<svg viewBox="0 0 160 160" role="img" aria-label="Limas persegi">
      <polygon points="20,92 80,62 140,92 80,122" fill="#FFCE5C" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="80,14 140,92 80,122" fill="#6A7BB4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="80,14 20,92 80,122" fill="#FF71CE" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    </svg>`,
    tabung: `<svg viewBox="0 0 160 160" role="img" aria-label="Tabung">
      <path d="M34 46v70a46 16 0 0 0 92 0V46z" fill="#6A7BB4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="80" cy="46" rx="46" ry="16" fill="#FFCE5C" stroke="${INK}" stroke-width="4"/>
    </svg>`,
    kerucut: `<svg viewBox="0 0 160 160" role="img" aria-label="Kerucut">
      <ellipse cx="80" cy="122" rx="46" ry="16" fill="#86CCCA" stroke="${INK}" stroke-width="4"/>
      <path d="M80 18 34 122a46 14 0 0 0 92 0z" fill="#FF71CE" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M80 18 34 122a46 14 0 0 0 24 13z" fill="#FFCE5C" opacity=".85"/>
    </svg>`,
    bola: `<svg viewBox="0 0 160 160" role="img" aria-label="Bola">
      <circle cx="80" cy="80" r="56" fill="#4ECDC4" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="80" cy="80" rx="56" ry="20" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="6 6"/>
      <circle cx="62" cy="56" r="16" fill="#FF71CE" stroke="${INK}" stroke-width="4"/>
    </svg>`
  };

  function heroArt() {
    return `<svg viewBox="0 0 260 200" aria-hidden="true">
      <polygon points="120,36 214,84 120,132 26,84" fill="#FFCE5C" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="26,84 120,132 120,196 26,148" fill="#6A7BB4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="120,132 214,84 214,148 120,196" fill="#4ECDC4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="226" cy="38" r="20" fill="#FF6B6B" stroke="${INK}" stroke-width="4"/>
      <polygon points="6,196 46,196 26,160" fill="#86CCCA" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M168 18c10-12 20 2 30-4s20-12 30-2 20 10 30 2" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    </svg>`;
  }

  /* ---------------- shell ---------------- */
  function showLogin() {
    $("#screenLogin").hidden = false;
    $("#appShell").hidden = true;
    $("#loginArt").innerHTML = heroArt();
    const nameInput = $("#inputName");
    nameInput.focus();
  }

  function startApp() {
    $("#screenLogin").hidden = true;
    $("#appShell").hidden = false;
    $("#xpValue").textContent = state.xp;
    $("#avatarInitial").textContent = (state.profile?.name || "?").trim().charAt(0).toUpperCase();
    route();
  }

  const ROUTES = ["beranda", "materi", "video", "kuis", "progres", "absensi", "game"];
  function currentRoute() {
    const h = location.hash.replace("#", "");
    return ROUTES.includes(h) ? h : "beranda";
  }
  function go(r) { location.hash = r; }

  function route() {
    if (!state.profile) { showLogin(); return; }
    clearTimers();
    const r = currentRoute();
    $$(".sidenav a").forEach(a => a.classList.toggle("active", a.dataset.nav === r));
    const view = $("#view");
    if (r === "beranda") renderHome(view);
    else if (r === "materi") renderMateri(view);
    else if (r === "video") renderVideo(view);
    else if (r === "kuis") renderKuis(view);
    else if (r === "progres") renderProgres(view);
    else if (r === "absensi") renderAbsensi(view);
    else renderGame(view);
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }

  /* ---------------- beranda ---------------- */
  function renderHome(view) {
    const p = state.profile;
    const readCount = state.read.length;
    const today = todayKey();
    const present = state.attendance.some(r => r.name === p.name && r.day === today);
    const pct = overallPct();
    const next = nextStep();
    const quizLulus = STAGES.filter(st => st.quiz && quizPassed(st.quiz)).length;
    const nextAttrs = next
      ? `data-go="${next.go}"${next.shape ? ` data-shape="${next.shape}"` : ""}`
      : 'data-go="progres"';

    view.innerHTML = `
      <section class="hero">
        <span class="eyebrow">Selamat datang kembali</span>
        <h2>Halo, ${esc(p.name.split(" ")[0])}.</h2>
        <p>${next ? `Langkah berikutnya: <b>${esc(next.label)}</b>. Progres keseluruhan ${pct}%.` : "Semua tahap selesai — progres 100%. Kuis dan game bisa diulang kapan saja."}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" ${nextAttrs}>${next ? esc(next.label) : "Lihat progres"} <svg><use href="#i-arrow"/></svg></button>
          <button class="btn btn-ghost" data-go="progres">Lihat progres</button>
        </div>
        <div class="hero-art">${heroArt()}</div>
      </section>

      <div class="grid grid-2" style="align-items:start">
        <div class="grid">
          <a class="card feature-card" href="#materi">
            <span class="feature-icon"><svg><use href="#i-book"/></svg></span>
            <h3>Materi Bangun Ruang</h3>
            <p>7 bangun: kubus, balok, prisma, limas, tabung, kerucut, bola — dengan rumus dan kalkulator.</p>
            <span class="feature-meta">${readCount} dari ${SHAPES.length} dibuka <svg><use href="#i-arrow"/></svg></span>
          </a>
          <a class="card feature-card" href="#video">
            <span class="feature-icon t-teal"><svg><use href="#i-play"/></svg></span>
            <h3>Video Edukasi</h3>
            <p>${VIDEOS.length} video pilihan tentang unsur, volume, dan luas permukaan bangun ruang.</p>
            <span class="feature-meta">Tonton sekarang <svg><use href="#i-arrow"/></svg></span>
          </a>
          <a class="card feature-card" href="#kuis">
            <span class="feature-icon t-amber"><svg><use href="#i-quiz"/></svg></span>
            <h3>Kuis</h3>
            <p>Kuis 1 (6 soal) dan Kuis 2 (4 soal), masing-masing dengan pembahasan otomatis.</p>
            <span class="feature-meta">${quizLulus} dari 2 kuis lulus <svg><use href="#i-arrow"/></svg></span>
          </a>
        </div>
        <div class="grid">
          <a class="card feature-card" href="#absensi">
            <span class="feature-icon t-rose"><svg><use href="#i-check"/></svg></span>
            <h3>Absensi</h3>
            <p>Masukkan kode sesi dari guru. Kode berganti tiap 90 detik.</p>
            <span class="feature-meta">${present ? "Sudah hadir hari ini" : "Belum absen hari ini"} <svg><use href="#i-arrow"/></svg></span>
          </a>
          <a class="card feature-card" href="#game">
            <span class="feature-icon"><svg><use href="#i-game"/></svg></span>
            <h3>Game Cocokkan Rumus</h3>
            <p>Pasangkan bangun ruang dengan rumus volume dalam 75 detik.</p>
            <span class="feature-meta">Skor terbaik ${state.game.best} poin <svg><use href="#i-arrow"/></svg></span>
          </a>
          <div class="card progress-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:.6rem">
              <div>
                <span class="eyebrow">Progres keseluruhan</span>
                <div style="font-family:var(--display);font-size:2.1rem;font-weight:800;line-height:1.15">${pct}%</div>
              </div>
              <span class="badge gold"><svg><use href="#i-star"/></svg>${badgeOf()}</span>
            </div>
            ${STAGES.map(st => {
              const sp = Math.round(stageProgress(st) * 100);
              const stt = stageStatus(st);
              return `<div class="progress-row">
                <div class="progress-label"><span>${st.title}</span><b>${sp}%</b></div>
                <div class="bar ${stt.cls}"><i style="width:${sp}%"></i></div>
              </div>`;
            }).join("")}
            <div class="progress-row">
              <div class="progress-label"><span>Absensi hari ini</span><b>${present ? "Hadir" : "Belum"}</b></div>
              <div class="bar t-rose"><i style="width:${present ? 100 : 0}%"></i></div>
            </div>
            <a class="feature-meta" href="#progres" style="margin-top:.2rem">Detail &amp; checklist tahap <svg><use href="#i-arrow"/></svg></a>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- materi ---------------- */
  let currentShape = "kubus";

  function renderMateri(view) {
    if (!SHAPES.some(s => s.id === currentShape)) currentShape = "kubus";
    const shape = SHAPES.find(s => s.id === currentShape);
    let justCompleted = null;
    if (!state.read.includes(shape.id)) {
      state.read.push(shape.id);
      save();
      const stage = stageOfShape(shape.id);
      if (stage && readCountOf(stage) === stage.shapes.length) justCompleted = stage;
    }

    view.innerHTML = `
      <div class="page-head">
        <div>
          <span class="eyebrow">Materi · Matematika</span>
          <h1 class="page-title">Bangun Ruang</h1>
          <p class="page-sub">Pilih bangun, pelajari rumusnya, lalu coba kalkulator cepat.</p>
        </div>
        <span class="badge">${state.read.length}/${SHAPES.length} dibuka</span>
      </div>
      <div class="chip-row" role="tablist" aria-label="Daftar bangun ruang">
        ${SHAPES.map(s => `<button class="chip ${s.id === shape.id ? "active" : ""}" data-shape="${s.id}" role="tab" aria-selected="${s.id === shape.id}">${s.name}${state.read.includes(s.id) ? '<span class="done" aria-hidden="true">✓</span>' : ""}</button>`).join("")}
      </div>
      <div class="materi-layout">
        <aside class="card shape-list" aria-label="Daftar bangun">
          ${STAGES.filter(st => st.shapes.length).map(st => `<div class="shape-group">
            <span class="shape-group-title">${st.short}</span>
            ${st.shapes.map(id => {
              const s = shapeById(id);
              return `<button class="shape-item ${s.id === shape.id ? "active" : ""}" data-shape="${s.id}">
                <span class="shape-thumb" aria-hidden="true">${SHAPE_ART[s.id]}</span>${s.name}
                ${state.read.includes(s.id) ? '<span class="tick" aria-hidden="true">✓</span>' : ""}
              </button>`;
            }).join("")}
          </div>`).join("")}
        </aside>
        <article class="card shape-detail">
          <div class="shape-hero">
            <div>
              <span class="badge">${esc(stageOfShape(shape.id)?.short || "")} · ${esc(shape.tag)}</span>
              <h2>${shape.name}</h2>
              <p>${shape.desc}</p>
            </div>
            <div class="shape-visual">${SHAPE_ART[shape.id]}</div>
          </div>
          <div class="formula-list">
            ${shape.formulas.map(([label, val]) => `<div class="formula-row"><span>${label}</span><code>${val}</code></div>`).join("")}
          </div>
          <div class="example">
            <b>Contoh soal</b>
            <p>${shape.example.q}</p>
            <p><b>Penyelesaian:</b> ${shape.example.a}</p>
          </div>
          <div class="calc">
            <h4><svg style="color:var(--indigo)"><use href="#i-quiz"/></svg> Kalkulator cepat <span class="small muted">(π ≈ 3,14)</span></h4>
            <div class="calc-inputs">
              ${shape.calc.fields.map(([key, label]) => `<label>${label}<input type="number" min="0" step="any" inputmode="decimal" data-calc="${key}" placeholder="0"></label>`).join("")}
            </div>
            <div class="calc-out" id="calcOut"><span class="small muted">Isi angka untuk menghitung.</span></div>
          </div>
        </article>
      </div>`;

    if (justCompleted) {
      toast(`Semua materi ${justCompleted.short.toLowerCase()} dibaca — lanjut Kuis ${justCompleted.key === "datar" ? "1" : "2"}.`);
    }

    $$("[data-calc]").forEach(inp => inp.addEventListener("input", () => recalc(shape)));

    function recalc(s) {
      const vals = {};
      let filled = 0;
      $$("[data-calc]").forEach(inp => {
        const v = parseFloat(inp.value);
        vals[inp.dataset.calc] = v;
        if (Number.isFinite(v) && v >= 0) filled++;
      });
      const out = $("#calcOut");
      if (!out) return;
      if (filled === 0) { out.innerHTML = '<span class="small muted">Isi angka untuk menghitung.</span>'; return; }
      if (filled < s.calc.fields.length) { out.innerHTML = '<span class="small muted">Lengkapi semua angka.</span>'; return; }
      out.innerHTML = s.calc.run(vals).map(([label, val]) => `<span class="calc-pill">${label}: <b>${val}</b></span>`).join("");
    }
    setTimeout(() => { const first = $("[data-calc]"); if (first) first.focus({ preventScroll: true }); }, 50);
  }

  /* ---------------- video ---------------- */
  function renderVideo(view) {
    view.innerHTML = `
      <div class="page-head">
        <div>
          <span class="eyebrow">Video edukasi</span>
          <h1 class="page-title">Tonton dulu, lalu coba</h1>
          <p class="page-sub">Empat video pilihan. Gunakan tombol "Buka di YouTube" jika pemutar tertanam diblokir.</p>
        </div>
      </div>
      <div class="video-grid">
        ${VIDEOS.map(v => `<article class="card video-card">
          <div class="video-frame">
            <iframe src="https://www.youtube-nocookie.com/embed/${v.id}?rel=0" title="${esc(v.title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>
          <div class="video-body">
            <h3>${esc(v.title)}</h3>
            <p>${esc(v.desc)}</p>
            <a href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener">Buka di YouTube <svg><use href="#i-arrow"/></svg></a>
          </div>
        </article>`).join("")}
      </div>
      <p class="video-note"><svg style="color:var(--amber);flex:none"><use href="#i-star"/></svg> Video berasal dari kanal YouTube pihak ketiga; video dibuka langsung dari YouTube.</p>`;
  }

  /* ---------------- kuis ---------------- */
  let quiz = null; // { i, answers, locked }
  let quizDone = null; // { correct, awarded }

  function renderKuis(view) {
    clearTimers();
    if (quizDone) return renderQuizResult(view);
    if (quiz) return renderQuizQuestion(view);
    return renderQuizIntro(view);
  }

  const quizStage = key => STAGES.find(st => st.quiz === key);

  function renderQuizIntro(view) {
    view.innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Kuis</span><h1 class="page-title">Dua kuis, dua tahap</h1>
        <p class="page-sub">Kuis terbuka setelah semua materi tahapnya dibaca. Nilai lulus minimal ${PASS_RATE}%.</p></div>
        <span class="badge">${STAGES.filter(st => st.quiz && quizPassed(st.quiz)).length}/2 lulus</span>
      </div>
      <div class="quiz-shell">
        <div class="grid">
          ${STAGES.filter(st => st.quiz).map(st => {
            const key = st.quiz;
            const bank = QUIZ_BANK[key];
            const best = state.stageQuiz[key].best;
            const pass = quizPassOf(key);
            const open = stageUnlocked(st);
            const done = quizPassed(key);
            return `<article class="card quiz-stage ${open ? "" : "is-locked"}">
              <div class="stage-head">
                <span class="badge">${st.title}</span>
                <span class="badge ${done ? "teal" : open ? "gold" : ""}">${done ? "Lulus" : open ? "Tersedia" : "Terkunci"}</span>
              </div>
              <p class="muted small">${bank.length} soal · nilai lulus ${pass}/${bank.length} · nilai terbaik ${best}/${bank.length}</p>
              <div class="bar ${done ? "t-teal" : ""}"><i style="width:${Math.round(best / bank.length * 100)}%"></i></div>
              <p class="note">${open ? "Pembahasan muncul setelah menjawab tiap soal." : "Selesaikan materi dan kuis tahap sebelumnya, atau aktifkan mode simulasi di halaman Progres."}</p>
              <button class="btn ${open ? "btn-primary" : "btn-ghost"} btn-sm" data-quiz-start="${key}" ${open ? "" : "disabled"}>${done ? "Ulangi kuis" : "Mulai kuis"} <svg><use href="#i-arrow"/></svg></button>
            </article>`;
          }).join("")}
        </div>
      </div>`;
  }

  function renderQuizQuestion(view) {
    const bank = QUIZ_BANK[quiz.key];
    const q = bank[quiz.i];
    const answered = quiz.answers[quiz.i] !== undefined;
    const chosen = quiz.answers[quiz.i];
    const last = quiz.i === bank.length - 1;
    view.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-top">
          <span class="badge">${quizStage(quiz.key).short} · soal ${quiz.i + 1}/${bank.length}</span>
          <div class="quiz-progress"><i style="width:${quiz.i / bank.length * 100}%"></i></div>
          <span class="small muted">${quiz.answers.filter(a => a !== undefined).length} dijawab</span>
        </div>
        <div class="card question-card">
          <span class="question-kicker">Pilihan ganda</span>
          <h2>${esc(q.q)}</h2>
          <div class="options">
            ${q.o.map((opt, idx) => {
              let cls = "option";
              if (answered) {
                if (idx === q.a) cls += " correct";
                else if (idx === chosen) cls += " wrong";
              }
              return `<button class="${cls}" data-option="${idx}" ${answered ? "disabled" : ""}>
                <span class="key">${String.fromCharCode(65 + idx)}</span>${esc(opt)}
              </button>`;
            }).join("")}
          </div>
          ${answered ? `<div class="feedback ${chosen === q.a ? "ok" : "no"}"><svg style="flex:none"><use href="#${chosen === q.a ? "i-check" : "i-quiz"}"/></svg><span><b>${chosen === q.a ? "Benar!" : "Belum tepat."}</b>${esc(q.why)}</span></div>` : ""}
          <div class="quiz-actions">
            ${answered ? `<button class="btn btn-primary" data-quiz-next>${last ? "Lihat hasil" : "Soal berikutnya"} <svg><use href="#i-arrow"/></svg></button>` : ""}
          </div>
        </div>
      </div>`;
  }

  function finishQuiz() {
    const key = quiz.key;
    const bank = QUIZ_BANK[key];
    const correct = quiz.answers.reduce((n, a, i) => n + (a === bank[i].a ? 1 : 0), 0);
    const record = state.stageQuiz[key];
    const prevBest = record.best;
    record.attempts += 1;
    let awarded = 0;
    if (correct > prevBest) {
      record.best = correct;
      awarded = (correct - prevBest) * 5;
      addXp(awarded);
    }
    save();
    const passed = correct >= quizPassOf(key);
    quizDone = { key, correct, awarded, answers: quiz.answers.slice() };
    quiz = null;
    if (passed) toast(key === "datar" ? "Kuis 1 lulus — Tahap 2 terbuka." : "Kuis 2 lulus — Tantangan terbuka.");
    renderKuis($("#view"));
  }

  function renderQuizResult(view) {
    const { key, correct, awarded, answers } = quizDone;
    const bank = QUIZ_BANK[key];
    const stage = quizStage(key);
    const pct = Math.round(correct / bank.length * 100);
    const pass = quizPassOf(key);
    const passed = correct >= pass;
    const nextStage = key === "datar" ? STAGES[1] : STAGES[2];
    view.innerHTML = `
      <div class="quiz-shell">
        <div class="card result-card">
          <div class="score-ring" style="--p:${pct}"><div><span>${correct}/${bank.length}</span><small>${passed ? "Lulus" : "Belum lulus"} · ${pct}%</small></div></div>
          <div>
            <span class="eyebrow">${stage.title}</span>
            <h2>${passed ? "Tahap ini lulus!" : "Terus berlatih."}</h2>
            <p class="muted">${awarded > 0 ? `+${awarded} XP. ` : ""}Nilai lulus ${pass}/${bank.length}. ${passed ? `Lanjut ke ${nextStage.title}.` : "Baca ulang materi, lalu ulangi kuis."}</p>
          </div>
          <div class="review-list">
            ${bank.map((q, i) => {
              const ok = answers[i] === q.a;
              return `<div class="review-row">
                <span class="mark ${ok ? "ok" : "no"}">${ok ? "✓" : "✕"}</span>
                <span>${esc(q.q)}<em>${ok ? "Jawaban benar" : `Jawaban benar: ${esc(q.o[q.a])}`}</em></span>
              </div>`;
            }).join("")}
          </div>
          <div style="display:flex;gap:.6rem;flex-wrap:wrap;justify-content:center">
            <button class="btn btn-primary" data-quiz-retry>Ulangi kuis</button>
            <button class="btn btn-ghost" data-go="progres">Lihat progres</button>
            <button class="btn btn-ghost" data-quiz-back>Daftar kuis</button>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- progres ---------------- */
  function renderProgres(view) {
    const pct = overallPct();
    const doneCount = STAGES.filter(stageDone).length;
    const next = nextStep();
    const nextAttrs = next
      ? `data-go="${next.go}"${next.shape ? ` data-shape="${next.shape}"` : ""}`
      : 'data-go="beranda"';
    const status = pct >= 100 ? "Selesai" : pct > 0 ? "Berjalan" : "Belum mulai";
    const present = state.attendance.some(r => r.name === state.profile.name && r.day === todayKey());

    view.innerHTML = `
      <div class="page-head">
        <div>
          <span class="eyebrow">Progres</span>
          <h1 class="page-title">Perjalanan belajar</h1>
          <p class="page-sub">Tiap tahap: 60% materi dibaca + 40% nilai kuis. Tahap tantangan dihitung dari skor game.</p>
        </div>
        <span class="badge ${doneCount === STAGES.length ? "teal" : ""}">${doneCount}/${STAGES.length} tahap selesai</span>
      </div>

      <div class="card prog-summary">
        <div class="prog-ring" style="--p:${pct}"><div><span>${pct}%</span><small>keseluruhan</small></div></div>
        <div class="prog-summary-body">
          <span class="eyebrow">Status: ${status}</span>
          <h2>${next ? esc(next.label) : "Semua tahap selesai"}</h2>
          <p class="muted small">${next ? "Tombol di bawah membawa kamu ke langkah berikutnya." : "Kuis dan game tetap bisa diulang untuk memperbaiki nilai."}</p>
          <div class="hero-actions" style="margin-top:.9rem">
            <button class="btn btn-primary btn-sm" ${nextAttrs}>${next ? esc(next.label) : "Ke beranda"} <svg><use href="#i-arrow"/></svg></button>
            <label class="mode-toggle"><input type="checkbox" data-demo-toggle ${state.demoUnlock ? "checked" : ""}> Mode simulasi: buka semua tahap</label>
            <button class="btn btn-ghost btn-sm" data-reset-progress type="button">Reset progres</button>
          </div>
        </div>
      </div>

      <div class="grid stage-grid">
        ${STAGES.map((st, idx) => {
          const sp = Math.round(stageProgress(st) * 100);
          const stt = stageStatus(st);
          const open = stageUnlocked(st);
          const done = stageDone(st);
          const firstUnread = st.shapes.find(id => !state.read.includes(id));
          const action = !open
            ? `<span class="note">Terkunci — selesaikan ${st.key === "lengkung" ? "Kuis 1" : "Kuis 2"} dulu.</span>`
            : firstUnread
              ? `<button class="btn btn-primary btn-sm" data-go="materi" data-shape="${firstUnread}">Baca ${shapeById(firstUnread).name}</button>`
              : st.quiz
                ? `<button class="btn btn-primary btn-sm" data-go="kuis">${done ? "Ulangi kuis" : "Kerjakan kuis"}</button>`
                : `<button class="btn btn-primary btn-sm" data-go="game">${done ? "Main lagi" : "Main game"}</button>`;
          return `<article class="card stage-card ${open ? "" : "is-locked"}">
            <div class="stage-head">
              <span class="badge">Tahap ${idx + 1}</span>
              <span class="badge ${stt.cls}">${stt.text}</span>
            </div>
            <h3>${st.title}</h3>
            <p class="muted small">${st.desc}</p>
            <div class="progress-label"><span>Progres tahap</span><b>${sp}%</b></div>
            <div class="bar ${stt.cls}"><i style="width:${sp}%"></i></div>
            ${st.shapes.length ? `
              <div class="checklist">
                ${st.shapes.map(id => {
                  const s = shapeById(id);
                  const read = state.read.includes(id);
                  return `<button class="check-item ${read ? "done" : ""}" data-shape="${id}" ${open ? "" : "disabled"}>
                    <span class="box" aria-hidden="true">${read ? "✓" : ""}</span>${s.name}
                    <span class="small muted" style="margin-left:auto">${read ? "dibaca" : "belum"}</span>
                  </button>`;
                }).join("")}
              </div>
              <div class="stage-quiz">
                <span>Kuis ${st.key === "datar" ? "1" : "2"}</span>
                <b style="margin-left:auto">${state.stageQuiz[st.quiz].best}/${QUIZ_BANK[st.quiz].length}</b>
                <span class="small muted">· lulus ≥ ${quizPassOf(st.quiz)}</span>
              </div>` : `
              <div class="stage-quiz">
                <span>Skor game</span><b style="margin-left:auto">${state.game.best}</b>
                <span class="small muted">target 40</span>
              </div>`}
            <div class="stage-actions">${action}</div>
          </article>`;
        }).join("")}
      </div>

      <div class="card pad" style="margin-top:1rem;display:flex;gap:.8rem;align-items:center;flex-wrap:wrap">
        <span class="feature-icon t-rose" style="width:38px;height:38px"><svg><use href="#i-check"/></svg></span>
        <div><b>Kehadiran hari ini:</b> ${present ? "hadir" : "belum absen"}</div>
        <button class="btn btn-ghost btn-sm" data-go="absensi">Buka absensi</button>
        <span class="note" style="margin-left:auto">Absensi dicatat terpisah, tidak masuk persen.</span>
      </div>

      <p class="note" style="margin-top:.9rem">Bobot tahap: Sisi datar ${STAGES[0].weight}%, Sisi lengkung ${STAGES[1].weight}%, Tantangan ${STAGES[2].weight}%. Mode simulasi hanya membuka akses, tidak menambah persen.</p>`;
  }

  /* ---------------- absensi ---------------- */
  let teacherOpen = false;
  let attendMsg = null; // { ok, text }

  function slotOf(t) { return Math.floor(t / SESSION_MS); }

  function codeForSlot(slot) {
    const d = new Date(slot * SESSION_MS);
    const src = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}-${slot}`;
    let h = 2166136261;
    for (let i = 0; i < src.length; i++) {
      h ^= src.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return String((h >>> 0) % 1000000).padStart(6, "0");
  }

  function nowCodes() {
    const slot = slotOf(Date.now());
    return { slot, code: codeForSlot(slot), prev: codeForSlot(slot - 1) };
  }

  function fmtTime(ts) {
    return new Date(ts).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }

  function renderAbsensi(view) {
    clearTimers();
    const p = state.profile;
    const { code, slot } = nowCodes();
    const today = todayKey();
    const mine = state.attendance.filter(r => r.name === p.name && r.day === today);
    const all = state.attendance.filter(r => r.day === today).sort((a, b) => a.at - b.at);

    view.innerHTML = `
      <div class="page-head">
        <div>
          <span class="eyebrow">Absensi</span>
          <h1 class="page-title">Kehadiran kelas</h1>
          <p class="page-sub">Kode sesi berubah tiap 90 detik; kode periode sebelumnya masih diterima.</p>
        </div>
        <span class="badge ${mine.length ? "teal" : ""}">${mine.length ? "Hadir hari ini" : "Belum absen"}</span>
      </div>

      <div class="attend-grid">
        <div class="card attend-card">
          <h3><svg><use href="#i-lock"/></svg> Absen sebagai siswa</h3>
          <p class="muted small">Minta kode 6 digit kepada guru, lalu masukkan di sini.</p>
          <form data-attend-form style="display:grid;gap:.7rem">
            <input class="code-input" id="attendCode" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="000000" autocomplete="off" aria-label="Kode sesi 6 digit">
            <button class="btn btn-primary btn-block" type="submit">Kirim absen</button>
          </form>
          <div class="countdown"><svg><use href="#i-clock"/></svg> Kode berganti dalam <b id="attCountdown">--:--</b></div>
          ${attendMsg ? `<div class="attend-status ${attendMsg.ok ? "ok" : "no"}"><svg style="flex:none"><use href="#${attendMsg.ok ? "i-check" : "i-quiz"}"/></svg><span>${esc(attendMsg.text)}</span></div>` : ""}
          <div style="border-top:1px solid var(--line);padding-top:.8rem">
            <div class="small muted" style="margin-bottom:.5rem">Absensi kamu hari ini</div>
            <div class="attend-list">
              ${mine.length ? mine.map(r => `<div class="attend-row"><span class="dot"></span><b>Hadir</b><time>${fmtTime(r.at)}</time></div>`).join("") : '<div class="attend-empty">Belum ada catatan kehadiran hari ini.</div>'}
            </div>
          </div>
        </div>

        <div class="card attend-card">
          <h3><svg><use href="#i-check"/></svg> Daftar hadir kelas</h3>
          <p class="muted small">${all.length} siswa tercatat hari ini di perangkat ini.</p>
          <div class="attend-list">
            ${all.length ? all.map(r => `<div class="attend-row"><span class="dot"></span><b>${esc(r.name)}</b><time>${fmtTime(r.at)}</time></div>`).join("") : '<div class="attend-empty">Belum ada siswa yang absen.</div>'}
          </div>
          <div class="guru-box">
            <button class="link-btn" data-guru-toggle type="button">
              <svg><use href="#i-${teacherOpen ? "lock" : "check"}"/></svg>${teacherOpen ? "Sembunyikan mode guru" : "Saya guru — tampilkan kode"}
            </button>
            ${teacherOpen ? `
              <div class="guru-panel">
                <p class="note">Tampilkan kode ini di depan kelas. Kode lama masih berlaku sampai periode berikutnya berakhir.</p>
                <div class="code-display" id="attCode">${code}</div>
                <div class="countdown"><svg><use href="#i-clock"/></svg> Kode berikutnya dalam <b id="attCountdown2">--:--</b></div>
                <div class="guru-actions">
                  <button class="btn btn-ghost btn-sm" data-att-copy>Salin rekap CSV</button>
                  <button class="btn btn-ghost btn-sm" data-att-reset>Reset hari ini</button>
                </div>
              </div>` : ""}
          </div>
        </div>
      </div>`;

    const form = $("[data-attend-form]");
    form.addEventListener("submit", e => {
      e.preventDefault();
      submitAttendance();
    });

    every(() => {
      const t = Date.now();
      const left = SESSION_MS - (t % SESSION_MS);
      const label = `${pad2(Math.floor(left / 60000))}:${pad2(Math.floor((left % 60000) / 1000))}`;
      const c1 = $("#attCountdown");
      const c2 = $("#attCountdown2");
      if (c1) c1.textContent = label;
      if (c2) c2.textContent = label;
      const codeEl = $("#attCode");
      if (codeEl) codeEl.textContent = codeForSlot(slotOf(t));
    }, 1000);

    function submitAttendance() {
      const input = $("#attendCode");
      const val = input.value.replace(/\D/g, "");
      const { code: cur, prev, slot: s } = nowCodes();
      const today = todayKey();
      if (val.length !== 6) { attendMsg = { ok: false, text: "Kode harus 6 digit." }; renderAbsensi(view); return; }
      if (val !== cur && val !== prev) { attendMsg = { ok: false, text: "Kode tidak cocok atau sudah kedaluwarsa. Minta kode terbaru ke guru." }; renderAbsensi(view); return; }
      if (state.attendance.some(r => r.name === state.profile.name && r.slot === s)) {
        attendMsg = { ok: true, text: "Kamu sudah tercatat pada sesi ini." };
        renderAbsensi(view); return;
      }
      state.attendance.push({ name: state.profile.name, at: Date.now(), day: today, slot: s, code: val });
      addXp(2);
      save();
      attendMsg = { ok: true, text: `Absen tercatat pukul ${fmtTime(Date.now())}. Hadir, ${state.profile.name.split(" ")[0]}!` };
      renderAbsensi(view);
      toast("Absensi tercatat · +2 XP");
    }

    $("[data-guru-toggle]").addEventListener("click", () => { teacherOpen = !teacherOpen; renderAbsensi(view); });

    const copyBtn = $("[data-att-copy]");
    if (copyBtn) copyBtn.addEventListener("click", () => {
      const rows = state.attendance.filter(r => r.day === todayKey());
      const csv = ["Nama,Waktu,Kode", ...rows.map(r => `"${r.name.replace(/"/g, '""')}",${new Date(r.at).toISOString()},${r.code}`)].join("\n");
      if (!navigator.clipboard) { toast("Clipboard tidak tersedia di browser ini."); return; }
      navigator.clipboard.writeText(csv).then(() => toast("Rekap CSV disalin.")).catch(() => toast("Browser memblokir clipboard."));
    });

    const resetBtn = $("[data-att-reset]");
    if (resetBtn) resetBtn.addEventListener("click", () => {
      if (!window.confirm("Hapus semua catatan absensi hari ini di perangkat ini?")) return;
      state.attendance = state.attendance.filter(r => r.day !== todayKey());
      save();
      attendMsg = null;
      renderAbsensi(view);
      toast("Absensi hari ini direset.");
    });
  }

  /* ---------------- game ---------------- */
  const GAME_MS = 75;
  let game = null;

  function renderGame(view) {
    clearTimers();
    if (!stageUnlocked(STAGES[2])) return renderGameLocked(view);
    if (!game) return renderGameIntro(view);
    if (game.done) return renderGameResult(view);
    return renderGameBoard(view);
  }

  function renderGameLocked(view) {
    view.innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Game</span><h1 class="page-title">Cocokkan rumus</h1>
        <p class="page-sub">Tantangan ini adalah Tahap 3.</p></div>
      </div>
      <div class="quiz-shell">
        <div class="card pad" style="display:grid;gap:1rem;justify-items:start">
          <span class="badge">Terkunci</span>
          <p class="muted">Tantangan terbuka setelah Kuis 2 lulus. Selesaikan Tahap 1 dan 2 dulu, atau aktifkan mode simulasi di halaman Progres.</p>
          <div style="display:flex;gap:.6rem;flex-wrap:wrap">
            <button class="btn btn-primary" data-go="progres">Lihat progres</button>
            <button class="btn btn-ghost" data-go="kuis">Ke kuis</button>
          </div>
        </div>
      </div>`;
  }

  function renderGameIntro(view) {
    view.innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Game</span><h1 class="page-title">Cocokkan rumus</h1>
        <p class="page-sub">Pasangkan ${PAIRS.length} bangun ruang dengan rumus volumenya sebelum waktu habis.</p></div>
        <span class="badge gold">Skor terbaik ${state.game.best}</span>
      </div>
      <div class="quiz-shell">
        <div class="card pad" style="display:grid;gap:1rem;justify-items:start">
          <p class="muted">Klik satu nama bangun di kolom kiri, lalu klik rumus yang cocok di kolom kanan. Jawaban benar +10 poin.</p>
          <button class="btn btn-primary" data-game-start>Main sekarang <svg><use href="#i-arrow"/></svg></button>
        </div>
      </div>`;
  }

  function startGame() {
    const names = shuffle(PAIRS);
    const formulas = shuffle(PAIRS);
    game = { selId: null, selType: null, matched: new Set(), score: 0, left: GAME_MS, locked: false, done: false, names, formulas };
    renderGame($("#view"));
  }

  function renderGameBoard(view) {
    const pct = game.left / GAME_MS * 100;
    view.innerHTML = `
      <div class="game-shell">
        <div class="game-hud">
          <span class="hud-pill"><svg><use href="#i-star"/></svg> Skor <b style="margin-left:.2rem">${game.score}</b></span>
          <span class="hud-pill"><svg><use href="#i-clock"/></svg> <b id="gameTime">${game.left}</b> dtk</span>
          <span class="spacer"></span>
          <span class="small muted">${game.matched.size}/${PAIRS.length} pasangan</span>
        </div>
        <div class="timerbar ${game.left <= 15 ? "low" : ""}" id="timerbar"><i style="width:${pct}%"></i></div>
        <div class="game-board">
          <div class="match-col" aria-label="Bangun ruang">
            ${game.names.map(p => `<button class="match-item ${game.matched.has(p.id) ? "matched" : ""}" data-match="${p.id}" data-type="name"><span class="shape-thumb" style="width:26px;height:26px" aria-hidden="true">${SHAPE_ART[p.id]}</span>${p.name}</button>`).join("")}
          </div>
          <div class="match-col" aria-label="Rumus volume">
            ${game.formulas.map(p => `<button class="match-item ${game.matched.has(p.id) ? "matched" : ""}" data-match="${p.id}" data-type="formula"><code>${p.formula}</code></button>`).join("")}
          </div>
        </div>
      </div>`;

    every(() => {
      if (game.done) return;
      game.left -= 1;
      const t = $("#gameTime");
      if (t) t.textContent = Math.max(0, game.left);
      const bar = $("#timerbar");
      if (bar) {
        bar.querySelector("i").style.width = `${Math.max(0, game.left) / GAME_MS * 100}%`;
        bar.classList.toggle("low", game.left <= 15);
      }
      if (game.left <= 0) endGame(false);
    }, 1000);
  }

  function selectMatch(id, type) {
    if (game.done || game.locked) return;
    if (game.matched.has(id)) return;
    if (game.selId === null) {
      game.selId = id; game.selType = type;
      paintSelection();
      return;
    }
    if (game.selType === type) { // ganti pilihan di kolom yang sama
      game.selId = id; game.selType = type;
      paintSelection();
      return;
    }
    if (game.selId === id) {
      game.matched.add(id);
      game.score += 10;
      const a = $(`.match-item[data-match="${id}"][data-type="name"]`);
      const b = $(`.match-item[data-match="${id}"][data-type="formula"]`);
      [a, b].forEach(el => { if (el) { el.classList.add("matched"); el.classList.remove("sel"); } });
      game.selId = null; game.selType = null;
      const scoreEl = $(".game-hud b");
      if (scoreEl) scoreEl.textContent = game.score;
      if (game.matched.size === PAIRS.length) endGame(true);
    } else {
      game.locked = true;
      const el = $(`.match-item[data-match="${id}"][data-type="${type}"]`);
      if (el) el.classList.add("wrong");
      setTimeout(() => {
        if (el) el.classList.remove("wrong");
        game.locked = false;
        game.selId = id; game.selType = type;
        paintSelection();
      }, 380);
      game.selId = null; game.selType = null;
    }
  }

  function paintSelection() {
    $$(".match-item").forEach(el => el.classList.remove("sel"));
    if (game.selId !== null) {
      const el = $(`.match-item[data-match="${game.selId}"][data-type="${game.selType}"]`);
      if (el) el.classList.add("sel");
    }
  }

  function endGame(finished) {
    if (game.done) return;
    clearTimers();
    game.done = true;
    const prev = state.game.best;
    if (game.score > prev) {
      state.game.best = game.score;
      addXp((game.score - prev) / 2);
    }
    save();
    renderGame($("#view"));
  }

  function renderGameResult(view) {
    const pairs = game.matched.size;
    view.innerHTML = `
      <div class="quiz-shell">
        <div class="card result-card">
          <span class="badge ${game.score >= 40 ? "teal" : ""}">${game.score >= 40 ? "Hebat" : "Selesai"}</span>
          <h2>${game.score} poin</h2>
          <p class="muted">${pairs} dari ${PAIRS.length} pasangan benar. Skor terbaik: ${state.game.best}.</p>
          <div class="score-ring" style="--p:${Math.round(pairs / PAIRS.length * 100)}"><div><span>${pairs}/${PAIRS.length}</span><small>pasangan</small></div></div>
          <div style="display:flex;gap:.6rem;flex-wrap:wrap;justify-content:center">
            <button class="btn btn-primary" data-game-start>Main lagi</button>
            <button class="btn btn-ghost" data-go="progres">Lihat progres</button>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- events ---------------- */
  document.addEventListener("click", e => {
    const nav = e.target.closest("[data-nav]");
    if (nav) return; // default anchor

    const goEl = e.target.closest("[data-go]");
    if (goEl) {
      if (goEl.dataset.shape) currentShape = goEl.dataset.shape;
      go(goEl.dataset.go);
      return;
    }

    const chip = e.target.closest("[data-shape]");
    if (chip) {
      currentShape = chip.dataset.shape;
      if (currentRoute() !== "materi") go("materi");
      else renderMateri($("#view"));
      return;
    }

    const startBtn = e.target.closest("[data-quiz-start]");
    if (startBtn) {
      const key = startBtn.dataset.quizStart;
      const st = quizStage(key);
      if (!st || !stageUnlocked(st)) { toast("Tahap masih terkunci. Selesaikan tahap sebelumnya."); return; }
      quiz = { key, i: 0, answers: [] };
      quizDone = null;
      renderKuis($("#view"));
      return;
    }
    if (e.target.closest("[data-quiz-retry]")) {
      if (!quizDone) return;
      quiz = { key: quizDone.key, i: 0, answers: [] };
      quizDone = null;
      renderKuis($("#view"));
      return;
    }
    if (e.target.closest("[data-quiz-back]")) {
      quiz = null; quizDone = null;
      renderKuis($("#view"));
      return;
    }

    const opt = e.target.closest("[data-option]");
    if (opt && quiz) {
      const idx = Number(opt.dataset.option);
      if (quiz.answers[quiz.i] === undefined) {
        quiz.answers[quiz.i] = idx;
        renderKuis($("#view"));
      }
      return;
    }

    if (e.target.closest("[data-quiz-next]")) {
      if (quiz.i < QUIZ_BANK[quiz.key].length - 1) { quiz.i += 1; renderKuis($("#view")); }
      else finishQuiz();
      return;
    }

    if (e.target.closest("[data-game-start]")) {
      if (!stageUnlocked(STAGES[2])) { toast("Tantangan terkunci — selesaikan Kuis 2 dulu."); return; }
      startGame();
      return;
    }

    const match = e.target.closest("[data-match]");
    if (match && game) { selectMatch(match.dataset.match, match.dataset.type); return; }

    if (e.target.closest("#btnProfile")) {
      const p = state.profile;
      toast(`${p.name}${p.klass ? " · " + p.klass : ""}${p.school ? " · " + p.school : ""}`);
      return;
    }

    if (e.target.closest("#btnLogout")) {
      if (!window.confirm("Keluar dari profil ini? Kemajuan belajar tetap tersimpan.")) return;
      state.profile = null;
      save();
      clearTimers();
      quiz = null; quizDone = null; game = null; attendMsg = null;
      showLogin();
    }
  });

  document.addEventListener("change", e => {
    if (e.target.matches("[data-demo-toggle]")) {
      state.demoUnlock = e.target.checked;
      save();
      renderProgres($("#view"));
      toast(state.demoUnlock ? "Mode simulasi aktif: semua tahap terbuka." : "Mode simulasi dimatikan.");
    }
  });

  document.addEventListener("click", e => {
    if (!e.target.closest("[data-reset-progress]")) return;
    if (!window.confirm("Reset progres belajar? Materi, kuis, game, dan XP kembali ke nol. Profil dan absensi tetap.")) return;
    state.read = [];
    state.stageQuiz = { datar: { best: 0, attempts: 0 }, lengkung: { best: 0, attempts: 0 } };
    state.game = { best: 0 };
    state.xp = 0;
    state.demoUnlock = false;
    quiz = null; quizDone = null; game = null;
    save();
    const chip = $("#xpValue");
    if (chip) chip.textContent = state.xp;
    renderProgres($("#view"));
    toast("Progres direset. Mulai lagi dari Tahap 1.");
  });

  $("#loginForm").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#inputName").value.trim();
    if (!name) return;
    state.profile = {
      name,
      klass: $("#inputClass").value.trim(),
      school: $("#inputSchool").value.trim()
    };
    save();
    startApp();
    toast(`Selamat belajar, ${name.split(" ")[0]}!`);
  });

  $("#inputName").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("#loginForm").requestSubmit(); } });

  window.addEventListener("hashchange", route);

  /* ---------------- boot ---------------- */
  if (state.profile) startApp();
  else showLogin();
})();