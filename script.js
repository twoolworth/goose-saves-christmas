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
  });

  // --- 3. Chiptune Jingle Bells MIDI Player ---
  const midiBtn = document.getElementById("midi-toggle");
  let midiTimer = null;
  let noteIndex = 0;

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
    const [freq, dur] = jingleBells[noteIndex];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur / 1000);

    noteIndex = (noteIndex + 1) % jingleBells.length;
    midiTimer = setTimeout(stepMidi, dur + 30);
  }

  midiBtn.addEventListener("click", () => {
    if (midiTimer) {
      clearTimeout(midiTimer);
      midiTimer = null;
      midiBtn.textContent = "▶ PLAY MIDI";
    } else {
      const ctx = getAudioCtx();
      if (ctx && ctx.state === "suspended") ctx.resume();
      noteIndex = 0;
      midiBtn.textContent = "■ STOP MIDI";
      stepMidi();
    }
  });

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
})();
