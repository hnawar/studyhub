/* ==========================================================================
   Malak's Year 8 Revision Hub — Frontend Application Logic (app.js)
   Stitch Design System: "Tactile Scholastic Gamification"
   Coombe Girls' School • Year 8 Curriculum & Cheat Sheets Library
   ========================================================================== */

const state = {
  token: sessionStorage.getItem("malak_hub_token") || "",
  data: null, // Bootstrap payload from /api/bootstrap
  activeTab: "dashboard",
  soundEnabled: true,

  // Dashboard filters & Spotlight Cheat Sheet
  dashboardDeptFilter: "all", // all | stem | langs | humanities
  spotlightTopicId: "",

  // Cheat Sheets filter state
  csSubjectFilter: "all",
  csSearchQuery: "",
  csStarredOnly: false,
  csMemoryMode: false,

  // Custom Quiz Builder state
  qbSelectedSubjects: new Set(),
  qbSelectedTopics: new Set(),
  qbHandpickedQuestions: new Set(),

  // Active Quiz Session state
  quiz: null,

  // Gigi's Wardrobe Studio state
  wardrobeMood: "happy",
  wardrobeSlotFilter: "all", // all | neck | eyes | head | flair
  wardrobePreview: null, // { type: 'accessory' | 'background', id, name, slot, xp_required }
};

/* ==========================================================================
   1. PLAYFUL WEB AUDIO API SOUND EFFECTS SYNTHESIZER (DUOLINGO-STYLE CHIMES)
   ========================================================================== */

let audioCtx = null;

function playChime(type = "correct") {
  if (!state.soundEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const notes =
      type === "fanfare"
        ? [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
        : type === "memorize"
        ? [587.33, 880.0] // D5 A5
        : type === "oops"
        ? [330.0, 261.63] // E4 C4
        : [523.25, 783.99]; // C5 G5 ("correct")

    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type === "oops" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.22);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.24);
    });
  } catch (_) {
    // Ignore audio errors if browser blocks autoplay
  }
}

/* ==========================================================================
   2. CUTE SVG GIRAFFE ("GIGI") GENERATOR WITH 10 BACKGROUNDS & 20 ACCESSORIES
   ========================================================================== */

function renderBackgroundSVG(backgroundId = "savanna_sunrise") {
  switch (backgroundId) {
    case "coombe_library":
      return `
        <rect width="200" height="200" fill="#451a03" />
        <rect x="0" y="38" width="200" height="7" fill="#78350f" />
        <rect x="0" y="96" width="200" height="7" fill="#78350f" />
        <rect x="0" y="154" width="200" height="7" fill="#78350f" />
        <rect x="10" y="10" width="14" height="28" rx="2" fill="#e11d48" />
        <rect x="26" y="14" width="12" height="24" rx="2" fill="#0284c7" />
        <rect x="40" y="8" width="15" height="30" rx="2" fill="#16a34a" />
        <rect x="148" y="12" width="14" height="26" rx="2" fill="#d97706" />
        <rect x="164" y="8" width="16" height="30" rx="2" fill="#7c3aed" />
        <rect x="8" y="64" width="15" height="32" rx="2" fill="#2563eb" />
        <rect x="25" y="68" width="13" height="28" rx="2" fill="#f59e0b" />
        <rect x="155" y="62" width="14" height="34" rx="2" fill="#10b981" />
        <rect x="171" y="66" width="15" height="30" rx="2" fill="#ec4899" />
        <polygon points="132,45 192,45 162,74" fill="#00236f" stroke="#facc15" stroke-width="2" />
        <circle cx="162" cy="55" r="4" fill="#facc15" />
        <circle cx="100" cy="105" r="78" fill="#fef3c7" opacity="0.32" />
      `;

    case "sakura_garden":
      return `
        <rect width="200" height="200" fill="#fce7f3" />
        <circle cx="100" cy="95" r="76" fill="#fbcfe8" opacity="0.65" />
        <polygon points="10,165 75,92 125,92 190,165" fill="#c084fc" opacity="0.38" />
        <polygon points="75,92 88,112 100,104 112,112 125,92" fill="#ffffff" opacity="0.8" />
        <ellipse cx="100" cy="195" rx="120" ry="38" fill="#86efac" opacity="0.7" />
        <path d="M 0 28 Q 45 42 78 20" stroke="#78350f" stroke-width="3.5" fill="none" stroke-linecap="round" />
        <circle cx="24" cy="32" r="8" fill="#f472b6" />
        <circle cx="48" cy="34" r="7" fill="#fb7185" />
        <circle cx="68" cy="24" r="6.5" fill="#f472b6" />
        <ellipse cx="165" cy="36" rx="6" ry="3.5" transform="rotate(-25 165 36)" fill="#f472b6" />
        <ellipse cx="180" cy="68" rx="5" ry="3" transform="rotate(20 180 68)" fill="#fb7185" />
        <ellipse cx="22" cy="112" rx="5.5" ry="3" transform="rotate(35 22 112)" fill="#f472b6" />
        <ellipse cx="172" cy="128" rx="6" ry="3" transform="rotate(-18 172 128)" fill="#f9a8d4" />
      `;

    case "starry_galaxy":
      return `
        <rect width="200" height="200" fill="#0f172a" />
        <circle cx="100" cy="100" r="85" fill="#312e81" opacity="0.7" />
        <ellipse cx="95" cy="95" rx="70" ry="42" transform="rotate(-20 95 95)" fill="#6d28d9" opacity="0.4" />
        <circle cx="38" cy="38" r="16" fill="#fde047" />
        <circle cx="45" cy="33" r="14" fill="#0f172a" />
        <circle cx="166" cy="44" r="11" fill="#38bdf8" />
        <ellipse cx="166" cy="44" rx="22" ry="5" transform="rotate(-22 166 44)" fill="none" stroke="#f472b6" stroke-width="2.5" />
        <circle cx="24" cy="88" r="2.2" fill="#ffffff" />
        <circle cx="152" cy="85" r="2.5" fill="#fde047" />
        <circle cx="178" cy="116" r="2" fill="#ffffff" />
        <circle cx="30" cy="148" r="2.4" fill="#38bdf8" />
        <circle cx="62" cy="18" r="1.8" fill="#ffffff" />
        <circle cx="128" cy="18" r="2.2" fill="#fde047" />
      `;

    case "lofi_window":
      return `
        <rect width="200" height="200" fill="#1e293b" />
        <rect x="14" y="14" width="172" height="150" rx="12" fill="#0f172a" stroke="#475569" stroke-width="4" />
        <line x1="100" y1="14" x2="100" y2="164" stroke="#334155" stroke-width="3" />
        <line x1="14" y1="88" x2="186" y2="88" stroke="#334155" stroke-width="3" />
        <line x1="36" y1="32" x2="28" y2="48" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" opacity="0.7" />
        <line x1="158" y1="36" x2="150" y2="52" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" opacity="0.7" />
        <line x1="44" y1="110" x2="36" y2="126" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" opacity="0.7" />
        <line x1="166" y1="106" x2="158" y2="122" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" opacity="0.7" />
        <path d="M 10 16 Q 100 38 190 16" stroke="#fbbf24" stroke-width="1.5" fill="none" />
        <circle cx="35" cy="22" r="4.5" fill="#fde047" />
        <circle cx="68" cy="27" r="4.5" fill="#fb923c" />
        <circle cx="100" cy="28" r="4.5" fill="#fde047" />
        <circle cx="132" cy="27" r="4.5" fill="#fb923c" />
        <circle cx="165" cy="22" r="4.5" fill="#fde047" />
        <circle cx="100" cy="112" r="68" fill="#f59e0b" opacity="0.22" />
      `;

    case "tropical_lagoon":
      return `
        <rect width="200" height="200" fill="#bae6fd" />
        <circle cx="160" cy="40" r="24" fill="#fde047" opacity="0.9" />
        <path d="M 0 130 Q 50 118 100 130 T 200 130 L 200 200 L 0 200 Z" fill="#06b6d4" />
        <path d="M 0 156 Q 50 146 100 156 T 200 156 L 200 200 L 0 200 Z" fill="#0891b2" />
        <ellipse cx="25" cy="192" rx="65" ry="26" fill="#fde68a" />
        <path d="M 0 15 Q 48 12 68 36 Q 34 28 0 32 Z" fill="#16a34a" />
        <path d="M 0 32 Q 42 36 56 62 Q 26 48 0 50 Z" fill="#22c55e" />
      `;

    case "cyber_arcade":
      return `
        <rect width="200" height="200" fill="#1e1b4b" />
        <circle cx="100" cy="88" r="56" fill="#f43f5e" />
        <circle cx="100" cy="88" r="46" fill="#fb923c" opacity="0.85" />
        <rect x="35" y="92" width="130" height="4" fill="#1e1b4b" />
        <rect x="35" y="104" width="130" height="5" fill="#1e1b4b" />
        <rect x="35" y="118" width="130" height="6" fill="#1e1b4b" />
        <rect x="0" y="136" width="200" height="64" fill="#0f172a" />
        <line x1="0" y1="136" x2="200" y2="136" stroke="#22d3ee" stroke-width="3" />
        <line x1="0" y1="154" x2="200" y2="154" stroke="#ec4899" stroke-width="1.5" opacity="0.7" />
        <line x1="0" y1="176" x2="200" y2="176" stroke="#ec4899" stroke-width="1.5" opacity="0.7" />
        <line x1="100" y1="136" x2="20" y2="200" stroke="#22d3ee" stroke-width="1.5" opacity="0.65" />
        <line x1="100" y1="136" x2="65" y2="200" stroke="#22d3ee" stroke-width="1.5" opacity="0.65" />
        <line x1="100" y1="136" x2="135" y2="200" stroke="#22d3ee" stroke-width="1.5" opacity="0.65" />
        <line x1="100" y1="136" x2="180" y2="200" stroke="#22d3ee" stroke-width="1.5" opacity="0.65" />
      `;

    case "crystal_cavern":
      return `
        <rect width="200" height="200" fill="#1e1b4b" />
        <circle cx="100" cy="100" r="78" fill="#4c1d95" opacity="0.55" />
        <polygon points="8,200 18,122 34,138 28,200" fill="#a855f7" stroke="#e9d5ff" stroke-width="1.5" />
        <polygon points="24,200 38,144 50,156 42,200" fill="#2dd4bf" stroke="#99f6e4" stroke-width="1.5" />
        <polygon points="162,200 172,118 188,136 182,200" fill="#c084fc" stroke="#f3e8ff" stroke-width="1.5" />
        <polygon points="148,200 156,148 168,158 164,200" fill="#2dd4bf" stroke="#99f6e4" stroke-width="1.5" />
        <polygon points="18,0 28,42 38,0" fill="#8b5cf6" opacity="0.8" />
        <polygon points="164,0 174,38 184,0" fill="#2dd4bf" opacity="0.8" />
        <circle cx="42" cy="72" r="4" fill="#fde047" />
        <circle cx="158" cy="64" r="3.5" fill="#5eead4" />
        <circle cx="168" cy="98" r="3" fill="#fde047" />
      `;

    case "paris_twilight":
      return `
        <rect width="200" height="200" fill="#fae8ff" />
        <rect x="0" y="0" width="200" height="110" fill="#f5d0fe" opacity="0.65" />
        <circle cx="145" cy="52" r="32" fill="#fda4af" opacity="0.55" />
        <polygon points="28,42 32,42 44,175 16,175" fill="#6b21a8" opacity="0.45" />
        <rect x="20" y="112" width="20" height="4" fill="#581c87" opacity="0.6" />
        <rect x="23" y="82" width="14" height="3" fill="#581c87" opacity="0.6" />
        <circle cx="30" cy="39" r="3" fill="#fde047" />
        <path d="M 0 18 Q 100 40 200 14" stroke="#7e22ce" stroke-width="1.5" fill="none" />
        <circle cx="45" cy="25" r="4" fill="#fef08a" />
        <circle cx="95" cy="28" r="4" fill="#fef08a" />
        <circle cx="145" cy="24" r="4" fill="#fef08a" />
      `;

    case "royal_palace":
      return `
        <rect width="200" height="200" fill="#fef9c3" />
        <circle cx="100" cy="100" r="80" fill="#fde047" opacity="0.38" />
        <rect x="8" y="20" width="18" height="180" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
        <rect x="174" y="20" width="18" height="180" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" />
        <path d="M 0 0 L 65 0 Q 45 55 0 72 Z" fill="#be123c" stroke="#facc15" stroke-width="2" />
        <path d="M 200 0 L 135 0 Q 155 55 200 72 Z" fill="#be123c" stroke="#facc15" stroke-width="2" />
        <rect x="44" y="42" width="6" height="6" rx="1" transform="rotate(20 44 42)" fill="#f59e0b" />
        <rect x="152" y="48" width="6" height="6" rx="1" transform="rotate(-15 152 48)" fill="#f59e0b" />
        <circle cx="38" cy="118" r="3.5" fill="#eab308" />
        <circle cx="162" cy="112" r="3.5" fill="#eab308" />
      `;

    case "savanna_sunrise":
    default:
      return `
        <rect width="200" height="200" fill="#fef3c7" />
        <circle cx="100" cy="102" r="78" fill="#fde68a" opacity="0.72" />
        <circle cx="148" cy="44" r="22" fill="#fbbf24" opacity="0.45" />
        <ellipse cx="44" cy="36" rx="22" ry="8" fill="#ffffff" opacity="0.75" />
        <ellipse cx="156" cy="62" rx="18" ry="6" fill="#ffffff" opacity="0.7" />
        <ellipse cx="100" cy="196" rx="115" ry="26" fill="#fcd34d" opacity="0.55" />
      `;
  }
}

