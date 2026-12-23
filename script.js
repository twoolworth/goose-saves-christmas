// Classic 90s GeoCities interactive extras (snow, honk counter, guestbook, chiptune Jingle Bells)

// Easy-to-edit stream & fundraiser settings!
const STREAM_CONFIG = {
  streamDate: "Christmas Day — Dec 25",
  streamTime: "10:00 PM GMT",
  raisedDollars: 0,
  goalDollars: 500
};

(function () {
  // --- 0. Apply Stream Schedule & Thermometer ---
  const dateEl = document.getElementById("stream-date");
  const timeEl = document.getElementById("stream-time");
  const raisedEl = document.getElementById("raised-amount");
  const goalEl = document.getElementById("goal-amount");
  const fillEl = document.getElementById("thermo-fill");
  const pctEl = document.getElementById("thermo-pct");

  if (dateEl) dateEl.textContent = STREAM_CONFIG.streamDate;
  if (timeEl) timeEl.textContent = STREAM_CONFIG.streamTime;
  if (raisedEl) raisedEl.textContent = "$" + STREAM_CONFIG.raisedDollars;
  if (goalEl) goalEl.textContent = "$" + STREAM_CONFIG.goalDollars;
  if (fillEl && pctEl) {
    const rawPct = STREAM_CONFIG.goalDollars > 0
      ? Math.round((STREAM_CONFIG.raisedDollars / STREAM_CONFIG.goalDollars) * 100)
      : 0;
    const clampedPct = Math.max(0, Math.min(100, rawPct));
    fillEl.style.width = Math.max(8, clampedPct) + "%";
    pctEl.textContent = clampedPct + "%";
  }
  // --- 1. Falling Snowflakes ---
  const snowLayer = document.getElementById("snow-layer");
  const snowToggle = document.getElementById("snow-toggle");
  let snowEnabled = true;

  function spawnSnow() {
    snowLayer.innerHTML = "";
    if (!snowEnabled) return;
    const glyphs = ["❄", "*", "✦", "•"];
    for (let i = 0; i < 32; i++) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      flake.textContent = glyphs[i % glyphs.length];
      flake.style.left = Math.random() * 100 + "vw";
      flake.style.fontSize = 10 + Math.random() * 14 + "px";
      flake.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);
      flake.style.animationDuration = 4 + Math.random() * 6 + "s";
      flake.style.animationDelay = -(Math.random() * 8) + "s";
      snowLayer.appendChild(flake);
    }
  }

  spawnSnow();
  snowToggle.addEventListener("click", () => {
    snowEnabled = !snowEnabled;
    snowToggle.textContent = snowEnabled ? "❄ SNOW: ON" : "❄ SNOW: OFF";
    spawnSnow();
  });

  // --- 2. Honk Button (with Web Audio goose honk!) ---
  const honkBtn = document.getElementById("honk-btn");
  const honkCountEl = document.getElementById("honk-count");
  let honks = Number(localStorage.getItem("goose_honks") || "0");
  honkCountEl.textContent = honks;

  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    return audioCtx;
  }

  function playHonk() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();

    // Cute retro synth "meow" pitch curve
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.24);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  honkBtn.addEventListener("click", () => {
    honks += 1;
    honkCountEl.textContent = honks;
    localStorage.setItem("goose_honks", String(honks));
    playHonk();

    if (honks === 10 || honks === 50 || honks === 100) {
      showToast(`🏆 COOL SITE OF THE DAY!! ${honks} MEOWS UNLOCKED!! 🐱🎄`);
      spawnEmojiRain();
    }
  });

  // --- 3. Chiptune Jingle Bells MIDI Player ---
  const midiBtn = document.getElementById("midi-toggle");
  const midiLabel = document.querySelector(".midi-label");
  let midiTimer = null;
  let noteIndex = 0;
  let midiMode = "normal"; // "normal" | "turbo" | "meow"

  // [frequencyHz, durationMs]
  const jingleBells = [
    [659, 220], [659, 220], [659, 420],
    [659, 220], [659, 220], [659, 420],
    [659, 220], [784, 220], [523, 300], [587, 150], [659, 600],
    [698, 220], [698, 220], [698, 300], [698, 150],
    [698, 220], [659, 220], [659, 220], [659, 120], [659, 120],
    [659, 220], [587, 220], [587, 220], [659, 220], [587, 400], [784, 450]
  ];

  function stepMidi() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const [freq, baseDur] = jingleBells[noteIndex];
    const dur = midiMode === "turbo" ? Math.round(baseDur * 0.5) : baseDur;
    const gap = midiMode === "turbo" ? 15 : 30;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (midiMode === "meow") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq * 0.85, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + (dur / 1000) * 0.35);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.9, now + dur / 1000);
      gain.gain.setValueAtTime(0.11, now);
    } else {
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.06, now);
    }

    gain.gain.exponentialRampToValueAtTime(0.001, now + dur / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur / 1000);

    noteIndex = (noteIndex + 1) % jingleBells.length;
    midiTimer = setTimeout(stepMidi, dur + gap);
  }

  function startMidi() {
    const ctx = getAudioCtx();
    if (ctx && ctx.state === "suspended") ctx.resume();
    noteIndex = 0;
    midiBtn.textContent = "■ STOP MIDI";
    stepMidi();
  }

  midiBtn.addEventListener("click", () => {
    if (midiTimer) {
      clearTimeout(midiTimer);
      midiTimer = null;
      midiBtn.textContent = "▶ PLAY MIDI";
    } else {
      startMidi();
    }
  });

  if (midiLabel) {
    midiLabel.title = "Click for secret MIDI remixes!";
    midiLabel.addEventListener("click", () => {
      if (midiMode === "normal") {
        midiMode = "turbo";
        midiLabel.innerHTML = "⚡ BGM: <code>JINGLE_BELLS_2X.MID</code>";
        showToast("⚡ TURBO MIDI 2X SPEED ACTIVATED!!");
      } else if (midiMode === "turbo") {
        midiMode = "meow";
        midiLabel.innerHTML = "🐱 BGM: <code>MEOW_CHOIR.MID</code>";
        showToast("🐱 8-BIT MEOW CHOIR REMIX ACTIVATED!!");
      } else {
        midiMode = "normal";
        midiLabel.innerHTML = "🎵 BGM: <code>JINGLE_BELLS.MID</code>";
        showToast("🎵 Back to classic JINGLE_BELLS.MID");
      }
      if (!midiTimer) {
        startMidi();
      }
    });
  }

  // --- 4. Retro Hit Counter ---
  const hitCounterEl = document.getElementById("hit-counter");
  let hits = Number(localStorage.getItem("goose_hits") || "1337") + 1;
  localStorage.setItem("goose_hits", String(hits));
  hitCounterEl.textContent = String(hits).padStart(6, "0");

  // --- 5. Easter Eggs!! ---
  function showToast(text) {
    const existing = document.querySelector(".secret-toast");
    if (existing) existing.remove();
    const toast = document.createElement("div");
    toast.className = "secret-toast";
    toast.textContent = text;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  }

  function spawnEmojiRain() {
    const icons = ["🐱", "🎄", "🐾", "🎁"];
    for (let i = 0; i < 28; i++) {
      const el = document.createElement("span");
      el.className = "emoji-rain";
      el.textContent = icons[i % icons.length];
      el.style.left = Math.random() * 96 + "vw";
      el.style.animationDelay = (Math.random() * 0.9).toFixed(2) + "s";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 4000);
    }
  }

  function playDialUpModem() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;

    // Classic 56k carrier warble + handshake static burst
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.setValueAtTime(2400, now + 0.12);
    osc.frequency.setValueAtTime(980, now + 0.24);
    osc.frequency.setValueAtTime(2100, now + 0.36);
    osc.frequency.setValueAtTime(1650, now + 0.48);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.73);

    const bufferSize = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.4;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.05, now + 0.55);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    noise.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now + 0.55);
  }

  function playHammerClang() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  function spawnHammerSparks() {
    const glyphs = ["💥", "✨", "⚡", "★"];
    for (let i = 0; i < 8; i++) {
      const spark = document.createElement("span");
      spark.className = "impact-spark";
      spark.textContent = glyphs[i % glyphs.length];
      const angle = (Math.PI * 2 * i) / 8;
      const dist = 60 + Math.random() * 55;
      spark.style.setProperty("--dx", Math.round(Math.cos(angle) * dist) + "px");
      spark.style.setProperty("--dy", Math.round(Math.sin(angle) * dist) + "px");
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 750);
    }
  }

  function triggerHammerHit() {
    const hammer = document.createElement("div");
    hammer.className = "hammer-strike";
    hammer.innerHTML = `
      <svg viewBox="0 0 64 64" width="130" height="130" aria-hidden="true">
        <rect x="30" y="26" width="8" height="34" rx="2" fill="#c68642" stroke="#000" stroke-width="2.5"/>
        <rect x="12" y="10" width="40" height="16" rx="3" fill="#b0b8c4" stroke="#000" stroke-width="2.5"/>
        <rect x="12" y="10" width="40" height="5" fill="#e6ecf5"/>
        <rect x="8" y="12" width="6" height="12" rx="1" fill="#7c8594" stroke="#000" stroke-width="2"/>
      </svg>`;
    document.body.appendChild(hammer);

    const frame = document.querySelector(".page-frame");
    const doImpact = () => {
      playHammerClang();
      spawnHammerSparks();
      if (frame) {
        frame.classList.remove("page-shake");
        void frame.offsetWidth;
        frame.classList.add("page-shake");
      }
    };

    setTimeout(doImpact, 310);
    setTimeout(doImpact, 670);
    setTimeout(() => hammer.remove(), 1150);
  }

  // Easter Egg A: Click Santa Cat 5 times
  const sidebarGoose = document.getElementById("sidebar-goose");
  let gooseClicks = 0;
  if (sidebarGoose) {
    sidebarGoose.style.cursor = "pointer";
    sidebarGoose.addEventListener("click", () => {
      gooseClicks += 1;
      playHonk();
      if (gooseClicks === 5) {
        sidebarGoose.classList.add("turbo-spin");
        showToast("🐱 SECRET MEOW-MAS DANCE UNLOCKED!! MEOW!! 🎄");
      } else if (gooseClicks > 5) {
        sidebarGoose.classList.toggle("turbo-spin");
      }
    });
  }

  // Easter Egg B: Poke the Elf in a Bag
  const bagElf = document.getElementById("bag-elf-img");
  if (bagElf) {
    bagElf.style.cursor = "pointer";
    bagElf.addEventListener("click", () => {
      showToast("🛍️ *rustling bag noises* ...don't mind me, just guarding the candy canes.");
    });
  }

  // Easter Egg C: Type "honk" anywhere (outside inputs) + Konami Code
  const konami = [
    "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
    "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight",
    "b", "a"
  ];
  let konamiIdx = 0;
  let typedBuffer = "";

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    // Check Konami Code
    const expected = konami[konamiIdx];
    if (e.key === expected || e.key.toLowerCase() === expected) {
      konamiIdx += 1;
      if (konamiIdx === konami.length) {
        konamiIdx = 0;
        showToast("🌟 KONAMI CODE!! +1000 MEOW-MAS SPIRIT!! 🌟");
        if (sidebarGoose) sidebarGoose.classList.add("turbo-spin");
        playHonk();
      }
    } else {
      konamiIdx = 0;
    }

    // Check typing "meow" or "shalazoo"
    if (e.key.length === 1 && e.key !== " ") {
      typedBuffer = (typedBuffer + e.key.toLowerCase()).slice(-8);
      if (typedBuffer.endsWith("meow")) {
        typedBuffer = "";
        honkBtn.click();
        showToast("🐾 YOU TYPED 'MEOW'! SANTA CAT APPROVES!");
      } else if (typedBuffer === "shalazoo") {
        typedBuffer = "";
        playHonk();
        showToast("🐾 SHALA ZOO!! Hope to see you there!! 🎄");
      }
    }
  });

  // Easter Egg D: Watermarked Sleigh ("License Expired")
  const sleighWrap = document.getElementById("sleigh-wrap");
  if (sleighWrap) {
    sleighWrap.addEventListener("click", () => {
      if (!sleighWrap.querySelector(".sleigh-watermark")) {
        const mark = document.createElement("div");
        mark.className = "sleigh-watermark";
        mark.textContent = "PREVIEW — INSERT 47 CANDY CANES";
        sleighWrap.appendChild(mark);
      }
      showToast("⚠️ STOCK PHOTO LICENSE EXPIRED: Insert 47 candy canes to remove watermarks!");
    });
  }

  // Easter Egg E: Netscape Navigator 4.0 56k Dial-Up / Y2K Mode
  const netscapeBadge = document.querySelector(".netscape-badge");
  if (netscapeBadge) {
    netscapeBadge.addEventListener("click", () => {
      playDialUpModem();
      document.body.classList.add("y2k-glitch", "page-shake");
      showToast("📡 CONNECTING AT 56K... WARNING: Y2K BUG DETECTED (DEC 31, 1999)!");
      setTimeout(() => {
        document.body.classList.remove("y2k-glitch", "page-shake");
      }, 1500);
    });
  }

  // Easter Egg F: Clickable Under Construction Box
  const constructionBox = document.querySelector(".construction-box");
  if (constructionBox) {
    constructionBox.addEventListener("click", () => {
      document.body.classList.toggle("chaos-mode");
      triggerHammerHit();
      showToast("🚧 HAMMERING CODE... Added 14 more <blink> tags!!");
    });
  }
})();
