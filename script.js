(() => {
  const canvas = document.getElementById("loveCanvas");
  const ctx = canvas.getContext("2d");

  const heroCard = document.getElementById("heroCard");
  const mainHeart = document.getElementById("mainHeart");
  const showerBtn = document.getElementById("showerBtn");
  const letterBtn = document.getElementById("letterBtn");
  const letterModal = document.getElementById("letterModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const kissBtn = document.getElementById("kissBtn");
  const loveCountEl = document.getElementById("loveCount");
  const toastEl = document.getElementById("toast");
  const typewriterEl = document.getElementById("typewriterText");
  const musicBtn = document.getElementById("musicBtn");
  const musicLabel = document.getElementById("musicLabel");

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const HEART_COLORS = [
    "#ff2e63",
    "#ff5c8a",
    "#ff85a2",
    "#ffb3c6",
    "#ffd6e0",
    "#ffe0b2",
  ];

  const stars = [];
  const ambientHearts = [];
  const burstParticles = [];

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createStar() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.4,
      baseAlpha: Math.random() * 0.55 + 0.15,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.008,
    };
  }

  function createAmbientHeart(startFromBottom = false) {
    const size = Math.random() * 14 + 8;
    return {
      x: Math.random() * width,
      y: startFromBottom ? height + size * 2 : Math.random() * height,
      size,
      speedY: Math.random() * 0.75 + 0.35,
      swayAmp: Math.random() * 24 + 10,
      swaySpeed: Math.random() * 0.015 + 0.006,
      phase: Math.random() * Math.PI * 2,
      rotation: (Math.random() - 0.5) * 0.5,
      rotSpeed: (Math.random() - 0.5) * 0.008,
      alpha: Math.random() * 0.42 + 0.14,
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
    };
  }

  function drawHeartPath(c, x, y, size, rotation, color, alpha) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    c.globalAlpha = Math.max(0, Math.min(1, alpha));
    c.fillStyle = color;

    const s = size / 16;
    c.beginPath();
    c.moveTo(0, 4 * s);
    c.bezierCurveTo(0, -2 * s, -9 * s, -2 * s, -9 * s, 4 * s);
    c.bezierCurveTo(-9 * s, 9.5 * s, 0, 14 * s, 0, 16 * s);
    c.bezierCurveTo(0, 14 * s, 9 * s, 9.5 * s, 9 * s, 4 * s);
    c.bezierCurveTo(9 * s, -2 * s, 0, -2 * s, 0, 4 * s);
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawSparkle(c, p) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.rotation);
    c.globalAlpha = Math.max(0, p.alpha);
    c.fillStyle = p.color;
    const s = p.size;
    c.beginPath();
    c.moveTo(0, -s);
    c.quadraticCurveTo(0, 0, s, 0);
    c.quadraticCurveTo(0, 0, 0, s);
    c.quadraticCurveTo(0, 0, -s, 0);
    c.quadraticCurveTo(0, 0, 0, -s);
    c.closePath();
    c.fill();
    c.restore();
  }

  function spawnBurst(x, y, count = 16) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = Math.random() * 4.2 + 1.8;
      const isSparkle = i % 3 === 0;
      burstParticles.push({
        type: isSparkle ? "sparkle" : "heart",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        gravity: isSparkle ? 0.04 : 0.055,
        size: isSparkle ? Math.random() * 6 + 4 : Math.random() * 12 + 8,
        rotation: (Math.random() - 0.5) * 0.8,
        rotSpeed: (Math.random() - 0.5) * 0.08,
        alpha: 1,
        decay: Math.random() * 0.014 + 0.012,
        color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      });
    }
  }

  function triggerHeartShower() {
    const waves = 4;
    for (let w = 0; w < waves; w++) {
      setTimeout(() => {
        for (let i = 0; i < 14; i++) {
          const x = Math.random() * width;
          const y = height + 20;
          burstParticles.push({
            type: i % 4 === 0 ? "sparkle" : "heart",
            x,
            y,
            vx: (Math.random() - 0.5) * 2.4,
            vy: -(Math.random() * 5.5 + 4.5),
            gravity: 0.045,
            size: Math.random() * 15 + 10,
            rotation: (Math.random() - 0.5) * 0.6,
            rotSpeed: (Math.random() - 0.5) * 0.06,
            alpha: 1,
            decay: 0.0085,
            color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
          });
        }
      }, w * 180);
    }
  }

  function initScene() {
    resizeCanvas();
    stars.length = 0;
    ambientHearts.length = 0;

    const starCount = Math.min(90, Math.floor((width * height) / 14000));
    for (let i = 0; i < starCount; i++) {
      stars.push(createStar());
    }

    const heartCount = Math.min(28, Math.max(14, Math.floor(width / 55)));
    for (let i = 0; i < heartCount; i++) {
      ambientHearts.push(createAmbientHeart(false));
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // 1. Twinkling stars
    for (const s of stars) {
      s.phase += s.speed;
      const alpha = s.baseAlpha + Math.sin(s.phase) * 0.25;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 232, 240, ${Math.max(0.05, alpha)})`;
      ctx.fill();
    }

    // 2. Ambient floating hearts
    for (let i = 0; i < ambientHearts.length; i++) {
      const h = ambientHearts[i];
      h.y -= h.speedY;
      h.phase += h.swaySpeed;
      h.rotation += h.rotSpeed;
      const drawX = h.x + Math.sin(h.phase) * h.swayAmp;

      drawHeartPath(ctx, drawX, h.y, h.size, h.rotation, h.color, h.alpha);

      if (h.y < -h.size * 3) {
        ambientHearts[i] = createAmbientHeart(true);
      }
    }

    // 3. Burst particles (click & shower)
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rotation += p.rotSpeed;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      if (p.type === "sparkle") {
        drawSparkle(ctx, p);
      } else {
        drawHeartPath(ctx, p.x, p.y, p.size, p.rotation, p.color, p.alpha);
      }
    }

    requestAnimationFrame(animate);
  }

  // Typewriter romantic messages
  const messages = [
    "Her anımda, her gülüşümde sen varsın.",
    "Kalbimin en güzel hikayesi: Öykü.",
    "Seninle her gün biraz daha güzel...",
    "İyi ki varsın, iyi ki hayatımdasın.",
    "Gözlerinin içi güldükçe dünyam aydınlanıyor.",
  ];

  let msgIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function tickTypewriter() {
    const current = messages[msgIndex];
    if (!isDeleting) {
      charIndex++;
      typewriterEl.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        isDeleting = true;
        setTimeout(tickTypewriter, 2200);
        return;
      }
      setTimeout(tickTypewriter, 52);
    } else {
      charIndex--;
      typewriterEl.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        isDeleting = false;
        msgIndex = (msgIndex + 1) % messages.length;
        setTimeout(tickTypewriter, 420);
        return;
      }
      setTimeout(tickTypewriter, 28);
    }
  }

  // Love counter & milestone toast
  let loveClicks = 0;
  let toastTimer = null;

  const milestones = {
    1: "İlk kalp Öykü'ye gönderildi! ❤️",
    5: "5 kalp! Sevgi katlanarak büyüyor ✨",
    10: "10 kalp! Öykü'ye sonsuz sevgi 💕",
    25: "25 kalp! Kalbim hep seninle atıyor 💓",
    50: "50 kalp! Aşkımız sınırsız ♾️❤️",
  };

  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  function incrementLove(amount = 1) {
    loveClicks += amount;
    loveCountEl.textContent = `${loveClicks} ❤️`;
    if (milestones[loveClicks]) {
      showToast(milestones[loveClicks]);
    }
  }

  // 3D subtle tilt & spotlight glow on desktop hover
  heroCard.addEventListener("mousemove", (e) => {
    const rect = heroCard.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = (x / rect.width) * 100;
    const py = (y / rect.height) * 100;

    heroCard.style.setProperty("--mx", `${px}%`);
    heroCard.style.setProperty("--my", `${py}%`);

    const rotateY = ((x / rect.width) - 0.5) * 7;
    const rotateX = ((y / rect.height) - 0.5) * -7;
    heroCard.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  heroCard.addEventListener("mouseleave", () => {
    heroCard.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  });

  // Click anywhere to burst hearts
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    spawnBurst(e.clientX, e.clientY, 14);
    incrementLove(1);
  });

  mainHeart.addEventListener("click", (e) => {
    e.stopPropagation();
    const rect = mainHeart.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
    incrementLove(1);
  });

  mainHeart.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const rect = mainHeart.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
      incrementLove(1);
    }
  });

  showerBtn.addEventListener("click", () => {
    triggerHeartShower();
    incrementLove(5);
    showToast("Öykü için kalp yağmuru başladı! 💖✨");
  });

  // Love letter modal
  function openModal() {
    letterModal.hidden = false;
    closeModalBtn.focus();
  }

  function closeModal() {
    letterModal.hidden = true;
    letterBtn.focus();
  }

  letterBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);

  kissBtn.addEventListener("click", () => {
    closeModal();
    triggerHeartShower();
    incrementLove(3);
    showToast("Mektuptan Öykü'ye kucak dolusu kalpler gönderildi! 💌❤️");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !letterModal.hidden) {
      closeModal();
    }
  });

  // Gentle Web Audio romantic music-box melody (optional toggle)
  let audioCtx = null;
  let musicPlaying = false;
  let melodyTimer = null;
  let noteStep = 0;

  // Soft romantic arpeggio in F major / D minor
  const melodyFreqs = [
    349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
    293.66, 349.23, 440.0, 587.33, 440.0, 349.23,
    233.08, 349.23, 466.16, 587.33, 466.16, 349.23,
    261.63, 329.63, 392.0, 523.25, 392.0, 329.63,
  ];

  function playMusicBoxNote(freq) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const harmonic = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = audioCtx.createGain();
    harmonicGain.gain.setValueAtTime(0.08, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.085, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 1.4);
    harmonic.stop(now + 1.4);
  }

  function startMelody() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      showToast("Tarayıcınız ses sentezini desteklemiyor.");
      return;
    }
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    musicPlaying = true;
    musicBtn.classList.add("active");
    musicBtn.setAttribute("aria-pressed", "true");
    musicLabel.textContent = "Çalıyor";

    playMusicBoxNote(melodyFreqs[noteStep % melodyFreqs.length]);
    noteStep++;
    melodyTimer = setInterval(() => {
      playMusicBoxNote(melodyFreqs[noteStep % melodyFreqs.length]);
      noteStep++;
    }, 460);
  }

  function stopMelody() {
    musicPlaying = false;
    clearInterval(melodyTimer);
    melodyTimer = null;
    musicBtn.classList.remove("active");
    musicBtn.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Melodi";
  }

  musicBtn.addEventListener("click", () => {
    if (musicPlaying) {
      stopMelody();
    } else {
      startMelody();
    }
  });

  window.addEventListener("resize", initScene);

  // Start everything
  initScene();
  animate();
  tickTypewriter();

  // Welcome burst on load
  setTimeout(() => {
    spawnBurst(width / 2, height * 0.36, 20);
  }, 500);
})();