function renderAccessoryLayerSVG(accessoryId) {
  switch (accessoryId) {
    // -------------------- NECKWEAR (slot: "neck") --------------------
    case "coombe_bow":
      return `
        <g transform="translate(0, 2)">
          <polygon points="100,150 72,136 72,164" fill="#00236f" stroke="#00164e" stroke-width="2.2" />
          <polygon points="100,150 128,136 128,164" fill="#00236f" stroke="#00164e" stroke-width="2.2" />
          <polygon points="95,154 84,178 96,174" fill="#1d4ed8" stroke="#00164e" stroke-width="1.6" />
          <polygon points="105,154 116,178 104,174" fill="#1d4ed8" stroke="#00164e" stroke-width="1.6" />
          <circle cx="100" cy="150" r="7" fill="#60a5fa" stroke="#00164e" stroke-width="2.2" />
        </g>
      `;

    case "spotted_scarf":
      return `
        <g>
          <path d="M 104 146 L 124 146 L 128 186 L 102 186 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="2.2" />
          <rect x="104" y="158" width="21" height="6" fill="#fde047" />
          <rect x="103" y="170" width="23" height="6" fill="#fef3c7" />
          <line x1="105" y1="186" x2="104" y2="195" stroke="#fde047" stroke-width="2.5" stroke-linecap="round" />
          <line x1="111" y1="186" x2="111" y2="196" stroke="#ea580c" stroke-width="2.5" stroke-linecap="round" />
          <line x1="118" y1="186" x2="118" y2="196" stroke="#fde047" stroke-width="2.5" stroke-linecap="round" />
          <line x1="124" y1="186" x2="125" y2="195" stroke="#ea580c" stroke-width="2.5" stroke-linecap="round" />
          <rect x="71" y="132" width="58" height="22" rx="10" fill="#ea580c" stroke="#7c2d12" stroke-width="2.4" />
          <rect x="81" y="133" width="8" height="20" fill="#fde047" />
          <rect x="97" y="133" width="8" height="20" fill="#fef3c7" />
          <rect x="113" y="133" width="8" height="20" fill="#fde047" />
          <rect x="71" y="132" width="58" height="22" rx="10" fill="none" stroke="#7c2d12" stroke-width="2.4" />
        </g>
      `;

    case "star_scarf":
      return `
        <g>
          <path d="M 105 148 L 123 148 L 126 186 L 101 186 Z" fill="#6d28d9" stroke="#3b0764" stroke-width="2.2" />
          <line x1="105" y1="186" x2="104" y2="195" stroke="#fde047" stroke-width="2.5" stroke-linecap="round" />
          <line x1="113" y1="186" x2="113" y2="196" stroke="#c4b5fd" stroke-width="2.5" stroke-linecap="round" />
          <line x1="121" y1="186" x2="122" y2="195" stroke="#fde047" stroke-width="2.5" stroke-linecap="round" />
          <rect x="71" y="133" width="58" height="21" rx="10" fill="#7c3aed" stroke="#3b0764" stroke-width="2.4" />
          <circle cx="84" cy="143.5" r="3.5" fill="#fde047" />
          <circle cx="100" cy="143.5" r="4" fill="#fde047" />
          <circle cx="116" cy="143.5" r="3.5" fill="#fde047" />
          <circle cx="113" cy="168" r="3.5" fill="#fde047" />
        </g>
      `;

    case "prefect_tie":
      return `
        <g>
          <polygon points="75,132 100,145 83,152" fill="#ffffff" stroke="#1e293b" stroke-width="2" />
          <polygon points="125,132 100,145 117,152" fill="#ffffff" stroke="#1e293b" stroke-width="2" />
          <polygon points="94,142 106,142 109,180 100,192 91,180" fill="#00236f" stroke="#00164e" stroke-width="2" />
          <line x1="94" y1="154" x2="106" y2="160" stroke="#facc15" stroke-width="3" />
          <line x1="93" y1="166" x2="107" y2="172" stroke="#facc15" stroke-width="3" />
          <polygon points="93,139 107,139 104,148 96,148" fill="#1d4ed8" stroke="#00164e" stroke-width="2" />
          <circle cx="100" cy="162" r="3.2" fill="#fde047" stroke="#78350f" stroke-width="1" />
        </g>
      `;

    case "olympiad_medal":
      return `
        <g>
          <path d="M 76 126 L 96 164 L 104 164 L 84 126 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.6" />
          <path d="M 124 126 L 104 164 L 96 164 L 116 126 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.6" />
          <circle cx="100" cy="170" r="15" fill="#facc15" stroke="#b45309" stroke-width="2.5" />
          <circle cx="100" cy="170" r="11" fill="#fde047" stroke="#d97706" stroke-width="1.5" />
          <polygon points="100,161 102.6,166.8 109,167.2 104,171.2 105.6,177.4 100,174 94.4,177.4 96,171.2 91,167.2 97.4,166.8" fill="#d97706" />
        </g>
      `;

    // -------------------- EYEWEAR (slot: "eyes") --------------------
    case "scholar_glasses":
      return `
        <g>
          <circle cx="82" cy="78" r="14" fill="#e0f2fe" fill-opacity="0.28" stroke="#00236f" stroke-width="3.6" />
          <circle cx="118" cy="78" r="14" fill="#e0f2fe" fill-opacity="0.28" stroke="#00236f" stroke-width="3.6" />
          <line x1="96" y1="78" x2="104" y2="78" stroke="#facc15" stroke-width="3.6" />
          <line x1="62" y1="74" x2="68" y2="77" stroke="#00236f" stroke-width="3" stroke-linecap="round" />
          <line x1="132" y1="77" x2="138" y2="74" stroke="#00236f" stroke-width="3" stroke-linecap="round" />
          <line x1="75" y1="71" x2="80" y2="67" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
          <line x1="111" y1="71" x2="116" y2="67" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
        </g>
      `;

    case "star_glasses":
      return `
        <g>
          <polygon
            points="82,61 86,71 97,72 89,79 91,90 82,84 73,90 75,79 67,72 78,71"
            fill="#ec4899"
            fill-opacity="0.68"
            stroke="#facc15"
            stroke-width="2.6"
          />
          <polygon
            points="118,61 122,71 133,72 125,79 127,90 118,84 109,90 111,79 103,72 114,71"
            fill="#ec4899"
            fill-opacity="0.68"
            stroke="#facc15"
            stroke-width="2.6"
          />
          <line x1="94" y1="76" x2="106" y2="76" stroke="#facc15" stroke-width="3.2" />
          <circle cx="79" cy="73" r="2" fill="#ffffff" />
          <circle cx="115" cy="73" r="2" fill="#ffffff" />
        </g>
      `;

    case "lab_goggles":
      return `
        <g>
          <line x1="60" y1="76" x2="140" y2="76" stroke="#0f172a" stroke-width="4" />
          <rect x="64" y="64" width="32" height="24" rx="8" fill="#38bdf8" fill-opacity="0.62" stroke="#0284c7" stroke-width="3.2" />
          <rect x="104" y="64" width="32" height="24" rx="8" fill="#38bdf8" fill-opacity="0.62" stroke="#0284c7" stroke-width="3.2" />
          <rect x="95" y="72" width="10" height="6" rx="2" fill="#e2e8f0" stroke="#0284c7" stroke-width="2" />
          <line x1="70" y1="70" x2="80" y2="70" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
          <line x1="110" y1="70" x2="120" y2="70" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" />
        </g>
      `;

    case "heart_shades":
      return `
        <g>
          <path
            d="M 82 88 C 82 88 66 79 66 70 C 66 64 74 62 82 69 C 90 62 98 64 98 70 C 98 79 82 88 82 88 Z"
            fill="#f43f5e"
            fill-opacity="0.72"
            stroke="#fda4af"
            stroke-width="2.6"
          />
          <path
            d="M 118 88 C 118 88 102 79 102 70 C 102 64 110 62 118 69 C 126 62 134 64 134 70 C 134 79 118 88 118 88 Z"
            fill="#f43f5e"
            fill-opacity="0.72"
            stroke="#fda4af"
            stroke-width="2.6"
          />
          <line x1="95" y1="73" x2="105" y2="73" stroke="#fda4af" stroke-width="3" />
          <circle cx="75" cy="70" r="2" fill="#ffffff" />
          <circle cx="111" cy="70" r="2" fill="#ffffff" />
        </g>
      `;

    case "cyber_visor":
      return `
        <g>
          <polygon
            points="60,67 140,67 135,87 106,87 100,81 94,87 65,87"
            fill="#06b6d4"
            fill-opacity="0.76"
            stroke="#7c3aed"
            stroke-width="3"
          />
          <line x1="66" y1="72" x2="134" y2="72" stroke="#a5f3fc" stroke-width="2.4" stroke-linecap="round" />
          <rect x="57" y="69" width="5" height="14" rx="2" fill="#ec4899" />
          <rect x="138" y="69" width="5" height="14" rx="2" fill="#ec4899" />
        </g>
      `;

    // -------------------- HEADWEAR (slot: "head") --------------------
    case "beret":
      return `
        <g transform="rotate(-9 100 42)">
          <ellipse cx="102" cy="42" rx="39" ry="13" fill="#e11d48" stroke="#881337" stroke-width="2.4" />
          <rect x="74" y="47" width="54" height="5" rx="2" fill="#881337" />
          <path d="M 100 29 L 106 20" stroke="#881337" stroke-width="3.2" stroke-linecap="round" />
        </g>
      `;

    case "safari_hat":
      return `
        <g>
          <ellipse cx="100" cy="47" rx="46" ry="9" fill="#d97706" stroke="#78350f" stroke-width="2.2" />
          <path d="M 68 46 Q 100 12 132 46 Z" fill="#fbbf24" stroke="#78350f" stroke-width="2.2" />
          <rect x="72" y="39" width="56" height="6" rx="2" fill="#00236f" />
          <circle cx="100" cy="20" r="4" fill="#d97706" stroke="#78350f" stroke-width="1.6" />
        </g>
      `;

    case "flower_crown":
      return `
        <g>
          <path d="M 62 52 Q 100 42 138 52" stroke="#15803d" stroke-width="6" fill="none" stroke-linecap="round" />
          <ellipse cx="68" cy="49" rx="6" ry="3" transform="rotate(-25 68 49)" fill="#22c55e" />
          <ellipse cx="132" cy="49" rx="6" ry="3" transform="rotate(25 132 49)" fill="#22c55e" />
          <circle cx="76" cy="49" r="7.5" fill="#f472b6" stroke="#be185d" stroke-width="1.5" />
          <circle cx="76" cy="49" r="3" fill="#fde047" />
          <circle cx="92" cy="46" r="7" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" />
          <circle cx="92" cy="46" r="3" fill="#f59e0b" />
          <circle cx="108" cy="46" r="7" fill="#60a5fa" stroke="#1d4ed8" stroke-width="1.5" />
          <circle cx="108" cy="46" r="3" fill="#fde047" />
          <circle cx="124" cy="49" r="7.5" fill="#fb7185" stroke="#be123c" stroke-width="1.5" />
          <circle cx="124" cy="49" r="3" fill="#fde047" />
        </g>
      `;

    case "study_headphones":
      return `
        <g>
          <path d="M 55 82 Q 100 6 145 82" stroke="#10b981" stroke-width="7.5" fill="none" stroke-linecap="round" />
          <path d="M 62 72 Q 100 14 138 72" stroke="#a7f3d0" stroke-width="3" fill="none" stroke-linecap="round" />
          <rect x="44" y="64" width="16" height="28" rx="8" fill="#f43f5e" stroke="#881337" stroke-width="2.2" />
          <rect x="140" y="64" width="16" height="28" rx="8" fill="#f43f5e" stroke="#881337" stroke-width="2.2" />
          <circle cx="52" cy="78" r="4" fill="#fda4af" />
          <circle cx="148" cy="78" r="4" fill="#fda4af" />
        </g>
      `;

    case "grad_cap":
      return `
        <g>
          <path d="M 74 36 L 74 49 Q 100 56 126 49 L 126 36 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2" />
          <polygon points="100,14 150,31 100,46 50,31" fill="#0f172a" stroke="#facc15" stroke-width="2" />
          <circle cx="100" cy="30" r="4" fill="#facc15" />
          <path d="M 100 30 Q 134 34 138 58" stroke="#facc15" stroke-width="3" fill="none" stroke-linecap="round" />
          <circle cx="138" cy="59" r="4" fill="#eab308" />
        </g>
      `;

    case "wizard_hat":
      return `
        <g>
          <ellipse cx="100" cy="46" rx="48" ry="9" fill="#312e81" stroke="#1e1b4b" stroke-width="2.2" />
          <path d="M 70 45 L 96 6 L 116 14 L 108 24 L 130 45 Z" fill="#4338ca" stroke="#1e1b4b" stroke-width="2.2" />
          <rect x="73" y="38" width="54" height="6" rx="2" fill="#7c3aed" />
          <rect x="94" y="36" width="12" height="10" rx="2" fill="#facc15" stroke="#78350f" stroke-width="1.5" />
          <circle cx="96" cy="25" r="3" fill="#fde047" />
          <circle cx="108" cy="31" r="2.2" fill="#fde047" />
        </g>
      `;

    case "golden_crown":
    case "royal_crown":
      return `
        <g>
          <polygon
            points="68,47 72,18 86,34 100,12 114,34 128,18 132,47"
            fill="#facc15"
            stroke="#b45309"
            stroke-width="2.4"
          />
          <rect x="68" y="42" width="64" height="6" rx="2" fill="#eab308" stroke="#b45309" stroke-width="1.8" />
          <circle cx="100" cy="32" r="4.5" fill="#e11d48" stroke="#ffffff" stroke-width="1" />
          <circle cx="82" cy="36" r="3.5" fill="#00236f" stroke="#ffffff" stroke-width="1" />
          <circle cx="118" cy="36" r="3.5" fill="#10b981" stroke="#ffffff" stroke-width="1" />
        </g>
      `;

    // -------------------- FLAIR & COMPANIONS (slot: "flair") --------------------
    case "boba_tea":
      return `
        <g transform="translate(14, 128)">
          <rect x="19" y="0" width="6" height="24" rx="2" transform="rotate(-10 19 0)" fill="#f43f5e" stroke="#881337" stroke-width="1.5" />
          <polygon points="6,18 38,18 34,62 10,62" fill="#fbcfe8" stroke="#9d174d" stroke-width="2.2" />
          <polygon points="8.5,45 35.5,45 34,62 10,62" fill="#86efac" />
          <path d="M 4 18 Q 22 4 40 18 Z" fill="#ffffff" fill-opacity="0.75" stroke="#9d174d" stroke-width="2" />
          <circle cx="15" cy="56" r="3" fill="#292524" />
          <circle cx="22" cy="57" r="3" fill="#292524" />
          <circle cx="29" cy="55" r="3" fill="#292524" />
          <circle cx="18" cy="50" r="2.8" fill="#292524" />
          <circle cx="26" cy="50" r="2.8" fill="#292524" />
        </g>
      `;

    case "robin_friend":
      return `
        <g transform="translate(136, 122)">
          <ellipse cx="22" cy="24" rx="15" ry="13" fill="#0284c7" stroke="#0c4a6e" stroke-width="2" />
          <ellipse cx="18" cy="26" rx="9" ry="8" fill="#fb7185" />
          <ellipse cx="27" cy="24" rx="7" ry="4.5" transform="rotate(-15 27 24)" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.5" />
          <circle cx="15" cy="20" r="2.4" fill="#0f172a" />
          <circle cx="14.3" cy="19.2" r="0.9" fill="#ffffff" />
          <polygon points="7,21 2,23 7,25" fill="#facc15" stroke="#78350f" stroke-width="1.2" />
          <text x="2" y="10" font-size="14" font-weight="900" fill="#00236f">♪</text>
        </g>
      `;

    case "magic_sparkles":
      return `
        <g>
          <polygon points="32,36 35,44 43,47 35,50 32,58 29,50 21,47 29,44" fill="#facc15" stroke="#ca8a04" stroke-width="1" />
          <polygon points="168,38 171,45 178,48 171,51 168,58 165,51 158,48 165,45" fill="#facc15" stroke="#ca8a04" stroke-width="1" />
          <polygon points="26,108 28,113 33,115 28,117 26,122 24,117 19,115 24,113" fill="#ec4899" />
          <polygon points="172,106 174,111 179,113 174,115 172,120 170,115 165,113 170,111" fill="#38bdf8" />
          <circle cx="42" cy="82" r="3" fill="#fde047" />
          <circle cx="158" cy="82" r="3" fill="#f472b6" />
        </g>
      `;

    default:
      return "";
  }
}

function resolveAvatarConfig(avatarOrAccId) {
  const defaultSlots = { neck: "coombe_bow", eyes: null, head: null, flair: null };
  const prof = state.data?.profile;

  if (avatarOrAccId && typeof avatarOrAccId === "object") {
    return {
      equipped_accessories: { ...defaultSlots, ...(avatarOrAccId.equipped_accessories || {}) },
      equipped_background: avatarOrAccId.equipped_background || prof?.equipped_background || "savanna_sunrise",
    };
  }

  if (prof && (!avatarOrAccId || avatarOrAccId === prof.equipped_accessory)) {
    return {
      equipped_accessories: { ...defaultSlots, ...(prof.equipped_accessories || {}) },
      equipped_background: prof.equipped_background || "savanna_sunrise",
    };
  }

  const accList = state.data?.accessories || [];
  const found = accList.find((a) => a.id === avatarOrAccId);
  const slot = found ? found.slot : "neck";
  return {
    equipped_accessories: { ...defaultSlots, neck: null, [slot]: avatarOrAccId || "coombe_bow" },
    equipped_background: prof?.equipped_background || "savanna_sunrise",
  };
}

