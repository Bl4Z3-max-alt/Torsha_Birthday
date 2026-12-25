(() => {
  "use strict";

  // Paste your key from web3forms.com here.
  const WEB3FORMS_KEY = "f32d1688-28ea-4b69-b424-c337aef80fb2";

  function sendToCommittee(subject, message) {
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: `Torsha site: ${subject}`, message })
    })
      .then(response => { if (!response.ok) throw new Error(`Web3Forms ${response.status}`); })
      .catch(error => console.warn("Not delivered:", error));
  }

  const BIRTHDAY = new Date("2027-01-22T00:00:00+05:30");
  const params = new URLSearchParams(window.location.search);
  const previewMode = params.get("preview") === "true";

  const $ = (selector) => document.querySelector(selector);
  const countdownScreen = $("#countdown-screen");
  const cakeScreen = $("#cake-screen");
  const birthdayScreen = $("#birthday-screen");
  const flame = $("#flame");
  const blowStatus = $("#blow-status");
  const music = $("#birthday-music");
  const musicToggle = $("#music-toggle");

  function showCake() {
    countdownScreen.classList.add("hidden");
    $("#gift-screen").classList.remove("hidden");
  }

  $("#gift-button").addEventListener("click", () => {
    $("#gift-screen").classList.add("hidden");
    cakeScreen.classList.remove("hidden");
    musicToggle.classList.remove("hidden");
    music.play().catch(() => {});
  });

  function updateCountdown() {
    const remaining = BIRTHDAY.getTime() - Date.now();
    if (remaining <= 0 || previewMode) {
      window.clearInterval(countdownTimer);
      showCake();
      return;
    }
    const seconds = Math.floor(remaining / 1000);
    $("#days").textContent = String(Math.floor(seconds / 86400)).padStart(3, "0");
    $("#hours").textContent = String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0");
    $("#minutes").textContent = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    $("#seconds").textContent = String(seconds % 60).padStart(2, "0");
  }
  let countdownTimer = 0;
  countdownTimer = window.setInterval(updateCountdown, 1000);
  updateCountdown();

  // Built-in lightweight confetti: no library or external dependency required.
  const confettiCanvas = $("#confetti-canvas");
  const ctx = confettiCanvas.getContext("2d");
  let confettiPieces = [];
  let confettiFrame = 0;
  function resizeConfetti() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas.width = Math.floor(window.innerWidth * dpr);
    confettiCanvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeConfetti();
  window.addEventListener("resize", resizeConfetti);
  function confettiBurst() {
    const colors = ["#d77f82", "#f3c6aa", "#b8c8b0", "#f4d66d", "#c5a4cf"];
    confettiPieces = Array.from({ length: 150 }, () => ({
      x: window.innerWidth * (0.2 + Math.random() * 0.6),
      y: window.innerHeight * 0.43,
      vx: (Math.random() - 0.5) * 10,
      vy: -3 - Math.random() * 9,
      gravity: 0.13 + Math.random() * 0.1,
      size: 3 + Math.random() * 5,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 100 + Math.random() * 55
    }));
    cancelAnimationFrame(confettiFrame);
    animateConfetti();
  }
  function animateConfetti() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confettiPieces = confettiPieces.filter(p => p.life > 0 && p.y < window.innerHeight + 30);
    for (const p of confettiPieces) {
      p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.angle += p.spin; p.life--;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.7);
      ctx.restore();
    }
    if (confettiPieces.length) confettiFrame = requestAnimationFrame(animateConfetti);
    else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  let extinguished = false;
  let audioContext = null;
  let analyser = null;
  let micStream = null;
  let micLoop = 0;
  function stopMic() {
    if (micLoop) cancelAnimationFrame(micLoop);
    micLoop = 0;
    if (micStream) micStream.getTracks().forEach(track => track.stop());
    micStream = null;
    analyser = null;
    if (audioContext && audioContext.state !== "closed") audioContext.close().catch(() => {});
    audioContext = null;
  }
  function extinguishCandle() {
    if (extinguished) return;
    extinguished = true;
    stopMic();
    music.volume = 1;
    music.play().catch(() => {});
    flame.classList.add("out");
    blowStatus.textContent = "Wish made. Candle defeated. 🎂";
    $("#mic-button").disabled = true;
    $("#blow-button").disabled = true;
    confettiBurst();
    window.setTimeout(() => {
      cakeScreen.classList.add("hidden");
      birthdayScreen.classList.remove("hidden");
      musicToggle.classList.remove("hidden");
      initReveals();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 950);
  }
  $("#blow-button").addEventListener("click", extinguishCandle);

  $("#mic-button").addEventListener("click", async () => {
    if (!navigator.mediaDevices?.getUserMedia || !(window.AudioContext || window.webkitAudioContext)) {
      blowStatus.textContent = "Mic detection isn't available here. Tap the candle button instead.";
      return;
    }
    const micButton = $("#mic-button");
    micButton.disabled = true;
    try {
      // Browser noise filters remove the sound of blowing, so keep them off.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } });
      if (extinguished) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      micStream = stream;
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      music.volume = 0.2; // quieter, so the song does not count as a blow
      await audioContext.resume();
      const source = audioContext.createMediaStreamSource(micStream);
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      blowStatus.textContent = "Mic is listening. Give the candle a gentle birthday blow!";
      const startedAt = Date.now();
      const detect = () => {
        if (!analyser || extinguished) return;
        analyser.getByteTimeDomainData(samples);
        let sum = 0;
        for (const value of samples) {
          const centered = (value - 128) / 128;
          sum += centered * centered;
        }
        const rms = Math.sqrt(sum / samples.length);
        if (rms > 0.105 && Date.now() - startedAt > 500) {
          extinguishCandle();
          return;
        }
        micLoop = requestAnimationFrame(detect);
      };
      detect();
    } catch (error) {
      stopMic();
      music.volume = 1;
      micButton.disabled = extinguished;
      blowStatus.textContent = "No mic access? No worries—tap the button to blow it out.";
    }
  });

  // Optional music. The button follows what the audio element is really doing.
  function syncMusicButton() {
    const playing = !music.paused;
    musicToggle.textContent = playing ? "Ⅱ" : "♫";
    musicToggle.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
  }
  music.addEventListener("play", syncMusicButton);
  music.addEventListener("pause", syncMusicButton);
  musicToggle.addEventListener("click", () => {
    if (music.paused) music.play().catch(syncMusicButton);
    else music.pause();
  });

  // Slider: range input supports mouse, touch, keyboard, and accessible control.
  const comparison = $("#comparison");
  const range = $("#comparison-range");
  function setSlider(value) {
    comparison.style.setProperty("--split", `${value}%`);
  }
  range.addEventListener("input", event => setSlider(event.target.value));
  setSlider(range.value);

  // Timeline data: add entries here and place matching .webp files in assets/timeline/.
  const timeline = [
    {
      era: "Little Chaos Era",
      entries: [
        { image: "little.webp", position: "50% 55%", front: "Little Chaos Era", back: "A little mischief never hurt anybody. Probably.", enabled: true }
      ]
    },
    {
      era: "School Days",
      entries: [
        { image: "school.webp", position: "50% 15%", front: "School Days", back: "Making ordinary school days significantly less ordinary.", enabled: true }
      ]
    },
    {
      era: "Now (2027)",
      entries: [
        { image: "now.webp", position: "50% 60%", front: "Now (2027)", back: "Still chaotic. Slightly more photogenic. Allegedly.", enabled: true }
      ]
    }
  ];

  function createPolaroid(entry) {
    const article = document.createElement("article");
    article.className = "polaroid reveal";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "polaroid-inner";
    button.setAttribute("aria-label", `Flip photo card: ${entry.front}`);
    const front = document.createElement("span");
    front.className = "polaroid-front";
    const img = document.createElement("img");
    img.src = `./assets/timeline/${entry.image}`;
    img.alt = entry.front;
    img.style.objectPosition = entry.position;
    img.loading = "lazy";
    img.onerror = () => img.classList.add("image-missing");
    const caption = document.createElement("span");
    caption.className = "polaroid-caption";
    caption.textContent = entry.front;
    front.append(img, caption);
    const back = document.createElement("span");
    back.className = "polaroid-back";
    const label = document.createElement("span");
    label.className = "back-label";
    label.textContent = "A LITTLE MEMORY";
    const copy = document.createElement("span");
    copy.textContent = entry.back;
    const doodle = document.createElement("span");
    doodle.className = "back-doodle";
    doodle.textContent = "✿";
    back.append(label, copy, doodle);
    const flipper = document.createElement("span");
    flipper.className = "flipper";
    flipper.append(front, back);
    button.append(flipper);
    article.append(button);
    return article;
  }

  const timelineRoot = $("#timeline-groups");
  timeline.forEach(group => {
    const enabledEntries = group.entries.filter(entry => entry.enabled);
    if (!enabledEntries.length) return;
    const section = document.createElement("section");
    const heading = document.createElement("h3");
    heading.className = "era-heading";
    heading.textContent = group.era;
    const grid = document.createElement("div");
    grid.className = "era-grid";
    enabledEntries.forEach(entry => grid.append(createPolaroid(entry)));
    section.append(heading, grid);
    timelineRoot.append(section);
  });

  // One handler covers the featured card and the generated ones.
  document.querySelectorAll(".polaroid-inner").forEach(card => {
    card.setAttribute("aria-pressed", "false");
    card.addEventListener("click", () => {
      card.setAttribute("aria-pressed", String(card.classList.toggle("flipped")));
    });
  });

  function initReveals() {
    const items = document.querySelectorAll(".reveal:not(.visible)");
    if (!("IntersectionObserver" in window)) {
      items.forEach(item => item.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(item => observer.observe(item));
  }

  // Note jar: shuffle remaining notes and never repeat the immediately previous note.
  const notes = [
    "Certified menace since day one.",
    "Still waiting for that one time you admit I was right.",
    "At least your drawings carry the group chat.",
    "10/10 best friend, 4/10 listener when you're stubborn.",
    "May your Wi-Fi stay strong and your surprise tests stay canceled.",
    "Proof that chaos can still look put-together.",
    "Warning: excessive birthday confidence detected.",
    "Thanks for making even the 10 km commute stories entertaining.",
    "Officially granting you one free pass to steal the spotlight today.",
    "Don't let the extra year go to your head, Devi.",
    "Still undefeated at turning normal plans into side quests.",
    "Here's to another year of laughs and zero screenshot drama."
  ];
  let noteBag = [];
  let lastNote = -1;
  function refillNotes() {
    noteBag = notes.map((_, index) => index).filter(index => index !== lastNote);
    for (let i = noteBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [noteBag[i], noteBag[j]] = [noteBag[j], noteBag[i]];
    }
  }
  $("#pull-note").addEventListener("click", () => {
    if (!noteBag.length) refillNotes();
    const index = noteBag.pop();
    lastNote = index;
    $("#jar-note").textContent = notes[index];
  });

  // Three taps on the quiet footer star reveal the private little note.
  let secretTaps = 0;
  let secretTimer = 0;
  $("#secret-trigger").addEventListener("click", () => {
    secretTaps += 1;
    window.clearTimeout(secretTimer);
    if (secretTaps >= 3) {
      secretTaps = 0;
      $("#secret-modal").classList.remove("hidden");
      $("#close-modal").focus();
    } else {
      secretTimer = window.setTimeout(() => { secretTaps = 0; }, 1800);
    }
  });
  function closeSecret() {
    $("#secret-modal").classList.add("hidden");
    $("#secret-trigger").focus();
  }
  $("#close-modal").addEventListener("click", closeSecret);
  $("#secret-modal").addEventListener("click", event => {
    if (event.target === $("#secret-modal")) closeSecret();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Tab" && !$("#secret-modal").classList.contains("hidden")) {
      event.preventDefault();
      $("#close-modal").focus();
    }
    if (event.key === "Escape" && !$("#secret-modal").classList.contains("hidden")) closeSecret();
  });

  if (previewMode) document.title = "Preview · Happy Birthday, Torsha!";

  // Balloons
  const balloonLines = ["Professional drama detector.", "Your drawings are actually great.", "Best person to share gossip with.", "Stubborn, but in a talented way.", "Makes boring days less boring.", "Officially my favourite menace."];
  const balloonColors = ["#d77f82", "#f3a875", "#9db894", "#e8c34f", "#b48ac0", "#7fb0c9"];
  let popped = 0;
  function makeBalloons() {
    popped = 0;
    $("#balloons").replaceChildren(...balloonLines.map((line, i) => {
      const balloon = document.createElement("button");
      balloon.type = "button";
      balloon.className = "balloon";
      balloon.style.setProperty("--colour", balloonColors[i]);
      balloon.style.animationDelay = `${i * -0.4}s`;
      balloon.setAttribute("aria-label", `Pop balloon ${i + 1}`);
      balloon.addEventListener("click", () => {
        balloon.disabled = true;
        popped += 1;
        $("#balloon-message").textContent = `${line} (${popped} of ${balloonLines.length})`;
        if (popped === balloonLines.length) {
          confettiBurst();
          $("#balloon-reset").classList.remove("hidden");
        }
      });
      return balloon;
    }));
    $("#balloon-message").textContent = `0 of ${balloonLines.length} popped`;
    $("#balloon-reset").classList.add("hidden");
  }
  $("#balloon-reset").addEventListener("click", makeBalloons);
  makeBalloons();

  // Wish lantern
  $("#wish-button").addEventListener("click", () => {
    const input = $("#wish-input");
    if (!input.value.trim()) {
      $("#wish-status").textContent = "Type a wish first.";
      return;
    }
    const lantern = document.createElement("div");
    lantern.className = "lantern";
    lantern.textContent = "🏮";
    lantern.addEventListener("animationend", () => lantern.remove());
    document.body.append(lantern);
    sendToCommittee("Birthday wish", input.value.trim());
    input.value = "";
    $("#wish-status").textContent = "Your wish is on its way ✨";
  });

  // Replay the cake moment
  $("#replay-button").addEventListener("click", () => {
    extinguished = false;
    music.pause();
    music.currentTime = 0;
    flame.classList.remove("out");
    $("#mic-button").disabled = false;
    $("#blow-button").disabled = false;
    blowStatus.textContent = "Make a wish, then blow toward your mic or tap the button.";
    birthdayScreen.classList.add("hidden");
    cakeScreen.classList.remove("hidden");
    music.play().catch(() => {});
    window.scrollTo(0, 0);
  });

  // Reading progress bar
  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    $("#progress").style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  }, { passive: true });

  // Coupons
  document.querySelectorAll(".coupon").forEach(coupon => {
    coupon.addEventListener("click", () => {
      coupon.classList.add("claimed");
      coupon.disabled = true;
      sendToCommittee("Coupon claimed", coupon.textContent);
      coupon.textContent += " ✓ claimed";
    });
  });

  // Memory match with her photos
  const photos = ["baby", "little", "school", "now"];
  let openCards = [];
  let matches = 0;
  function makeGame() {
    openCards = [];
    matches = 0;
    const deck = [...photos, ...photos].sort(() => Math.random() - 0.5);
    $("#match-grid").replaceChildren(...deck.map(name => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "match-card";
      card.setAttribute("aria-label", "Hidden photo");
      card.dataset.name = name;
      card.style.setProperty("--photo", `url("assets/timeline/${name}.webp")`);
      card.addEventListener("click", () => {
        if (openCards.length === 2 || card.classList.contains("open")) return;
        card.classList.add("open");
        openCards.push(card);
        if (openCards.length < 2) return;
        if (openCards[0].dataset.name === openCards[1].dataset.name) {
          openCards = [];
          matches += 1;
          if (matches === photos.length) {
            $("#match-status").textContent = "All matched! You do know yourself.";
            confettiBurst();
          }
        } else {
          const pair = openCards;
          window.setTimeout(() => {
            pair.forEach(item => item.classList.remove("open"));
            openCards = [];
          }, 800);
        }
      });
      return card;
    }));
    $("#match-status").textContent = "Find all four pairs.";
  }
  $("#match-reset").addEventListener("click", makeGame);
  makeGame();
})();