function renderGiraffeSVG(avatarOrAccId = "coombe_bow", mood = "idle") {
  const config = resolveAvatarConfig(avatarOrAccId);
  const slots = config.equipped_accessories || {};
  const backgroundMarkup = renderBackgroundSVG(config.equipped_background);

  let eyesMarkup = `
    <circle cx="82" cy="78" r="6.2" fill="#071747" />
    <circle cx="118" cy="78" r="6.2" fill="#071747" />
    <circle cx="80" cy="75.8" r="2.3" fill="#ffffff" />
    <circle cx="116" cy="75.8" r="2.3" fill="#ffffff" />
  `;
  let mouthMarkup = `
    <path d="M 90 107 Q 100 116 110 107" stroke="#78350f" stroke-width="3.4" fill="none" stroke-linecap="round" />
  `;
  const cheeksMarkup = `
    <ellipse cx="73" cy="98" rx="6.8" ry="4" fill="#fb7185" opacity="0.48" />
    <ellipse cx="127" cy="98" rx="6.8" ry="4" fill="#fb7185" opacity="0.48" />
  `;

  if (mood === "happy") {
    eyesMarkup = `
      <path d="M 75 78 Q 82 70 89 78" stroke="#071747" stroke-width="3.6" fill="none" stroke-linecap="round" />
      <path d="M 111 78 Q 118 70 125 78" stroke="#071747" stroke-width="3.6" fill="none" stroke-linecap="round" />
    `;
    mouthMarkup = `
      <path d="M 86 105 Q 100 120 114 105 Z" fill="#e11d48" stroke="#78350f" stroke-width="2.5" />
    `;
  } else if (mood === "thinking") {
    eyesMarkup = `
      <circle cx="84" cy="75" r="6" fill="#071747" />
      <circle cx="120" cy="75" r="6" fill="#071747" />
      <circle cx="82" cy="73" r="2.2" fill="#ffffff" />
      <circle cx="118" cy="73" r="2.2" fill="#ffffff" />
      <path d="M 74 65 Q 82 61 90 66" stroke="#78350f" stroke-width="2.6" fill="none" stroke-linecap="round" />
      <path d="M 110 66 Q 118 60 126 64" stroke="#78350f" stroke-width="2.6" fill="none" stroke-linecap="round" />
    `;
    mouthMarkup = `
      <path d="M 92 109 Q 100 107 108 110" stroke="#78350f" stroke-width="3" fill="none" stroke-linecap="round" />
    `;
  } else if (mood === "encouraging") {
    mouthMarkup = `
      <path d="M 88 106 Q 100 118 112 106" stroke="#78350f" stroke-width="3.5" fill="none" stroke-linecap="round" />
    `;
  }

  const layeredAccessoriesMarkup = ["neck", "eyes", "head", "flair"]
    .map((slotKey) => (slots[slotKey] ? renderAccessoryLayerSVG(slots[slotKey]) : ""))
    .join("\n");

  return `
    <svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gigi the Study Giraffe">
      ${backgroundMarkup}

      <!-- Ossicones -->
      <line x1="83" y1="52" x2="77" y2="27" stroke="#f59e0b" stroke-width="6" stroke-linecap="round" />
      <line x1="117" y1="52" x2="123" y2="27" stroke="#f59e0b" stroke-width="6" stroke-linecap="round" />
      <circle cx="76" cy="25" r="7" fill="#92400e" />
      <circle cx="124" cy="25" r="7" fill="#92400e" />

      <!-- Ears -->
      <ellipse cx="56" cy="64" rx="14" ry="8" transform="rotate(-22 56 64)" fill="#fbbf24" stroke="#b45309" stroke-width="2" />
      <ellipse cx="56" cy="64" rx="8" ry="4" transform="rotate(-22 56 64)" fill="#fda4af" />
      <ellipse cx="144" cy="64" rx="14" ry="8" transform="rotate(22 144 64)" fill="#fbbf24" stroke="#b45309" stroke-width="2" />
      <ellipse cx="144" cy="64" rx="8" ry="4" transform="rotate(22 144 64)" fill="#fda4af" />

      <!-- Neck -->
      <path d="M 80 118 L 74 198 L 126 198 L 120 118 Z" fill="#fbbf24" stroke="#b45309" stroke-width="2.2" />
      <circle cx="90" cy="136" r="7" fill="#92400e" opacity="0.78" />
      <circle cx="111" cy="150" r="8.5" fill="#92400e" opacity="0.78" />
      <circle cx="88" cy="172" r="9" fill="#92400e" opacity="0.78" />
      <circle cx="113" cy="182" r="6.5" fill="#92400e" opacity="0.78" />

      <!-- Head -->
      <ellipse cx="100" cy="82" rx="38" ry="34" fill="#fbbf24" stroke="#b45309" stroke-width="2.2" />
      <circle cx="72" cy="62" r="5" fill="#92400e" opacity="0.65" />
      <circle cx="128" cy="64" r="5.5" fill="#92400e" opacity="0.65" />

      <!-- Muzzle -->
      <ellipse cx="100" cy="100" rx="26" ry="19" fill="#fef3c7" stroke="#d97706" stroke-width="1.8" />
      <circle cx="91" cy="95" r="2.6" fill="#78350f" />
      <circle cx="109" cy="95" r="2.6" fill="#78350f" />

      ${cheeksMarkup}
      ${eyesMarkup}
      ${mouthMarkup}
      ${layeredAccessoriesMarkup}
    </svg>
  `;
}

/* ==========================================================================
   3. API HELPER & TOAST NOTIFICATIONS
   ========================================================================== */

function getOrCreateDeviceId() {
  try {
    let devId = localStorage.getItem("malak_hub_device_id");
    if (!devId || devId.length < 8) {
      const rand = Array.from(crypto.getRandomValues(new Uint8Array(10)))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      devId = `dev-${rand}`;
      localStorage.setItem("malak_hub_device_id", devId);
    }
    return devId;
  } catch (_) {
    return "";
  }
}

async function apiFetch(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  const devId = getOrCreateDeviceId();
  if (devId) {
    headers["X-Device-Id"] = devId;
  }
  if (state.token) {
    headers["X-Auth-Token"] = state.token;
  }
  const response = await fetch(path, {
    ...options,
    headers,
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && path !== "/api/login") {
    lockHub();
    throw new Error(data.error || "Session expired. Please unlock your Hub.");
  }
  if (!response.ok) {
    throw new Error(data.error || data.message || "Request failed");
  }
  return data;
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3600);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ==========================================================================
   4. AUTHENTICATION, BOOTSTRAP & NAVIGATION
   ========================================================================== */

function lockHub() {
  state.token = "";
  sessionStorage.removeItem("malak_hub_token");
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("lock-screen").classList.remove("hidden");
  document.getElementById("lock-giraffe-svg").innerHTML = renderGiraffeSVG("coombe_bow", "idle");
  const pwdInput = document.getElementById("login-password");
  if (pwdInput) {
    pwdInput.value = "";
    pwdInput.focus();
  }
}

async function loadBootstrap() {
  try {
    const data = await apiFetch("/api/bootstrap");
    state.data = data;
    if (!state.spotlightTopicId && data.topics.length > 0) {
      // Default spotlight to Science or Maths first topic
      const sciTopic = data.topics.find((t) => t.subject_id === "science") || data.topics[0];
      state.spotlightTopicId = sciTopic.id;
    }
    document.getElementById("lock-screen").classList.add("hidden");
    document.getElementById("app-shell").classList.remove("hidden");
    renderAllViews();
  } catch (err) {
    lockHub();
  }
}

function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tabId}`);
  });
}

function renderAllViews() {
  if (!state.data) return;
  renderHeaderAndHero();
  renderSecurityAlertBannerAndPanel();
  renderDashboard();
  renderCheatSheetsTab();
  renderQuizBuilderTab();
  renderQuestionBankTab();
  renderWardrobeTab();
}

function formatSecurityTimestamp(isoStr) {
  if (!isoStr) return "";
  try {
    const d = new Date(isoStr);
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (_) {
    return isoStr;
  }
}

function renderSecurityAlertBannerAndPanel() {
  const sec = state.data?.security;
  const banner = document.getElementById("security-alert-banner");
  if (!sec || !banner) return;

  const alerts = sec.unacknowledged_alerts || [];
  if (alerts.length === 0) {
    banner.classList.add("hidden");
    banner.innerHTML = "";
  } else {
    banner.classList.remove("hidden");
    const itemsHtml = alerts
      .slice(0, 5)
      .map((a) => {
        const isFailed = a.event_type === "failed_password" || a.event_type === "rate_limited";
        const icon = a.event_type === "rate_limited" ? "🛑" : isFailed ? "⚠️" : "📱";
        const ipBadgeClass = a.ip_type === "External IP" ? "sec-ip-badge external" : "sec-ip-badge lan";
        const ipIcon = a.ip_type === "External IP" ? "🌐" : "🏠";
        const trustBtn =
          a.event_type === "success" && a.device_id
            ? `<button type="button" class="tactile-btn btn btn-emerald btn-xs" data-trust-device="${escapeHtml(
                a.device_id
              )}">✅ Trust This Device</button>`
            : "";

        return `
          <div class="security-alert-item">
            <div class="security-alert-item-main">
              <span class="sec-alert-icon">${icon}</span>
              <div>
                <div class="sec-alert-reason">${escapeHtml(a.alert_reason || "New security event")}</div>
                <div class="sec-alert-meta">
                  <strong>Device:</strong> ${escapeHtml(a.device_name || "Unknown Device")}
                  <span class="sec-dot">•</span>
                  <strong>IP:</strong> <code>${escapeHtml(a.ip_address)}</code>
                  <span class="${ipBadgeClass}">${ipIcon} ${escapeHtml(a.ip_type)}</span>
                  <span class="sec-dot">•</span>
                  <span>${escapeHtml(formatSecurityTimestamp(a.created_at))}</span>
                </div>
              </div>
            </div>
            <div class="security-alert-item-actions">
              ${trustBtn}
            </div>
          </div>
        `;
      })
      .join("");

    banner.innerHTML = `
      <div class="security-alert-header">
        <div class="security-alert-title-row">
          <span class="material-symbols-outlined">shield_lock</span>
          <div>
            <strong>Security &amp; Device Login Alert (${alerts.length} new event${
      alerts.length === 1 ? "" : "s"
    })</strong>
            <p class="security-alert-sub">
              Malak's Hub detected a login from a new/untrusted device, a new outside IP address, or a failed password attempt.
            </p>
          </div>
        </div>
        <div class="security-alert-top-btns">
          <button type="button" class="tactile-btn btn btn-outline btn-xs" data-open-security-settings="1">
            🛡️ View Full Device &amp; IP Log
          </button>
          <button type="button" class="tactile-btn btn btn-coral btn-xs" data-revoke-other-sessions="1">
            🚫 Log Out Other Devices
          </button>
          <button type="button" class="tactile-btn btn btn-primary btn-xs" data-ack-all-alerts="1">
            ✖ Dismiss Alert${alerts.length === 1 ? "" : "s"}
          </button>
        </div>
      </div>
      <div class="security-alert-list">${itemsHtml}</div>
    `;
  }

  // Render Settings -> Security & Devices Panel
  const sessPill = document.getElementById("security-active-sessions-pill");
  if (sessPill) {
    const count = sec.active_sessions_count || 1;
    sessPill.textContent = `${count} Active Session${count === 1 ? "" : "s"}`;
  }

  const devContainer = document.getElementById("security-devices-list");
  if (devContainer) {
    const devices = sec.known_devices || [];
    if (devices.length === 0) {
      devContainer.innerHTML = `<div class="card-subtitle">No devices recorded yet.</div>`;
    } else {
      devContainer.innerHTML = devices
        .map((d) => {
          const trustBadge = d.is_trusted
            ? `<span class="sec-trust-badge trusted">✅ Trusted</span>`
            : `<span class="sec-trust-badge untrusted">⚠️ Untrusted</span>`;
          const currTag = d.is_current ? `<span class="sec-current-tag">This Device</span>` : "";
          const ipBadgeClass = d.ip_type === "External IP" ? "sec-ip-badge external" : "sec-ip-badge lan";
          const ipIcon = d.ip_type === "External IP" ? "🌐" : "🏠";

          return `
            <div class="security-row-card">
              <div class="security-row-top">
                <div>
                  <strong>${escapeHtml(d.device_name)}</strong>
                  ${currTag}
                  ${trustBadge}
                </div>
                <div class="security-row-btns">
                  <button
                    type="button"
                    class="tactile-btn btn btn-outline btn-xs"
                    data-rename-device="${escapeHtml(d.device_id)}"
                    data-current-name="${escapeHtml(d.device_name)}"
                  >
                    ✏️ Rename
                  </button>
                  <button
                    type="button"
                    class="tactile-btn btn ${d.is_trusted ? "btn-outline" : "btn-emerald"} btn-xs"
                    data-toggle-trust-device="${escapeHtml(d.device_id)}"
                    data-target-trust="${d.is_trusted ? "0" : "1"}"
                  >
                    ${d.is_trusted ? "Untrust" : "✅ Trust"}
                  </button>
                </div>
              </div>
              <div class="sec-alert-meta mt-xs">
                <strong>Last IP:</strong> <code>${escapeHtml(d.last_ip)}</code>
                <span class="${ipBadgeClass}">${ipIcon} ${escapeHtml(d.ip_type)}</span>
                <span class="sec-dot">•</span>
                <span>Logins: ${d.login_count}</span>
                <span class="sec-dot">•</span>
                <span>Last seen: ${escapeHtml(formatSecurityTimestamp(d.last_seen))}</span>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  const eventsContainer = document.getElementById("security-events-list");
  if (eventsContainer) {
    const events = sec.recent_logins || [];
    if (events.length === 0) {
      eventsContainer.innerHTML = `<div class="card-subtitle">No login history recorded yet.</div>`;
    } else {
      eventsContainer.innerHTML = events
        .slice(0, 15)
        .map((ev) => {
          const badge =
            ev.event_type === "success"
              ? `<span class="sec-ev-badge ok">✅ Login Success</span>`
              : ev.event_type === "rate_limited"
              ? `<span class="sec-ev-badge err">🛑 Brute-Force Blocked</span>`
              : `<span class="sec-ev-badge err">❌ Wrong Password</span>`;
          const ipBadgeClass = ev.ip_type === "External IP" ? "sec-ip-badge external" : "sec-ip-badge lan";
          const ipIcon = ev.ip_type === "External IP" ? "🌐" : "🏠";

          return `
            <div class="security-row-card">
              <div class="security-row-top">
                <div>
                  ${badge}
                  <strong>${escapeHtml(ev.device_name || "Unknown Device")}</strong>
                </div>
                <span class="sec-time-label">${escapeHtml(formatSecurityTimestamp(ev.created_at))}</span>
              </div>
              <div class="sec-alert-meta mt-xs">
                <strong>IP:</strong> <code>${escapeHtml(ev.ip_address)}</code>
                <span class="${ipBadgeClass}">${ipIcon} ${escapeHtml(ev.ip_type)}</span>
                ${
                  ev.alert_reason
                    ? `<span class="sec-dot">•</span><span class="coral-sublabel">${escapeHtml(
                        ev.alert_reason
                      )}</span>`
                    : ""
                }
              </div>
            </div>
          `;
        })
        .join("");
    }
  }
}

/* ==========================================================================
   5. HEADER, HERO GIRAFFE & DASHBOARD RENDERING
   ========================================================================== */

function renderHeaderAndHero() {
  const { profile, stats, topics, questions } = state.data;
  const equipped = profile.equipped_accessory || "coombe_bow";
  const lvl = profile.level || 1;

  document.getElementById("header-mini-giraffe").innerHTML = renderGiraffeSVG(equipped, "happy");
  document.getElementById("header-rank-title").textContent = `Savanna Scholar Lv. ${lvl}`;

  document.getElementById("header-streak").textContent = `${profile.streak_days || 1} Day Streak`;
  document.getElementById("header-level").textContent = `Lv ${lvl} Scholar`;
  document.getElementById("header-xp").textContent = `${profile.xp || 0} XP`;
  document.getElementById("header-next-xp").textContent = `/ ${profile.next_level_xp || 100} XP`;
  document.getElementById("header-xp-bar").style.width = `${Math.max(10, profile.level_progress_pct || 10)}%`;

  const trickyCount = stats.mistake_bank_count || 0;
  document.getElementById("header-mistakes").textContent = `${trickyCount} Tricky Left`;
  document.getElementById("hero-crush-btn-label").textContent =
    trickyCount > 0 ? `Crush My ${trickyCount} Tricky Question${trickyCount === 1 ? "" : "s"}` : "Practice Tricky Questions";

  document.getElementById("nav-cs-count").textContent = topics.length;
  document.getElementById("nav-q-count").textContent = questions.length;

  // Render Gigi on Dashboard Hero
  document.getElementById("dashboard-giraffe-svg").innerHTML = renderGiraffeSVG(equipped, "idle");

  // Snapshot 2x2 metrics
  document.getElementById("stat-overall-accuracy").textContent = `${stats.overall_accuracy}%`;
  document.getElementById("stat-questions-answered").textContent = stats.total_questions_answered;
  document.getElementById("stat-memorized-points").textContent = `${stats.memorized_points_total} / ${stats.cheatsheet_points_total}`;
  document.getElementById("stat-quizzes-taken").textContent = stats.total_quizzes_taken;
}

function renderDashboard() {
  const { subjects, topics, mistakes, recent_attempts, saved_quizzes } = state.data;

  // 1. Saved Custom Quizzes Strip
  const sqContainer = document.getElementById("dashboard-saved-quizzes");
  if (saved_quizzes.length === 0) {
    sqContainer.innerHTML = `<span class="card-subtitle">No saved presets yet — save your favorite mix in the Custom Quiz Builder!</span>`;
  } else {
    sqContainer.innerHTML = saved_quizzes
      .map(
        (sq) => `
        <button type="button" class="tactile-btn btn btn-outline btn-sm" data-launch-preset="${escapeHtml(sq.id)}">
          ▶️ ${escapeHtml(sq.title)}
        </button>
      `
      )
      .join("");
  }

  // 2. Department filter buttons state
  document.querySelectorAll("[data-dept-filter]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.deptFilter === state.dashboardDeptFilter);
  });

  const deptMap = {
    stem: new Set(["maths", "science", "computer_science"]),
    langs: new Set(["english", "french", "latin"]),
    humanities: new Set(["history", "geography", "religious_studies"]),
  };

  const filteredSubjects = subjects.filter((s) => {
    if (state.dashboardDeptFilter === "all") return true;
    return deptMap[state.dashboardDeptFilter]?.has(s.id);
  });

  // 3. 9 Coombe Girls' School Subject Bento Cards
  const subjectsGrid = document.getElementById("subjects-grid");
  subjectsGrid.innerHTML = filteredSubjects
    .map((subj) => {
      const topicPills = subj.topics
        .map(
          (t) => `
          <span class="mini-topic-pill" data-open-cs="${escapeHtml(t.id)}" title="Open Topic Cheat Sheet">
            ${escapeHtml(t.name.replace(/^Topic \d+:\s*/i, ""))}
          </span>
        `
        )
        .join("");

      return `
        <div class="subject-card" style="border-bottom-color: ${escapeHtml(subj.color)}">
          <div>
            <div class="subject-card-top">
              <div class="subject-icon-title">
                <div class="subject-emoji" style="background: ${escapeHtml(subj.color)}">${escapeHtml(
        subj.icon
      )}</div>
                <div>
                  <h3>${escapeHtml(subj.name)}</h3>
                  <span class="subject-meta-sub">
                    ${subj.topics.length} Cheat Sheets • ${subj.question_count} Questions
                  </span>
                </div>
              </div>
              <span class="mastery-pct-label" style="color: ${escapeHtml(subj.color)}">${
        subj.mastery_pct
      }%</span>
            </div>

            <div class="candy-bar-track mt-sm" title="${subj.mastered_count} of ${
        subj.question_count
      } questions mastered">
              <div class="candy-bar-fill" style="width: ${Math.max(
                8,
                subj.mastery_pct
              )}%; background: ${escapeHtml(subj.color)}">
                <div class="candy-bar-shine"></div>
              </div>
            </div>

            <div class="subject-topics-preview">
              ${topicPills}
            </div>
          </div>

          <div class="subject-card-actions">
            <button
              type="button"
              class="tactile-btn btn btn-primary btn-sm"
              style="background: ${escapeHtml(subj.color)}; border-color: ${escapeHtml(subj.color)};"
              data-practice-subject="${escapeHtml(subj.id)}"
            >
              <span class="material-symbols-outlined" style="font-size:16px;">quiz</span>
              <span>Practice Quiz</span>
            </button>
            <button type="button" class="tactile-btn btn btn-outline btn-sm" data-view-subject-cs="${escapeHtml(
              subj.id
            )}">
              <span class="material-symbols-outlined" style="font-size:16px;">menu_book</span>
              <span>Cheat Sheets (${subj.topics.length})</span>
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  // 4. Mistake Crusher Stack
  document.getElementById("mistake-crusher-subtitle").textContent =
    mistakes.length === 0
      ? "All clear! Zero tricky questions pending"
      : `${mistakes.length} Question${mistakes.length === 1 ? "" : "s"} to Conquer today`;

  const mistakeList = document.getElementById("mistake-bank-list");
  if (mistakes.length === 0) {
    mistakeList.innerHTML = `
      <div class="mistake-item" style="border-bottom-color: var(--emerald-rim);">
        <div>
          <div class="mistake-item-title">🎉 Zero tricky questions right now!</div>
          <div class="mistake-item-sub">Any question you miss in a quiz will automatically appear here with its linked Cheat Sheet.</div>
        </div>
      </div>
    `;
  } else {
    mistakeList.innerHTML = mistakes
      .map(
        (m) => `
        <div class="mistake-item" style="border-bottom-color: var(--error);">
          <div style="flex:1;">
            <div class="mistake-item-sub" style="color: var(--primary); font-weight:800;">
              ${escapeHtml(m.topic_name)}
            </div>
            <div class="mistake-item-title">${escapeHtml(m.prompt)}</div>
            <div class="mistake-item-sub mt-xs">
              💡 Key Point: ${escapeHtml(m.key_point)}
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:0.35rem;">
            <button
              type="button"
              class="tactile-btn btn btn-emerald btn-sm"
              data-retry-single-q="${escapeHtml(m.id)}"
            >
              🎯 Retry
            </button>
            <button
              type="button"
              class="tactile-btn btn btn-outline btn-sm"
              data-open-cs="${escapeHtml(m.topic_id)}"
              data-highlight-kp="${escapeHtml(m.key_point)}"
            >
              📖 Sheet
            </button>
          </div>
        </div>
      `
      )
      .join("");
  }

  // 5. Recent Quiz Sessions
  const attemptsList = document.getElementById("recent-attempts-list");
  if (recent_attempts.length === 0) {
    attemptsList.innerHTML = `
      <div class="attempt-item">
        <div class="mistake-item-sub">No quizzes completed yet — start your first quiz above to earn your First Steps badge!</div>
      </div>
    `;
  } else {
    attemptsList.innerHTML = recent_attempts
      .slice(0, 6)
      .map((a) => {
        const dateStr = new Date(a.created_at).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        });
        return `
          <div class="attempt-item">
            <div>
              <div class="mistake-item-title">${escapeHtml(a.title)}</div>
              <div class="mistake-item-sub">
                ${a.mode === "exam" ? "⏱️ Exam Mode" : "🌱 Practice Mode"} • ${dateStr}
              </div>
            </div>
            <div style="text-align: right;">
              <strong style="color: var(--primary); font-weight:900;">${a.score} / ${a.total} (${a.percentage}%)</strong>
              <div class="mistake-item-sub" style="color: var(--emerald-rim); font-weight:800;">+${a.xp_earned} XP</div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // 6. Interactive Spotlight Cheat Sheet Workbench on Dashboard
  renderDashboardSpotlightCheatSheet();
}

function renderDashboardSpotlightCheatSheet() {
  const { subjects, topics } = state.data;
  const subjectsById = Object.fromEntries(subjects.map((s) => [s.id, s]));
  const selectEl = document.getElementById("spotlight-topic-select");

  selectEl.innerHTML = topics
    .map((t) => {
      const s = subjectsById[t.subject_id] || { icon: "📚", name: t.subject_id };
      return `<option value="${escapeHtml(t.id)}" ${
        t.id === state.spotlightTopicId ? "selected" : ""
      }>${escapeHtml(s.icon)} ${escapeHtml(s.name)} — ${escapeHtml(t.name)}</option>`;
    })
    .join("");

  const topic = topics.find((t) => t.id === state.spotlightTopicId) || topics[0];
  if (!topic) return;
  const subj = subjectsById[topic.subject_id] || { icon: "📚", name: topic.subject_id };
  const memSet = new Set(topic.memorized_keys || []);

  const tableRows = (topic.reference_table || [])
    .map(
      (r) => `
      <tr>
        <td><strong>${escapeHtml(r.term)}</strong></td>
        <td>${escapeHtml(r.detail)}</td>
      </tr>
    `
    )
    .join("");

  const checklistHtml = (topic.all_key_points || [])
    .map((pt, idx) => {
      const pointKey = `pt-${idx}`;
      const isMem = memSet.has(pointKey);
      return `
        <label class="spotlight-check-card ${isMem ? "memorized" : ""}">
          <input
            type="checkbox"
            class="cs-point-checkbox"
            data-mem-topic="${escapeHtml(topic.id)}"
            data-mem-key="${escapeHtml(pointKey)}"
            ${isMem ? "checked" : ""}
          />
          <span>${escapeHtml(pt)} <strong>(+5 XP)</strong></span>
        </label>
      `;
    })
    .join("");

  document.getElementById("dashboard-spotlight-cs").innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.65rem;">
      <div>
        <span class="subject-tag">${escapeHtml(subj.icon)} ${escapeHtml(subj.name)}</span>
        <h4 style="font-size:1.12rem; font-weight:900; color:var(--primary); margin-top:0.25rem;">
          ${escapeHtml(topic.name)}
        </h4>
      </div>
      <div style="display:flex; gap:0.45rem;">
        <button type="button" class="tactile-btn btn btn-outline btn-sm" data-open-cs="${escapeHtml(topic.id)}">
          🖨️ Full / Print Sheet
        </button>
        <button type="button" class="tactile-btn btn btn-emerald btn-sm" data-practice-topic="${escapeHtml(
          topic.id
        )}">
          🎯 Quiz This Topic (${topic.question_count})
        </button>
      </div>
    </div>

    <p class="card-subtitle mb-sm">${escapeHtml(topic.summary)}</p>

    ${
      tableRows
        ? `
      <div class="table-wrap mb-sm">
        <table class="cs-ref-table">
          <thead>
            <tr>
              <th>Term / Concept</th>
              <th>Year 8 Rule / Formula / Definition</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    `
        : ""
    }

    <div>
      <strong style="font-size:0.84rem; color:var(--primary);">
        ✅ Malak's Active Recall Checklist (${topic.memorized_count} / ${topic.total_points_count} Memorized):
      </strong>
      <div class="spotlight-checklist-grid">
        ${checklistHtml}
      </div>
    </div>

    <div class="cs-exam-tip-box mt-sm">
      <div class="exam-tip-header">
        <span>🦒</span>
        <strong>Gigi's Coombe Girls' Exam Tip:</strong>
        <span class="crucial-mark-pill">Crucial Mark</span>
      </div>
      <p>${escapeHtml(topic.exam_tip)}</p>
    </div>
  `;
}

/* ==========================================================================
   6. CHEAT SHEETS & KEY POINTS LIBRARY TAB
   ========================================================================== */

function renderCheatSheetsTab() {
  const { subjects, topics } = state.data;
  const subjectsById = Object.fromEntries(subjects.map((s) => [s.id, s]));

  const pillsContainer = document.getElementById("cs-subject-pills");
  const allPills = [
    { id: "all", label: `🌈 All Subjects (${topics.length})` },
    ...subjects.map((s) => ({
      id: s.id,
      label: `${s.icon} ${s.name} (${s.topics.length})`,
    })),
  ];
  pillsContainer.innerHTML = allPills
    .map(
      (p) => `
      <button type="button" class="filter-pill ${
        state.csSubjectFilter === p.id ? "active" : ""
      }" data-cs-subj="${escapeHtml(p.id)}">
        ${escapeHtml(p.label)}
      </button>
    `
    )
    .join("");

  const memBtn = document.getElementById("cs-memory-mode-btn");
  memBtn.textContent = state.csMemoryMode
    ? "🙈 Flashcard Memory Mode: ON (Click/Hover to Reveal)"
    : "🙈 Flashcard Memory Mode: OFF";
  memBtn.classList.toggle("active-toggle", state.csMemoryMode);

  const starBtn = document.getElementById("cs-starred-only-btn");
  starBtn.classList.toggle("active-toggle", state.csStarredOnly);

  const grid = document.getElementById("cheatsheets-grid");
  grid.classList.toggle("memory-mode-active", state.csMemoryMode);

  const q = state.csSearchQuery.trim().toLowerCase();
  const filteredTopics = topics.filter((t) => {
    if (state.csSubjectFilter !== "all" && t.subject_id !== state.csSubjectFilter) return false;
    if (state.csStarredOnly && !t.is_starred) return false;
    if (q) {
      const hay = [
        t.name,
        t.summary,
        t.exam_tip,
        ...(t.all_key_points || []),
        ...(t.reference_table || []).map((r) => `${r.term} ${r.detail}`),
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filteredTopics.length === 0) {
    grid.innerHTML = `
      <div class="tactile-card rim-blue">
        <h3>No Cheat Sheets matched your filter</h3>
        <p class="card-subtitle">Try clearing the search box or switching back to "All Subjects".</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filteredTopics
    .map((t) => {
      const subj = subjectsById[t.subject_id] || { name: t.subject_id, icon: "📚", color: "#00236f" };
      const memorizedSet = new Set(t.memorized_keys || []);

      const pointsHtml = (t.all_key_points || [])
        .map((pt, idx) => {
          const pointKey = `pt-${idx}`;
          const isMem = memorizedSet.has(pointKey);
          return `
            <li class="cs-point-item ${isMem ? "memorized" : ""}">
              <input
                type="checkbox"
                class="cs-point-checkbox"
                data-mem-topic="${escapeHtml(t.id)}"
                data-mem-key="${escapeHtml(pointKey)}"
                ${isMem ? "checked" : ""}
                title="Tick when memorized (+5 XP!)"
              />
              <span class="cs-point-text">${escapeHtml(pt)}</span>
            </li>
          `;
        })
        .join("");

      const tableRowsHtml = (t.reference_table || [])
        .map(
          (row) => `
          <tr>
            <td><strong>${escapeHtml(row.term)}</strong></td>
            <td>${escapeHtml(row.detail)}</td>
          </tr>
        `
        )
        .join("");

      return `
        <article class="cheatsheet-card" style="border-bottom-color: ${escapeHtml(subj.color)}">
          <div class="cs-card-header">
            <div>
              <span class="subject-tag">${escapeHtml(subj.icon)} ${escapeHtml(subj.name)}</span>
              <h3 class="cs-card-title">${escapeHtml(t.name)}</h3>
            </div>
            <button
              type="button"
              class="star-btn ${t.is_starred ? "starred" : ""}"
              data-star-topic="${escapeHtml(t.id)}"
              title="Bookmark this Cheat Sheet"
            >
              ${t.is_starred ? "⭐ Starred" : "☆ Star"}
            </button>
          </div>

          <p class="card-subtitle">${escapeHtml(t.summary)}</p>

          <div>
            <div style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:800; margin-bottom:0.4rem;">
              <span>📌 Key Points to Memorize</span>
              <span style="color: var(--emerald-rim);">${t.memorized_count} / ${t.total_points_count} Memorized</span>
            </div>
            <ul class="cs-points-list">
              ${pointsHtml}
            </ul>
          </div>

          ${
            tableRowsHtml
              ? `
            <details>
              <summary style="cursor:pointer; font-weight:800; font-size:0.85rem; color:var(--primary);">
                📊 Formula / Grammar / Reference Table (${t.reference_table.length} items)
              </summary>
              <div class="table-wrap mt-xs">
                <table class="cs-ref-table">
                  <thead>
                    <tr><th>Term / Concept</th><th>Rule / Formula / Detail</th></tr>
                  </thead>
                  <tbody>${tableRowsHtml}</tbody>
                </table>
              </div>
            </details>
          `
              : ""
          }

          <div class="cs-exam-tip-box">
            <div class="exam-tip-header">
              <span>🦒</span>
              <strong>Gigi's CGS Exam Tip:</strong>
              <span class="crucial-mark-pill">Crucial Mark</span>
            </div>
            <p>${escapeHtml(t.exam_tip)}</p>
          </div>

          <div class="cs-add-point-row">
            <input
              type="text"
              placeholder="➕ Add your own study note or teacher tip..."
              id="add-pt-input-${escapeHtml(t.id)}"
            />
            <button type="button" class="tactile-btn btn btn-outline btn-sm" data-add-pt-topic="${escapeHtml(
              t.id
            )}">
              Add
            </button>
          </div>

          <div class="cs-card-footer">
            <span class="subject-meta-sub">
              ${t.question_count} Questions (${t.mcq_count} MCQ, ${t.non_mcq_count} Written) • ${
        t.mastery_pct
      }% Mastered
            </span>
            <div style="display:flex; gap:0.4rem;">
              <button type="button" class="tactile-btn btn btn-outline btn-sm" data-open-cs="${escapeHtml(t.id)}">
                🖨️ Print
              </button>
              <button type="button" class="tactile-btn btn btn-emerald btn-sm" data-practice-topic="${escapeHtml(
                t.id
              )}">
                🎯 Quiz Topic
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

/* ==========================================================================
   7. TOPIC CHEAT SHEET MODAL (OPENS OVER QUIZ OR DASHBOARD)
   ========================================================================== */

function openCheatSheetModal(topicId, highlightKeyPoint = "") {
  if (!state.data) return;
  const topic = state.data.topics.find((t) => t.id === topicId);
  if (!topic) return;
  const subj = state.data.subjects.find((s) => s.id === topic.subject_id) || {
    name: topic.subject_id,
    icon: "📚",
  };

  document.getElementById("csd-subject-badge").textContent = `${subj.icon} ${subj.name}`;
  document.getElementById("csd-title").textContent = topic.name;
  document.getElementById("csd-summary").textContent = topic.summary;

  const hlBox = document.getElementById("csd-highlighted-keypoint-box");
  if (highlightKeyPoint) {
    hlBox.classList.remove("hidden");
    document.getElementById("csd-highlighted-keypoint").textContent = highlightKeyPoint;
  } else {
    hlBox.classList.add("hidden");
  }

  const memSet = new Set(topic.memorized_keys || []);
  document.getElementById("csd-keypoints-list").innerHTML = (topic.all_key_points || [])
    .map((pt, idx) => {
      const pointKey = `pt-${idx}`;
      const isMem = memSet.has(pointKey);
      return `
        <li class="cs-point-item ${isMem ? "memorized" : ""}">
          <input
            type="checkbox"
            class="cs-point-checkbox"
            data-mem-topic="${escapeHtml(topic.id)}"
            data-mem-key="${escapeHtml(pointKey)}"
            ${isMem ? "checked" : ""}
          />
          <span>${escapeHtml(pt)}</span>
        </li>
      `;
    })
    .join("");

  const tableSection = document.getElementById("csd-table-section");
  const tableBody = document.getElementById("csd-table-body");
  if (topic.reference_table && topic.reference_table.length > 0) {
    tableSection.classList.remove("hidden");
    tableBody.innerHTML = topic.reference_table
      .map(
        (r) => `
        <tr>
          <td><strong>${escapeHtml(r.term)}</strong></td>
          <td>${escapeHtml(r.detail)}</td>
        </tr>
      `
      )
      .join("");
  } else {
    tableSection.classList.add("hidden");
  }

  document.getElementById("csd-exam-tip-text").textContent = topic.exam_tip;

  const dialog = document.getElementById("cheatsheet-dialog");
  if (!dialog.open) {
    dialog.showModal();
  }
}

/* ==========================================================================
   8. CUSTOM QUIZ BUILDER TAB
   ========================================================================== */

function renderQuizBuilderTab() {
  const { subjects, topics, saved_quizzes } = state.data;

  const subjGrid = document.getElementById("qb-subjects-selector");
  subjGrid.innerHTML = subjects
    .map((s) => {
      const isSelected = state.qbSelectedSubjects.has(s.id);
      return `
        <button
          type="button"
          class="tactile-btn select-chip ${isSelected ? "selected" : ""}"
          data-qb-subj="${escapeHtml(s.id)}"
        >
          ${escapeHtml(s.icon)} ${escapeHtml(s.name)} (${s.question_count})
        </button>
      `;
    })
    .join("");

  const visibleTopics =
    state.qbSelectedSubjects.size > 0
      ? topics.filter((t) => state.qbSelectedSubjects.has(t.subject_id))
      : topics;

  const topicGrid = document.getElementById("qb-topics-selector");
  topicGrid.innerHTML = visibleTopics
    .map((t) => {
      const isSelected = state.qbSelectedTopics.has(t.id);
      return `
        <button
          type="button"
          class="tactile-btn select-chip ${isSelected ? "selected" : ""}"
          data-qb-topic="${escapeHtml(t.id)}"
        >
          ${escapeHtml(t.name)} (${t.question_count})
        </button>
      `;
    })
    .join("");

  updateBuilderHandpickPreview();

  const savedList = document.getElementById("saved-quizzes-list");
  if (saved_quizzes.length === 0) {
    savedList.innerHTML = `<p class="card-subtitle">No saved quiz presets yet. Configure filters on the left and click "Save Quiz Preset for Later"!</p>`;
  } else {
    savedList.innerHTML = saved_quizzes
      .map(
        (sq) => `
        <div class="mistake-item">
          <div>
            <div class="mistake-item-title">${escapeHtml(sq.title)}</div>
            <div class="mistake-item-sub">
              Mode: ${sq.config.mode === "exam" ? "Exam" : "Practice"} • Count: ${sq.config.count || 10}
            </div>
          </div>
          <div style="display:flex; gap:0.35rem;">
            <button type="button" class="tactile-btn btn btn-emerald btn-sm" data-launch-preset="${escapeHtml(
              sq.id
            )}">
              🚀 Start
            </button>
            <button type="button" class="tactile-btn btn btn-outline btn-sm" data-delete-preset="${escapeHtml(
              sq.id
            )}" title="Delete preset">
              🗑️
            </button>
          </div>
        </div>
      `
      )
      .join("");
  }
}

function getBuilderFilters() {
  const modeRadio = document.querySelector('input[name="qb-mode"]:checked');
  const mode = modeRadio ? modeRadio.value : "practice";
  const qType = document.getElementById("qb-question-type").value;
  const difficulty = document.getElementById("qb-difficulty").value;
  const pool = document.getElementById("qb-pool").value;
  const count = parseInt(document.getElementById("qb-count").value || "10", 10);
  const timerMinutes =
    mode === "exam" ? parseInt(document.getElementById("qb-timer").value || "0", 10) : 0;
  const title =
    document.getElementById("qb-title").value.trim() ||
    (mode === "exam" ? "Malak's Year 8 Exam Practice" : "Malak's Custom Study Quiz");

  return {
    title,
    mode,
    timer_minutes: timerMinutes,
    subject_ids: Array.from(state.qbSelectedSubjects),
    topic_ids: Array.from(state.qbSelectedTopics),
    question_type: qType,
    difficulty,
    pool,
    count,
    question_ids: Array.from(state.qbHandpickedQuestions),
  };
}

function updateBuilderHandpickPreview() {
  if (!state.data) return;
  const filters = getBuilderFilters();
  const matching = state.data.questions.filter((q) => {
    if (filters.subject_ids.length > 0 && !filters.subject_ids.includes(q.subject_id)) return false;
    if (filters.topic_ids.length > 0 && !filters.topic_ids.includes(q.topic_id)) return false;
    if (filters.question_type !== "all" && q.type !== filters.question_type) return false;
    if (filters.difficulty !== "all" && q.difficulty !== filters.difficulty) return false;
    if (filters.pool === "mistakes" && !q.in_mistake_bank) return false;
    if (filters.pool === "unpracticed" && q.attempts > 0) return false;
    return true;
  });

  document.getElementById("qb-matching-count").textContent = matching.length;
  const listEl = document.getElementById("qb-handpick-list");
  listEl.innerHTML = matching
    .map((q) => {
      const checked = state.qbHandpickedQuestions.has(q.id);
      return `
        <label class="handpick-item">
          <input type="checkbox" data-handpick-id="${escapeHtml(q.id)}" ${checked ? "checked" : ""} />
          <div>
            <strong>[${escapeHtml(q.type === "mcq" ? "MCQ" : "Written")} • ${escapeHtml(
        q.difficulty
      )}]</strong>
            ${escapeHtml(q.prompt)}
            <div class="mistake-item-sub">Topic: ${escapeHtml(q.topic_name)}</div>
          </div>
        </label>
      `;
    })
    .join("");
}

/* ==========================================================================
   9. INTERACTIVE QUIZ PLAYER ENGINE (PRACTICE & EXAM MODES)
   ========================================================================== */

async function startQuizWithFilters(filters) {
  try {
    const quizData = await apiFetch("/api/quiz/generate", {
      method: "POST",
      body: JSON.stringify(filters),
    });

    if (!quizData.questions || quizData.questions.length === 0) {
      showToast("⚠️ No questions matched those filters! Try broadening your selection.");
      return;
    }

    state.quiz = {
      title: quizData.title,
      mode: quizData.mode,
      timer_minutes: quizData.timer_minutes || 0,
      questions: quizData.questions,
      currentIndex: 0,
      startTime: Date.now(),
      timerSeconds: (quizData.timer_minutes || 0) * 60,
      timerId: null,
      responses: quizData.questions.map((q) => ({
        question_id: q.id,
        user_answer: "",
        peeked_cheatsheet: false,
        checked: false,
        is_correct: false,
        self_override_correct: false,
        feedback_note: "",
      })),
    };

    if (state.quiz.mode === "exam" && state.quiz.timerSeconds > 0) {
      startExamTimer();
    }

    document.getElementById("quiz-player-modal").classList.remove("hidden");
    document.getElementById("qp-active-body").classList.remove("hidden");
    document.getElementById("qp-results-body").classList.add("hidden");
    renderCurrentQuizQuestion();
  } catch (err) {
    showToast(`❌ ${err.message}`);
  }
}

function startExamTimer() {
  const timerPill = document.getElementById("qp-timer-pill");
  const timerDisplay = document.getElementById("qp-timer-display");
  timerPill.classList.remove("hidden");

  const updateDisplay = () => {
    if (!state.quiz) return;
    const mins = Math.floor(state.quiz.timerSeconds / 60);
    const secs = state.quiz.timerSeconds % 60;
    timerDisplay.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };
  updateDisplay();

  state.quiz.timerId = setInterval(() => {
    if (!state.quiz) return;
    state.quiz.timerSeconds -= 1;
    updateDisplay();
    if (state.quiz.timerSeconds <= 0) {
      clearInterval(state.quiz.timerId);
      showToast("⏰ Time's up! Submitting your exam paper...");
      finishAndSubmitQuiz();
    }
  }, 1000);
}

function stopExamTimer() {
  if (state.quiz && state.quiz.timerId) {
    clearInterval(state.quiz.timerId);
    state.quiz.timerId = null;
  }
  document.getElementById("qp-timer-pill").classList.add("hidden");
}

function renderCurrentQuizQuestion() {
  const quiz = state.quiz;
  if (!quiz) return;
  const idx = quiz.currentIndex;
  const q = quiz.questions[idx];
  const resp = quiz.responses[idx];
  const total = quiz.questions.length;
  const equipped = state.data?.profile?.equipped_accessory || "coombe_bow";

  document.getElementById("qp-title").textContent = quiz.title;
  document.getElementById("qp-mode-badge").textContent =
    quiz.mode === "exam" ? "⏱️ Exam / Test Mode" : "🌱 Practice & Study Mode";
  document.getElementById("qp-counter").textContent = `Question ${idx + 1} of ${total}`;
  document.getElementById("qp-progress-fill").style.width = `${Math.round(((idx + 1) / total) * 100)}%`;

  document.getElementById("qp-subject-pill").textContent = `${q.subject_icon} ${q.subject_name}`;
  document.getElementById("qp-topic-pill").textContent = q.topic_name;
  document.getElementById("qp-difficulty-pill").textContent = q.difficulty;
  document.getElementById("qp-type-pill").textContent =
    q.type === "mcq" ? "Multiple Choice (MCQ)" : "Written Answer (Non-MCQ)";

  const peekBtn = document.getElementById("qp-peek-cs-btn");
  const noPeekBadge = document.getElementById("qp-nopeek-badge");
  if (quiz.mode === "exam") {
    peekBtn.disabled = true;
    peekBtn.textContent = "🔒 Cheat Sheet Locked (Exam Mode)";
    noPeekBadge.textContent = "⚡ +20 XP per correct exam answer";
  } else {
    peekBtn.disabled = false;
    peekBtn.textContent = "📖 Peek at Topic Cheat Sheet";
    if (resp.peeked_cheatsheet) {
      noPeekBadge.textContent = "👀 Cheat Sheet Peeked (+10 XP if correct)";
    } else {
      noPeekBadge.textContent = "⚡ No-Peek Bonus Active (+15 XP if correct!)";
    }
  }

  document.getElementById("qp-prompt").textContent = q.prompt;

  const mcqBox = document.getElementById("qp-mcq-container");
  const nonMcqBox = document.getElementById("qp-nonmcq-container");
  const writtenInput = document.getElementById("qp-written-input");

  if (q.type === "mcq") {
    mcqBox.classList.remove("hidden");
    nonMcqBox.classList.add("hidden");
    const letters = ["A", "B", "C", "D"];
    mcqBox.innerHTML = (q.options || [])
      .map((opt, optIdx) => {
        const isSelected = resp.user_answer === opt;
        let stateClass = isSelected ? "selected" : "";
        if (quiz.mode === "practice" && resp.checked) {
          if (opt === q.answer) stateClass = "correct-opt";
          else if (isSelected && !resp.is_correct) stateClass = "wrong-opt";
        }
        return `
          <button
            type="button"
            class="tactile-btn mcq-option-btn ${stateClass}"
            data-mcq-opt="${escapeHtml(opt)}"
            ${quiz.mode === "practice" && resp.checked ? "disabled" : ""}
          >
            <span class="opt-letter">${letters[optIdx] || "•"}</span>
            <span>${escapeHtml(opt)}</span>
          </button>
        `;
      })
      .join("");
  } else {
    mcqBox.classList.add("hidden");
    nonMcqBox.classList.remove("hidden");
    writtenInput.value = resp.user_answer || "";
    writtenInput.disabled = quiz.mode === "practice" && resp.checked;
    if (!writtenInput.disabled) {
      setTimeout(() => writtenInput.focus(), 40);
    }
  }

  const fbBox = document.getElementById("qp-feedback-box");
  const overrideBtn = document.getElementById("qp-self-override-btn");
  if (quiz.mode === "practice" && resp.checked) {
    fbBox.classList.remove("hidden");
    fbBox.classList.toggle("correct", resp.is_correct);
    fbBox.classList.toggle("incorrect", !resp.is_correct);

    document.getElementById("qp-feedback-title").textContent = resp.is_correct
      ? "✅ Spot on, Malak!"
      : "💡 Good try — let's learn this Key Point!";
    document.getElementById("qp-feedback-xp").textContent = resp.is_correct
      ? resp.peeked_cheatsheet
        ? "+10 XP"
        : "+15 XP (No-Peek Bonus!)"
      : "+2 Effort XP";
    document.getElementById("qp-feedback-note").textContent = resp.feedback_note;
    document.getElementById("qp-feedback-keypoint").textContent = q.key_point;
    document.getElementById("qp-feedback-explanation").textContent = q.explanation;

    if (q.type === "non_mcq" && !resp.is_correct) {
      overrideBtn.classList.remove("hidden");
    } else {
      overrideBtn.classList.add("hidden");
    }
  } else {
    fbBox.classList.add("hidden");
  }

  document.getElementById("qp-prev-btn").disabled = idx === 0;
  const checkBtn = document.getElementById("qp-check-btn");
  const nextBtn = document.getElementById("qp-next-btn");
  const finishBtn = document.getElementById("qp-finish-btn");

  if (quiz.mode === "practice") {
    if (!resp.checked) {
      checkBtn.classList.remove("hidden");
      nextBtn.classList.add("hidden");
      finishBtn.classList.add("hidden");
    } else {
      checkBtn.classList.add("hidden");
      if (idx < total - 1) {
        nextBtn.classList.remove("hidden");
        finishBtn.classList.add("hidden");
      } else {
        nextBtn.classList.add("hidden");
        finishBtn.classList.remove("hidden");
      }
    }
  } else {
    checkBtn.classList.add("hidden");
    if (idx < total - 1) {
      nextBtn.classList.remove("hidden");
      finishBtn.classList.add("hidden");
    } else {
      nextBtn.classList.add("hidden");
      finishBtn.classList.remove("hidden");
    }
  }

  let mood = "thinking";
  let speech = "Take your time, Malak! Read the question carefully.";
  if (quiz.mode === "practice" && resp.checked) {
    if (resp.is_correct) {
      mood = "happy";
      speech = resp.peeked_cheatsheet
        ? "Great job using the Cheat Sheet to master this!"
        : "Woohoo! Answered without peeking — +15 XP bonus!";
    } else {
      mood = "encouraging";
      speech = "No worries! Read the highlighted Key Point below so you crush it next time.";
    }
  }
  document.getElementById("quiz-giraffe-svg").innerHTML = renderGiraffeSVG(equipped, mood);
  document.getElementById("quiz-giraffe-speech").textContent = speech;

  document.getElementById("qp-dots-nav").innerHTML = quiz.questions
    .map((_, i) => {
      const r = quiz.responses[i];
      let cls = i === idx ? "active" : "";
      if (quiz.mode === "practice" && r.checked) {
        cls += r.is_correct ? " done-ok" : " done-miss";
      } else if (quiz.mode === "exam" && r.user_answer) {
        cls += " done-ok";
      }
      return `<button type="button" class="q-dot ${cls}" data-goto-q="${i}">${i + 1}</button>`;
    })
    .join("");
}

async function checkCurrentPracticeAnswer() {
  const quiz = state.quiz;
  if (!quiz) return;
  const idx = quiz.currentIndex;
  const q = quiz.questions[idx];
  const resp = quiz.responses[idx];

  if (q.type === "non_mcq") {
    resp.user_answer = document.getElementById("qp-written-input").value.trim();
  }
  if (!resp.user_answer) {
    showToast("✍️ Please choose or type an answer first!");
    return;
  }

  try {
    const grade = await apiFetch("/api/quiz/grade", {
      method: "POST",
      body: JSON.stringify({
        question: q,
        user_answer: resp.user_answer,
      }),
    });
    resp.checked = true;
    resp.is_correct = grade.is_correct;
    resp.feedback_note = grade.feedback_note;
    playChime(grade.is_correct ? "correct" : "oops");
    renderCurrentQuizQuestion();
  } catch (err) {
    showToast(`❌ ${err.message}`);
  }
}

async function finishAndSubmitQuiz() {
  const quiz = state.quiz;
  if (!quiz) return;
  stopExamTimer();

  const currQ = quiz.questions[quiz.currentIndex];
  if (currQ && currQ.type === "non_mcq") {
    quiz.responses[quiz.currentIndex].user_answer = document
      .getElementById("qp-written-input")
      .value.trim();
  }

  const durationSeconds = Math.max(1, Math.round((Date.now() - quiz.startTime) / 1000));

  try {
    const result = await apiFetch("/api/quiz/submit", {
      method: "POST",
      body: JSON.stringify({
        title: quiz.title,
        mode: quiz.mode,
        duration_seconds: durationSeconds,
        responses: quiz.responses,
      }),
    });

    playChime("fanfare");
    const freshData = await apiFetch("/api/bootstrap");
    state.data = freshData;
    renderAllViews();

    renderQuizResultsScreen(result);
  } catch (err) {
    showToast(`❌ ${err.message}`);
  }
}

function renderQuizResultsScreen(result) {
  document.getElementById("qp-active-body").classList.add("hidden");
  const resBody = document.getElementById("qp-results-body");
  resBody.classList.remove("hidden");

  const equipped = state.data?.profile?.equipped_accessory || "coombe_bow";
  const isGreat = result.percentage >= 70;
  document.getElementById("results-giraffe-svg").innerHTML = renderGiraffeSVG(
    equipped,
    isGreat ? "happy" : "encouraging"
  );

  document.getElementById("results-headline").textContent =
    result.percentage === 100
      ? "🌟 Perfect 100%! Coombe Girls' Star!"
      : result.percentage >= 75
      ? "🎉 Brilliant revision session, Malak!"
      : "💪 Great effort! Every mistake is a step to mastery!";

  let subline = `You scored ${result.score} out of ${result.total} (${result.percentage}%) and earned +${result.xp_earned} XP!`;
  if (result.mistakes_crushed_now > 0) {
    subline += ` 🎯 You also crushed ${result.mistakes_crushed_now} tricky question(s) from your Mistake Bank!`;
  }
  document.getElementById("results-subline").textContent = subline;

  document.getElementById("res-score").textContent = `${result.score} / ${result.total}`;
  document.getElementById("res-pct").textContent = `${result.percentage}%`;
  document.getElementById("res-xp").textContent = `+${result.xp_earned} XP`;
  document.getElementById("res-nopeek").textContent = result.no_peek_count;

  if (result.new_badges && result.new_badges.length > 0) {
    showToast(`🏆 New Achievement Badge Unlocked!`);
  }

  const missedIds = result.results.filter((r) => !r.is_correct).map((r) => r.question_id);
  const retryBtn = document.getElementById("res-retry-mistakes-btn");
  if (missedIds.length > 0) {
    retryBtn.classList.remove("hidden");
    retryBtn.onclick = () => {
      startQuizWithFilters({
        title: "Retry Missed Questions",
        mode: "practice",
        question_ids: missedIds,
      });
    };
  } else {
    retryBtn.classList.add("hidden");
  }

  document.getElementById("results-breakdown-list").innerHTML = result.results
    .map(
      (r, i) => `
      <div class="qp-feedback-box ${r.is_correct ? "correct" : "incorrect"}" style="margin-bottom:0;">
        <div class="qp-feedback-header">
          <strong>Q${i + 1}: ${escapeHtml(r.prompt)}</strong>
          <span class="xp-earned-tag">${r.is_correct ? "✅ Correct" : "❌ Review"} (+${r.xp_awarded} XP)</span>
        </div>
        <p class="mistake-item-sub">
          Your answer: <strong>${escapeHtml(r.user_answer || "(Blank)")}</strong> •
          Model answer: <strong>${escapeHtml(r.correct_answer)}</strong>
        </p>
        <div class="qp-keypoint-callout">
          <strong>💡 Key Point:</strong> ${escapeHtml(r.key_point)}
        </div>
        <div class="qp-explanation-callout">
          <strong>📝 Explanation:</strong> ${escapeHtml(r.explanation)}
        </div>
        <div class="mt-xs">
          <button
            type="button"
            class="tactile-btn btn btn-outline btn-sm"
            data-open-cs="${escapeHtml(r.topic_id)}"
            data-highlight-kp="${escapeHtml(r.key_point)}"
          >
            📖 Open Linked Topic Cheat Sheet
          </button>
        </div>
      </div>
    `
    )
    .join("");
}

/* ==========================================================================
   10. QUESTION BANK & CUSTOM QUESTION CREATOR TAB
   ========================================================================== */

function renderQuestionBankTab() {
  const { subjects, questions } = state.data;

  const cqSubject = document.getElementById("cq-subject");
  const prevSubj = cqSubject.value || subjects[0]?.id || "maths";
  cqSubject.innerHTML = subjects
    .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.icon)} ${escapeHtml(s.name)}</option>`)
    .join("");
  cqSubject.value = prevSubj;

  populateCreatorTopics(cqSubject.value);

  const filterSubj = document.getElementById("qbank-filter-subject");
  const currFilterSubj = filterSubj.value || "all";
  filterSubj.innerHTML =
    `<option value="all">All 9 Subjects (${questions.length})</option>` +
    subjects
      .map(
        (s) =>
          `<option value="${escapeHtml(s.id)}">${escapeHtml(s.icon)} ${escapeHtml(s.name)} (${
            s.question_count
          })</option>`
      )
      .join("");
  filterSubj.value = currFilterSubj;

  renderQuestionBankList();
}

function populateCreatorTopics(subjectId) {
  if (!state.data) return;
  const cqTopic = document.getElementById("cq-topic");
  const subjTopics = state.data.topics.filter((t) => t.subject_id === subjectId);
  cqTopic.innerHTML = subjTopics
    .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)}</option>`)
    .join("");
}

function renderQuestionBankList() {
  if (!state.data) return;
  const subjFilter = document.getElementById("qbank-filter-subject").value;
  const typeFilter = document.getElementById("qbank-filter-type").value;
  const search = document.getElementById("qbank-search").value.trim().toLowerCase();

  const filtered = state.data.questions.filter((q) => {
    if (subjFilter !== "all" && q.subject_id !== subjFilter) return false;
    if (typeFilter !== "all" && q.type !== typeFilter) return false;
    if (search) {
      const hay = `${q.prompt} ${q.answer} ${q.key_point} ${q.topic_name}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  const listEl = document.getElementById("qbank-list");
  listEl.innerHTML = filtered
    .map(
      (q) => `
      <div class="qbank-item">
        <div class="qbank-item-top">
          <div class="qp-badges">
            <span class="subject-tag">${escapeHtml(q.topic_name)}</span>
            <span class="type-tag">${q.type === "mcq" ? "MCQ" : "Written"}</span>
            <span class="diff-tag">${escapeHtml(q.difficulty)}</span>
            ${q.is_custom ? `<span class="mode-pill">✨ Custom</span>` : ""}
          </div>
          <div style="display:flex; gap:0.35rem;">
            <button
              type="button"
              class="tactile-btn btn btn-outline btn-sm"
              data-open-cs="${escapeHtml(q.topic_id)}"
              data-highlight-kp="${escapeHtml(q.key_point)}"
            >
              📖 Cheat Sheet
            </button>
            ${
              q.is_custom
                ? `<button type="button" class="tactile-btn btn btn-outline btn-sm" data-delete-q="${escapeHtml(
                    q.id
                  )}">🗑️</button>`
                : ""
            }
          </div>
        </div>
        <div class="mistake-item-title">${escapeHtml(q.prompt)}</div>
        <div class="mistake-item-sub mt-xs">
          <strong>Answer:</strong> <code>${escapeHtml(q.answer)}</code> •
          <strong>💡 Key Point:</strong> ${escapeHtml(q.key_point)}
        </div>
      </div>
    `
    )
    .join("");
}

/* ==========================================================================
   11. GIGI'S WARDROBE, SCENIC BACKGROUNDS & ACHIEVEMENT BADGES TAB
   ========================================================================== */

const SLOT_LABELS = {
  neck: "🧣 Neckwear",
  eyes: "👓 Eyewear",
  head: "👑 Headwear",
  flair: "✨ Flair & Pal",
};

function renderBackgroundThumbSVG(bgId) {
  return `
    <svg viewBox="0 0 200 200" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      ${renderBackgroundSVG(bgId)}
    </svg>
  `;
}

function renderAccessoryThumbSVG(acc, equippedBg) {
  const thumbConfig = {
    equipped_accessories: {
      neck: null,
      eyes: null,
      head: null,
      flair: null,
      [acc.slot]: acc.id,
    },
    equipped_background: equippedBg || "savanna_sunrise",
  };
  return renderGiraffeSVG(thumbConfig, "happy");
}

function renderWardrobeTab() {
  const { profile, accessories, backgrounds = [], badges } = state.data;
  const userXp = profile.xp || 0;
  const savedSlots = {
    neck: "coombe_bow",
    eyes: null,
    head: null,
    flair: null,
    ...(profile.equipped_accessories || {}),
  };
  const savedBg = profile.equipped_background || "savanna_sunrise";

  // Build active preview configuration (merges Try-On item if active)
  const stageSlots = { ...savedSlots };
  let stageBg = savedBg;
  const preview = state.wardrobePreview;

  if (preview) {
    if (preview.type === "accessory") {
      stageSlots[preview.slot] = preview.id;
    } else if (preview.type === "background") {
      stageBg = preview.id;
    }
  }

  // 1. Update Studio Stage SVG & XP pill
  document.getElementById("wardrobe-xp-pill").textContent = `⭐ ${userXp} XP`;
  document.getElementById("wardrobe-giraffe-svg").innerHTML = renderGiraffeSVG(
    {
      equipped_accessories: stageSlots,
      equipped_background: stageBg,
    },
    state.wardrobeMood || "happy"
  );

  // 2. Try-On Banner
  const tryOnBanner = document.getElementById("wardrobe-tryon-banner");
  const tryOnText = document.getElementById("wardrobe-tryon-text");
  if (preview) {
    const needed = Math.max(0, (preview.xp_required || 0) - userXp);
    tryOnBanner.classList.remove("hidden");
    tryOnText.textContent =
      needed > 0
        ? `👀 Trying on "${preview.name}" (${needed} more XP to unlock!)`
        : `👀 Previewing "${preview.name}"`;
  } else {
    tryOnBanner.classList.add("hidden");
  }

  // 3. Mood Switcher active state
  document.querySelectorAll("[data-wardrobe-mood]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.wardrobeMood === (state.wardrobeMood || "happy"));
  });

  // 4. Currently Equipped Slots Summary (4 slots + Background)
  const accById = Object.fromEntries(accessories.map((a) => [a.id, a]));
  const bgById = Object.fromEntries(backgrounds.map((b) => [b.id, b]));
  const activeBgObj = bgById[savedBg] || { icon: "🌅", name: "Golden Savanna Sunrise" };

  const slotsHtml = ["neck", "eyes", "head", "flair"]
    .map((slotKey) => {
      const eqId = savedSlots[slotKey];
      const accObj = eqId ? accById[eqId] : null;
      if (accObj) {
        return `
          <button
            type="button"
            class="equipped-slot-chip active-slot"
            data-clear-slot="${escapeHtml(slotKey)}"
            title="Click to remove ${escapeHtml(accObj.name)}"
          >
            <span>${escapeHtml(accObj.icon)} ${escapeHtml(accObj.name)}</span>
            <span>✕</span>
          </button>
        `;
      }
      return `
        <div class="equipped-slot-chip empty-slot">
          <span>${escapeHtml(SLOT_LABELS[slotKey])}: None</span>
        </div>
      `;
    })
    .join("");

  document.getElementById("wardrobe-equipped-slots").innerHTML =
    slotsHtml +
    `
      <div class="equipped-slot-chip active-slot" style="grid-column: span 2; cursor: default;">
        <span>🌅 Scene: <strong>${escapeHtml(activeBgObj.name)}</strong></span>
        <span>${escapeHtml(activeBgObj.icon)}</span>
      </div>
    `;

  // 5. Next Unlock Progress Goal Box
  const allLockedRewards = [
    ...backgrounds.filter((b) => !b.unlocked).map((b) => ({ ...b, rewardType: "Scenic Background" })),
    ...accessories.filter((a) => !a.unlocked).map((a) => ({ ...a, rewardType: SLOT_LABELS[a.slot] || "Accessory" })),
  ].sort((a, b) => a.xp_required - b.xp_required);

  const nextRewardBox = document.getElementById("wardrobe-next-reward-box");
  if (allLockedRewards.length === 0) {
    nextRewardBox.innerHTML = `
      <div style="font-weight:900; color:var(--emerald-rim); font-size:0.86rem;">
        👑 All 20 Accessories &amp; 10 Scenic Backgrounds Unlocked!
      </div>
      <div class="mistake-item-sub mt-xs">
        Amazing work, Malak! You have unlocked Gigi's entire Year 8 collection!
      </div>
    `;
  } else {
    const nextItem = allLockedRewards[0];
    const xpRemaining = Math.max(0, nextItem.xp_required - userXp);
    const pct = Math.min(98, Math.max(8, Math.round((userXp / nextItem.xp_required) * 100)));
    nextRewardBox.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
        <span style="font-size:0.76rem; font-weight:900; color:var(--primary);">
          🎁 NEXT REWARD IN ${xpRemaining} XP
        </span>
        <span style="font-size:0.74rem; font-weight:800; color:var(--on-secondary-fixed);">
          ${userXp} / ${nextItem.xp_required} XP
        </span>
      </div>
      <div style="font-weight:900; font-size:0.9rem; margin-top:0.2rem;">
        ${escapeHtml(nextItem.icon)} ${escapeHtml(nextItem.name)}
        <span class="mistake-item-sub">(${escapeHtml(nextItem.rewardType)})</span>
      </div>
      <div class="candy-bar-track mt-xs">
        <div class="candy-bar-fill" style="width:${pct}%; background:var(--secondary-container);">
          <div class="candy-bar-shine"></div>
        </div>
      </div>
    `;
  }

  // 6. Render Scenic Backgrounds Grid (10 backgrounds)
  const unlockedBgCount = backgrounds.filter((b) => b.unlocked).length;
  document.getElementById("backgrounds-unlocked-count").textContent = `${unlockedBgCount}/${backgrounds.length}`;

  document.getElementById("backgrounds-grid").innerHTML = backgrounds
    .map((bg) => {
      const isEquipped = bg.id === savedBg;
      const isPreviewing = preview?.type === "background" && preview?.id === bg.id;
      const xpMore = Math.max(0, bg.xp_required - userXp);
      const statusCls = isEquipped
        ? "unlocked equipped"
        : isPreviewing
        ? "previewing"
        : bg.unlocked
        ? "unlocked"
        : "locked";

      const badgeText = isEquipped
        ? "✅ Active Scene"
        : bg.unlocked
        ? "🔓 Unlocked"
        : `🔒 ${bg.xp_required} XP`;
      const badgeCls = isEquipped ? "equipped-pill" : bg.unlocked ? "unlocked-pill" : "";

      return `
        <div class="background-card ${statusCls}">
          <div>
            <div class="wardrobe-thumb-box">
              ${renderBackgroundThumbSVG(bg.id)}
              <span class="slot-badge-pill">${escapeHtml(bg.icon)} Scene</span>
              <span class="xp-badge-pill ${badgeCls}">${badgeText}</span>
            </div>
            <div style="margin-top:0.55rem;">
              <strong style="font-size:0.92rem;">${escapeHtml(bg.icon)} ${escapeHtml(bg.name)}</strong>
              <p class="mistake-item-sub" style="margin-top:0.15rem;">${escapeHtml(bg.description)}</p>
            </div>
          </div>
          <div class="card-action-row">
            ${
              bg.unlocked
                ? `<button
                    type="button"
                    class="tactile-btn btn ${isEquipped ? "btn-emerald" : "btn-primary"} btn-xs"
                    style="width:100%;"
                    data-equip-bg="${escapeHtml(bg.id)}"
                  >
                    ${isEquipped ? "✅ Active Scene" : "🎨 Use This Background"}
                  </button>`
                : `<button
                    type="button"
                    class="tactile-btn btn btn-outline btn-xs"
                    style="width:100%;"
                    data-tryon-type="background"
                    data-tryon-id="${escapeHtml(bg.id)}"
                  >
                    👀 Try On Preview (${xpMore} XP to go)
                  </button>`
            }
          </div>
        </div>
      `;
    })
    .join("");

  // 7. Render Multi-Slot Accessories Closet (20 accessories)
  const unlockedAccCount = accessories.filter((a) => a.unlocked).length;
  document.getElementById("accessories-unlocked-count").textContent = `${unlockedAccCount}/${accessories.length}`;

  document.querySelectorAll("[data-acc-slot-filter]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.accSlotFilter === state.wardrobeSlotFilter);
  });

  const visibleAccessories = accessories.filter((acc) => {
    if (state.wardrobeSlotFilter === "all") return true;
    return acc.slot === state.wardrobeSlotFilter;
  });

  document.getElementById("accessories-grid").innerHTML = visibleAccessories
    .map((acc) => {
      const isEquipped = savedSlots[acc.slot] === acc.id;
      const isPreviewing = preview?.type === "accessory" && preview?.id === acc.id;
      const xpMore = Math.max(0, acc.xp_required - userXp);
      const statusCls = isEquipped
        ? "unlocked equipped"
        : isPreviewing
        ? "previewing"
        : acc.unlocked
        ? "unlocked"
        : "locked";

      const badgeText = isEquipped
        ? "✅ Wearing"
        : acc.unlocked
        ? "🔓 Unlocked"
        : `🔒 ${acc.xp_required} XP`;
      const badgeCls = isEquipped ? "equipped-pill" : acc.unlocked ? "unlocked-pill" : "";

      return `
        <div class="accessory-card ${statusCls}">
          <div>
            <div class="wardrobe-thumb-box">
              ${renderAccessoryThumbSVG(acc, stageBg)}
              <span class="slot-badge-pill">${escapeHtml(SLOT_LABELS[acc.slot] || acc.slot)}</span>
              <span class="xp-badge-pill ${badgeCls}">${badgeText}</span>
            </div>
            <div style="margin-top:0.55rem;">
              <strong style="font-size:0.92rem;">${escapeHtml(acc.icon)} ${escapeHtml(acc.name)}</strong>
              <p class="mistake-item-sub" style="margin-top:0.15rem;">${escapeHtml(acc.description)}</p>
            </div>
          </div>
          <div class="card-action-row">
            ${
              acc.unlocked
                ? `<button
                    type="button"
                    class="tactile-btn btn ${isEquipped ? "btn-emerald" : "btn-primary"} btn-xs"
                    style="width:100%;"
                    data-equip-acc="${escapeHtml(acc.id)}"
                  >
                    ${isEquipped ? "✅ Wearing (Click to Take Off)" : "✨ Equip on Gigi"}
                  </button>`
                : `<button
                    type="button"
                    class="tactile-btn btn btn-outline btn-xs"
                    style="width:100%;"
                    data-tryon-type="accessory"
                    data-tryon-id="${escapeHtml(acc.id)}"
                  >
                    👀 Try On Preview (${xpMore} XP to go)
                  </button>`
            }
          </div>
        </div>
      `;
    })
    .join("");

  // 8. Achievement Badges
  document.getElementById("badges-grid").innerHTML = badges
    .map(
      (b) => `
      <div class="badge-card ${b.unlocked ? "unlocked" : "locked"}">
        <div style="font-size:1.6rem;">${escapeHtml(b.icon)}</div>
        <strong>${escapeHtml(b.name)}</strong>
        <p class="mistake-item-sub">${escapeHtml(b.description)}</p>
        <span style="font-size:0.74rem; font-weight:800; color:${
          b.unlocked ? "var(--emerald-rim)" : "var(--on-surface-variant)"
        }">
          ${b.unlocked ? "🏆 Unlocked!" : "🔒 Keep revising to unlock"}
        </span>
      </div>
    `
    )
    .join("");
}

/* ==========================================================================
   12. EVENT LISTENERS & INITIALIZATION
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("lock-giraffe-svg").innerHTML = renderGiraffeSVG("coombe_bow", "idle");

  if (state.token) {
    loadBootstrap();
  }

  document.getElementById("toggle-pwd-btn").addEventListener("click", () => {
    const inp = document.getElementById("login-password");
    inp.type = inp.type === "password" ? "text" : "password";
  });

  document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("login-error");
    errEl.classList.add("hidden");
    const password = document.getElementById("login-password").value;
    try {
      const res = await apiFetch("/api/login", {
        method: "POST",
        body: JSON.stringify({
          password,
          device_id: getOrCreateDeviceId(),
        }),
      });
      state.token = res.token;
      sessionStorage.setItem("malak_hub_token", res.token);
      playChime("fanfare");
      await loadBootstrap();
      showToast("🦒 Welcome back to your Year 8 Hub, Malak!");
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove("hidden");
    }
  });

  document.getElementById("lock-hub-btn").addEventListener("click", async () => {
    if (state.token) {
      await apiFetch("/api/logout", { method: "POST", body: "{}" }).catch(() => {});
    }
    lockHub();
    showToast("🔒 Hub locked.");
  });

  // Sound Effects Toggle
  document.getElementById("sound-toggle-btn").addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    document.getElementById("sound-toggle-icon").textContent = state.soundEnabled
      ? "volume_up"
      : "volume_off";
    showToast(state.soundEnabled ? "🔊 Sound effects enabled!" : "🔇 Sound effects muted.");
    if (state.soundEnabled) playChime("correct");
  });

  // Top Header Quick Search for Cheat Sheets
  document.getElementById("header-cs-search").addEventListener("input", (e) => {
    const val = e.target.value;
    state.csSearchQuery = val;
    document.getElementById("cs-search-input").value = val;
    if (state.activeTab !== "cheatsheets") {
      switchTab("cheatsheets");
    }
    renderCheatSheetsTab();
  });

  // Spotlight Topic Select on Dashboard
  document.getElementById("spotlight-topic-select").addEventListener("change", (e) => {
    state.spotlightTopicId = e.target.value;
    renderDashboardSpotlightCheatSheet();
  });

  // Primary Navigation Tabs
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Quick Dashboard Actions
  document.getElementById("quick-daily-mix-btn").addEventListener("click", () => {
    startQuizWithFilters({
      title: "⚡ Malak's Daily 10-Question Year 8 Mix",
      mode: "practice",
      count: 10,
      question_type: "all",
    });
  });

  const launchMistakesQuiz = () => {
    if (!state.data || state.data.mistakes.length === 0) {
      showToast("🎉 Your Mistake Bank is empty! Try a Daily Mix or Subject Quiz first.");
      return;
    }
    startQuizWithFilters({
      title: "🎯 Crush My Tricky Questions",
      mode: "practice",
      pool: "mistakes",
      count: 15,
    });
  };
  document.getElementById("quick-mistakes-quiz-btn").addEventListener("click", launchMistakesQuiz);
  document.getElementById("crush-mistakes-btn").addEventListener("click", launchMistakesQuiz);
  document.getElementById("header-mistakes-btn").addEventListener("click", launchMistakesQuiz);

  document.getElementById("quick-open-cheatsheets-btn").addEventListener("click", () => {
    switchTab("cheatsheets");
  });

  // Cheat Sheets Toolbar events
  document.getElementById("cs-memory-mode-btn").addEventListener("click", () => {
    state.csMemoryMode = !state.csMemoryMode;
    renderCheatSheetsTab();
  });

  document.getElementById("cs-starred-only-btn").addEventListener("click", () => {
    state.csStarredOnly = !state.csStarredOnly;
    renderCheatSheetsTab();
  });

  document.getElementById("cs-search-input").addEventListener("input", (e) => {
    state.csSearchQuery = e.target.value;
    renderCheatSheetsTab();
  });

  // Quiz Builder Mode Radio Cards
  document.querySelectorAll('input[name="qb-mode"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const isExam = radio.value === "exam" && radio.checked;
      document.getElementById("mode-card-practice").classList.toggle("active", !isExam);
      document.getElementById("mode-card-exam").classList.toggle("active", isExam);
      document.getElementById("qb-timer-row").classList.toggle("hidden", !isExam);
    });
  });

  document.getElementById("qb-select-all-subjects").addEventListener("click", () => {
    (state.data?.subjects || []).forEach((s) => state.qbSelectedSubjects.add(s.id));
    renderQuizBuilderTab();
  });

  document.getElementById("qb-clear-subjects").addEventListener("click", () => {
    state.qbSelectedSubjects.clear();
    state.qbSelectedTopics.clear();
    renderQuizBuilderTab();
  });

  document.getElementById("qb-select-all-topics").addEventListener("click", () => {
    const visible =
      state.qbSelectedSubjects.size > 0
        ? state.data.topics.filter((t) => state.qbSelectedSubjects.has(t.subject_id))
        : state.data.topics;
    visible.forEach((t) => state.qbSelectedTopics.add(t.id));
    renderQuizBuilderTab();
  });

  document.getElementById("qb-clear-topics").addEventListener("click", () => {
    state.qbSelectedTopics.clear();
    renderQuizBuilderTab();
  });

  ["qb-question-type", "qb-difficulty", "qb-pool", "qb-count"].forEach((id) => {
    document.getElementById(id).addEventListener("change", updateBuilderHandpickPreview);
  });

  document.getElementById("quiz-builder-form").addEventListener("submit", (e) => {
    e.preventDefault();
    startQuizWithFilters(getBuilderFilters());
  });

  document.getElementById("qb-save-preset-btn").addEventListener("click", async () => {
    const filters = getBuilderFilters();
    const title =
      document.getElementById("qb-title").value.trim() ||
      prompt("Name your custom quiz preset:", "Malak's Custom Year 8 Mix");
    if (!title) return;
    try {
      await apiFetch("/api/custom-quizzes", {
        method: "POST",
        body: JSON.stringify({
          title,
          description: `${filters.mode} mode`,
          config: filters,
        }),
      });
      await loadBootstrap();
      showToast(`💾 Saved custom quiz preset: "${title}"!`);
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  });

  // Question Creator Form events
  document.getElementById("cq-subject").addEventListener("change", (e) => {
    populateCreatorTopics(e.target.value);
  });

  document.getElementById("cq-type").addEventListener("change", (e) => {
    const isMcq = e.target.value === "mcq";
    document.getElementById("cq-mcq-options-group").classList.toggle("hidden", !isMcq);
    document.getElementById("cq-non-mcq-extra").classList.toggle("hidden", isMcq);
  });

  document.getElementById("create-question-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const qType = document.getElementById("cq-type").value;
    const options =
      qType === "mcq"
        ? [
            document.getElementById("cq-opt-1").value.trim(),
            document.getElementById("cq-opt-2").value.trim(),
            document.getElementById("cq-opt-3").value.trim(),
            document.getElementById("cq-opt-4").value.trim(),
          ].filter(Boolean)
        : [];

    const answer = document.getElementById("cq-answer").value.trim();
    if (qType === "mcq" && options.length < 2) {
      showToast("⚠️ Please provide at least 2 MCQ options.");
      return;
    }
    if (qType === "mcq" && !options.includes(answer)) {
      options[0] = answer;
    }

    const accepted = document
      .getElementById("cq-accepted")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const keywords = document
      .getElementById("cq-keywords")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await apiFetch("/api/questions", {
        method: "POST",
        body: JSON.stringify({
          subject_id: document.getElementById("cq-subject").value,
          topic_id: document.getElementById("cq-topic").value,
          type: qType,
          difficulty: document.getElementById("cq-difficulty").value,
          prompt: document.getElementById("cq-prompt").value.trim(),
          options,
          answer,
          accepted_answers: accepted,
          required_keywords: keywords,
          key_point: document.getElementById("cq-keypoint").value.trim(),
          explanation: document.getElementById("cq-explanation").value.trim(),
          add_to_cheatsheet: document.getElementById("cq-add-to-cs").checked,
        }),
      });
      e.target.reset();
      await loadBootstrap();
      showToast("✨ Custom question added and linked to Topic Cheat Sheet!");
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  });

  ["qbank-filter-subject", "qbank-filter-type"].forEach((id) => {
    document.getElementById(id).addEventListener("change", renderQuestionBankList);
  });
  document.getElementById("qbank-search").addEventListener("input", renderQuestionBankList);

  document.getElementById("sync-curriculum-btn").addEventListener("click", async () => {
    try {
      const res = await apiFetch("/api/sync-curriculum", { method: "POST", body: "{}" });
      await loadBootstrap();
      showToast(
        `🔄 Synced ${res.synced.subjects} subjects, ${res.synced.topics} Cheat Sheets, and ${res.synced.questions} questions!`
      );
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  });

  // Quiz Player Controls
  document.getElementById("qp-exit-btn").addEventListener("click", () => {
    stopExamTimer();
    state.quiz = null;
    document.getElementById("quiz-player-modal").classList.add("hidden");
  });

  document.getElementById("qp-peek-cs-btn").addEventListener("click", () => {
    if (!state.quiz || state.quiz.mode === "exam") return;
    const idx = state.quiz.currentIndex;
    const q = state.quiz.questions[idx];
    const resp = state.quiz.responses[idx];
    if (!resp.checked) {
      resp.peeked_cheatsheet = true;
      renderCurrentQuizQuestion();
    }
    openCheatSheetModal(q.topic_id, q.key_point);
  });

  document.getElementById("qp-open-full-cs-after-btn").addEventListener("click", () => {
    if (!state.quiz) return;
    const q = state.quiz.questions[state.quiz.currentIndex];
    openCheatSheetModal(q.topic_id, q.key_point);
  });

  document.getElementById("qp-self-override-btn").addEventListener("click", () => {
    if (!state.quiz) return;
    const resp = state.quiz.responses[state.quiz.currentIndex];
    resp.self_override_correct = true;
    resp.is_correct = true;
    resp.feedback_note = "Marked correct by self-review!";
    playChime("correct");
    renderCurrentQuizQuestion();
    showToast("✅ Answer marked correct!");
  });

  document.getElementById("qp-check-btn").addEventListener("click", checkCurrentPracticeAnswer);

  document.getElementById("qp-written-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!state.quiz) return;
      const resp = state.quiz.responses[state.quiz.currentIndex];
      if (state.quiz.mode === "practice" && !resp.checked) {
        checkCurrentPracticeAnswer();
      } else if (state.quiz.currentIndex < state.quiz.questions.length - 1) {
        document.getElementById("qp-next-btn").click();
      } else {
        finishAndSubmitQuiz();
      }
    }
  });

  document.getElementById("qp-prev-btn").addEventListener("click", () => {
    if (!state.quiz || state.quiz.currentIndex <= 0) return;
    const currQ = state.quiz.questions[state.quiz.currentIndex];
    if (currQ.type === "non_mcq") {
      state.quiz.responses[state.quiz.currentIndex].user_answer = document
        .getElementById("qp-written-input")
        .value.trim();
    }
    state.quiz.currentIndex -= 1;
    renderCurrentQuizQuestion();
  });

  document.getElementById("qp-next-btn").addEventListener("click", () => {
    if (!state.quiz || state.quiz.currentIndex >= state.quiz.questions.length - 1) return;
    const currQ = state.quiz.questions[state.quiz.currentIndex];
    if (currQ.type === "non_mcq") {
      state.quiz.responses[state.quiz.currentIndex].user_answer = document
        .getElementById("qp-written-input")
        .value.trim();
    }
    state.quiz.currentIndex += 1;
    renderCurrentQuizQuestion();
  });

  document.getElementById("qp-finish-btn").addEventListener("click", finishAndSubmitQuiz);

  document.getElementById("res-done-btn").addEventListener("click", () => {
    state.quiz = null;
    document.getElementById("quiz-player-modal").classList.add("hidden");
  });

  document.querySelectorAll(".char-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const inp = document.getElementById("qp-written-input");
      if (inp.disabled) return;
      const ch = btn.dataset.char;
      const start = inp.selectionStart ?? inp.value.length;
      const end = inp.selectionEnd ?? inp.value.length;
      inp.value = inp.value.slice(0, start) + ch + inp.value.slice(end);
      inp.focus();
      inp.setSelectionRange(start + ch.length, start + ch.length);
    });
  });

  document.getElementById("csd-close-btn").addEventListener("click", () => {
    document.getElementById("cheatsheet-dialog").close();
  });
  document.getElementById("csd-print-btn").addEventListener("click", () => {
    window.print();
  });

  document.getElementById("open-settings-btn").addEventListener("click", () => {
    document.getElementById("settings-dialog").showModal();
  });
  document.getElementById("settings-close-btn").addEventListener("click", () => {
    document.getElementById("settings-dialog").close();
  });

  document.getElementById("change-pwd-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const current_password = document.getElementById("cp-current").value;
    const new_password = document.getElementById("cp-new").value;
    try {
      const res = await apiFetch("/api/change-password", {
        method: "POST",
        body: JSON.stringify({ current_password, new_password }),
      });
      e.target.reset();
      showToast(`🔑 ${res.message}`);
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  });

  document.getElementById("export-backup-btn").addEventListener("click", async () => {
    try {
      const backup = await apiFetch("/api/backup/export");
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `malak_year8_hub_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("⬇️ Progress backup downloaded!");
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  });

  document.getElementById("import-backup-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      await apiFetch("/api/backup/import", {
        method: "POST",
        body: JSON.stringify(json),
      });
      await loadBootstrap();
      showToast("⬆️ Backup restored successfully!");
    } catch (err) {
      showToast(`❌ Failed to restore backup: ${err.message}`);
    }
  });

  // Gigi's Wardrobe Studio buttons
  document.getElementById("wardrobe-reset-preview-btn")?.addEventListener("click", () => {
    state.wardrobePreview = null;
    renderWardrobeTab();
  });

  document.getElementById("wardrobe-randomize-btn")?.addEventListener("click", async () => {
    if (!state.data) return;
    state.wardrobePreview = null;
    const unlockedAccs = state.data.accessories.filter((a) => a.unlocked);
    const unlockedBgs = (state.data.backgrounds || []).filter((b) => b.unlocked);
    const randomSlots = { neck: null, eyes: null, head: null, flair: null };

    ["neck", "eyes", "head", "flair"].forEach((slotKey) => {
      const pool = unlockedAccs.filter((a) => a.slot === slotKey);
      if (pool.length > 0) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        randomSlots[slotKey] = pick.id;
      }
    });

    const randomBg =
      unlockedBgs.length > 0
        ? unlockedBgs[Math.floor(Math.random() * unlockedBgs.length)].id
        : "savanna_sunrise";

    await apiFetch("/api/profile/avatar", {
      method: "POST",
      body: JSON.stringify({
        equipped_accessories: randomSlots,
        background_id: randomBg,
      }),
    });
    playChime("fanfare");
    await loadBootstrap();
    showToast("🎲 Gigi styled with a fresh randomized look!");
  });

  document.getElementById("wardrobe-clear-all-btn")?.addEventListener("click", async () => {
    state.wardrobePreview = null;
    await apiFetch("/api/profile/avatar", {
      method: "POST",
      body: JSON.stringify({ clear_slot: "all" }),
    });
    await loadBootstrap();
    showToast("🧹 Cleared all accessories from Gigi.");
  });

  document.getElementById("revoke-other-sessions-btn")?.addEventListener("click", async () => {
    try {
      const res = await apiFetch("/api/security/revoke-sessions", { method: "POST", body: "{}" });
      await loadBootstrap();
      showToast(`🚫 Logged out ${res.revoked_count || 0} other active session(s)!`);
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  });

  // Delegated click handlers
  document.body.addEventListener("click", async (e) => {
    const target = e.target.closest(
      "[data-goto-tab], [data-dept-filter], [data-practice-subject], [data-view-subject-cs], [data-open-cs], [data-practice-topic], [data-retry-single-q], [data-cs-subj], [data-star-topic], [data-add-pt-topic], [data-qb-subj], [data-qb-topic], [data-launch-preset], [data-delete-preset], [data-delete-q], [data-equip-acc], [data-equip-bg], [data-clear-slot], [data-tryon-type], [data-wardrobe-mood], [data-acc-slot-filter], [data-mcq-opt], [data-goto-q], [data-ack-all-alerts], [data-trust-device], [data-toggle-trust-device], [data-rename-device], [data-revoke-other-sessions], [data-open-security-settings], .cs-point-text"
    );
    if (!target) return;

    if (target.dataset.ackAllAlerts) {
      await apiFetch("/api/security/ack-alerts", { method: "POST", body: "{}" });
      await loadBootstrap();
      showToast("🛡️ Security alerts dismissed.");
      return;
    }

    if (target.dataset.trustDevice) {
      await apiFetch("/api/security/trust-device", {
        method: "POST",
        body: JSON.stringify({ device_id: target.dataset.trustDevice, is_trusted: true }),
      });
      await loadBootstrap();
      showToast("✅ Device marked as Trusted!");
      return;
    }

    if (target.dataset.toggleTrustDevice) {
      const trust = target.dataset.targetTrust === "1";
      await apiFetch("/api/security/trust-device", {
        method: "POST",
        body: JSON.stringify({ device_id: target.dataset.toggleTrustDevice, is_trusted: trust }),
      });
      await loadBootstrap();
      showToast(trust ? "✅ Device marked as Trusted!" : "⚠️ Device marked as Untrusted.");
      return;
    }

    if (target.dataset.renameDevice) {
      const currentName = target.dataset.currentName || "";
      const newName = prompt("Give this device a friendly name (e.g. Malak's iPad, Dad's Phone):", currentName);
      if (!newName || !newName.trim()) return;
      await apiFetch("/api/security/trust-device", {
        method: "POST",
        body: JSON.stringify({
          device_id: target.dataset.renameDevice,
          is_trusted: true,
          custom_name: newName.trim(),
        }),
      });
      await loadBootstrap();
      showToast(`📱 Renamed device to "${newName.trim()}"!`);
      return;
    }

    if (target.dataset.revokeOtherSessions) {
      const res = await apiFetch("/api/security/revoke-sessions", { method: "POST", body: "{}" });
      await loadBootstrap();
      showToast(`🚫 Logged out ${res.revoked_count || 0} other active session(s)!`);
      return;
    }

    if (target.dataset.openSecuritySettings) {
      document.getElementById("settings-dialog").showModal();
      return;
    }

    if (target.classList.contains("cs-point-text") && state.csMemoryMode) {
      target.classList.toggle("revealed");
      return;
    }

    if (target.dataset.gotoTab) {
      switchTab(target.dataset.gotoTab);
      return;
    }

    if (target.dataset.wardrobeMood) {
      state.wardrobeMood = target.dataset.wardrobeMood;
      renderWardrobeTab();
      return;
    }

    if (target.dataset.accSlotFilter) {
      state.wardrobeSlotFilter = target.dataset.accSlotFilter;
      renderWardrobeTab();
      return;
    }

    if (target.dataset.tryonType) {
      const tType = target.dataset.tryonType;
      const tId = target.dataset.tryonId;
      if (tType === "accessory") {
        const acc = state.data.accessories.find((a) => a.id === tId);
        if (acc) {
          state.wardrobePreview = {
            type: "accessory",
            id: acc.id,
            name: acc.name,
            slot: acc.slot,
            xp_required: acc.xp_required,
          };
          playChime("memorize");
          renderWardrobeTab();
          showToast(`👀 Trying on "${acc.name}" in Gigi's Studio!`);
        }
      } else if (tType === "background") {
        const bg = (state.data.backgrounds || []).find((b) => b.id === tId);
        if (bg) {
          state.wardrobePreview = {
            type: "background",
            id: bg.id,
            name: bg.name,
            xp_required: bg.xp_required,
          };
          playChime("memorize");
          renderWardrobeTab();
          showToast(`👀 Previewing "${bg.name}" background!`);
        }
      }
      return;
    }

    if (target.dataset.clearSlot) {
      state.wardrobePreview = null;
      await apiFetch("/api/profile/avatar", {
        method: "POST",
        body: JSON.stringify({ clear_slot: target.dataset.clearSlot }),
      });
      await loadBootstrap();
      showToast("✨ Removed accessory from Gigi.");
      return;
    }

    if (target.dataset.equipBg) {
      state.wardrobePreview = null;
      await apiFetch("/api/profile/avatar", {
        method: "POST",
        body: JSON.stringify({ background_id: target.dataset.equipBg }),
      });
      playChime("memorize");
      await loadBootstrap();
      showToast("🌅 Gigi's scenic background updated!");
      return;
    }

    if (target.dataset.deptFilter) {
      state.dashboardDeptFilter = target.dataset.deptFilter;
      renderDashboard();
      return;
    }

    if (target.dataset.practiceSubject) {
      const subjId = target.dataset.practiceSubject;
      const subj = state.data.subjects.find((s) => s.id === subjId);
      startQuizWithFilters({
        title: `${subj ? subj.icon + " " + subj.name : "Subject"} Practice Quiz`,
        mode: "practice",
        subject_ids: [subjId],
        count: 10,
      });
      return;
    }

    if (target.dataset.viewSubjectCs) {
      state.csSubjectFilter = target.dataset.viewSubjectCs;
      switchTab("cheatsheets");
      renderCheatSheetsTab();
      return;
    }

    if (target.dataset.openCs) {
      openCheatSheetModal(target.dataset.openCs, target.dataset.highlightKp || "");
      return;
    }

    if (target.dataset.practiceTopic) {
      const topicId = target.dataset.practiceTopic;
      const topic = state.data.topics.find((t) => t.id === topicId);
      startQuizWithFilters({
        title: `📖 ${topic ? topic.name : "Topic"} Quiz`,
        mode: "practice",
        topic_ids: [topicId],
        count: 10,
      });
      return;
    }

    if (target.dataset.retrySingleQ) {
      startQuizWithFilters({
        title: "🎯 Mistake Crusher Single Drill",
        mode: "practice",
        question_ids: [target.dataset.retrySingleQ],
      });
      return;
    }

    if (target.dataset.csSubj) {
      state.csSubjectFilter = target.dataset.csSubj;
      renderCheatSheetsTab();
      return;
    }

    if (target.dataset.starTopic) {
      const topicId = target.dataset.starTopic;
      await apiFetch("/api/cheatsheets/star", {
        method: "POST",
        body: JSON.stringify({ topic_id: topicId }),
      });
      await loadBootstrap();
      return;
    }

    if (target.dataset.addPtTopic) {
      const topicId = target.dataset.addPtTopic;
      const inp = document.getElementById(`add-pt-input-${topicId}`);
      const val = inp ? inp.value.trim() : "";
      if (!val) return;
      await apiFetch("/api/cheatsheets/add-point", {
        method: "POST",
        body: JSON.stringify({ topic_id: topicId, new_point: val }),
      });
      if (inp) inp.value = "";
      await loadBootstrap();
      showToast("📌 Added your custom note to the Cheat Sheet!");
      return;
    }

    if (target.dataset.qbSubj) {
      const id = target.dataset.qbSubj;
      if (state.qbSelectedSubjects.has(id)) state.qbSelectedSubjects.delete(id);
      else state.qbSelectedSubjects.add(id);
      renderQuizBuilderTab();
      return;
    }

    if (target.dataset.qbTopic) {
      const id = target.dataset.qbTopic;
      if (state.qbSelectedTopics.has(id)) state.qbSelectedTopics.delete(id);
      else state.qbSelectedTopics.add(id);
      renderQuizBuilderTab();
      return;
    }

    if (target.dataset.launchPreset) {
      startQuizWithFilters({ saved_quiz_id: target.dataset.launchPreset });
      return;
    }

    if (target.dataset.deletePreset) {
      await apiFetch("/api/custom-quizzes/delete", {
        method: "POST",
        body: JSON.stringify({ id: target.dataset.deletePreset }),
      });
      await loadBootstrap();
      showToast("🗑️ Deleted saved quiz preset.");
      return;
    }

    if (target.dataset.deleteQ) {
      await apiFetch("/api/questions/delete", {
        method: "POST",
        body: JSON.stringify({ id: target.dataset.deleteQ }),
      });
      await loadBootstrap();
      showToast("🗑️ Deleted custom question.");
      return;
    }

    if (target.dataset.equipAcc) {
      state.wardrobePreview = null;
      const accId = target.dataset.equipAcc;
      const accObj = state.data.accessories.find((a) => a.id === accId);
      const wasEquipped = accObj && state.data.profile?.equipped_accessories?.[accObj.slot] === accId;
      await apiFetch("/api/profile/avatar", {
        method: "POST",
        body: JSON.stringify({ accessory_id: accId, toggle: true }),
      });
      playChime("memorize");
      await loadBootstrap();
      showToast(
        wasEquipped
          ? `✨ Took off ${accObj ? accObj.name : "accessory"}.`
          : `🦒 Gigi is now wearing ${accObj ? accObj.name : "her new accessory"}!`
      );
      return;
    }

    if (target.dataset.mcqOpt) {
      if (!state.quiz) return;
      const resp = state.quiz.responses[state.quiz.currentIndex];
      if (state.quiz.mode === "practice" && resp.checked) return;
      resp.user_answer = target.dataset.mcqOpt;
      renderCurrentQuizQuestion();
      return;
    }

    if (target.dataset.gotoQ !== undefined) {
      if (!state.quiz) return;
      state.quiz.currentIndex = parseInt(target.dataset.gotoQ, 10);
      renderCurrentQuizQuestion();
      return;
    }
  });

  // Delegated checkbox changes
  document.body.addEventListener("change", async (e) => {
    const target = e.target;
    if (target.dataset?.memTopic && target.dataset?.memKey) {
      const topicId = target.dataset.memTopic;
      const pointKey = target.dataset.memKey;
      const res = await apiFetch("/api/cheatsheets/memorize", {
        method: "POST",
        body: JSON.stringify({ topic_id: topicId, point_key: pointKey }),
      });
      if (res.memorized) {
        playChime("memorize");
        showToast("✅ Key Point Memorized! +5 XP earned!");
      }
      await loadBootstrap();
      if (document.getElementById("cheatsheet-dialog").open) {
        openCheatSheetModal(topicId);
      }
      return;
    }

    if (target.dataset?.handpickId) {
      const qId = target.dataset.handpickId;
      if (target.checked) state.qbHandpickedQuestions.add(qId);
      else state.qbHandpickedQuestions.delete(qId);
    }
  });
});
