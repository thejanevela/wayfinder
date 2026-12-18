(() => {
  const greetings = [
    {
      language: "English",
      prefix: "Hello, ",
      emphasis: "beautiful",
      suffix: " world.",
      subtitle: "Every quiet horizon begins with a single step outward.",
    },
    {
      language: "French",
      prefix: "Bonjour, ",
      emphasis: "merveilleux",
      suffix: " monde.",
      subtitle: "The morning light always finds a new way to arrive.",
    },
    {
      language: "Japanese",
      prefix: "こんにちは、",
      emphasis: "美しい",
      suffix: "世界。",
      subtitle: "Konnichiwa, utsukushii sekai — peace in the present moment.",
    },
    {
      language: "Spanish",
      prefix: "Hola, ",
      emphasis: "hermoso",
      suffix: " mundo.",
      subtitle: "Open skies, warm roads, and room to wonder.",
    },
    {
      language: "Thai",
      prefix: "สวัสดี",
      emphasis: "โลก",
      suffix: "ที่งดงาม",
      subtitle: "Sawasdee lok thi ngot-ngam — a gentle greeting to a radiant world.",
    },
    {
      language: "Italian",
      prefix: "Ciao, ",
      emphasis: "splendido",
      suffix: " mondo.",
      subtitle: "Slow down long enough to notice the golden hour.",
    },
  ];

  const htmlEl = document.documentElement;
  const themeButtons = document.querySelectorAll("[data-theme-btn]");
  const headingEl = document.getElementById("main-heading");
  const languageEl = document.getElementById("greeting-language");
  const subtitleEl = document.getElementById("greeting-translation");
  const clockEl = document.getElementById("local-clock");
  const nextGreetingBtn = document.getElementById("btn-next-greeting");
  const rippleBtn = document.getElementById("btn-ripple");
  const rippleCounterEl = document.getElementById("ripple-counter");

  let greetingIndex = 0;
  let rippleCount = 0;

  // Live local clock
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  updateClock();
  setInterval(updateClock, 15000);

  // Theme switcher
  function setTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    themeButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.themeBtn === theme);
    });
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setTheme(btn.dataset.themeBtn);
    });
  });

  // Greeting switcher
  function showNextGreeting() {
    greetingIndex = (greetingIndex + 1) % greetings.length;
    const item = greetings[greetingIndex];

    headingEl.classList.add("is-switching");
    setTimeout(() => {
      languageEl.textContent = item.language;
      headingEl.innerHTML = `${item.prefix}<em>${item.emphasis}</em>${item.suffix}`;
      subtitleEl.textContent = item.subtitle;
      headingEl.classList.remove("is-switching");
    }, 180);
  }

  if (nextGreetingBtn) {
    nextGreetingBtn.addEventListener("click", showNextGreeting);
  }

  // Interactive atmospheric canvas (floating motes + expanding ripples)
  const canvas = document.getElementById("sky-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const motes = [];
  const ripples = [];

  function getParticleRgb() {
    return getComputedStyle(htmlEl).getPropertyValue("--particle-rgb").trim() || "196, 98, 56";
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initMotes() {
    motes.length = 0;
    const count = Math.min(36, Math.max(16, Math.floor((window.innerWidth * window.innerHeight) / 38000)));
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -0.08 - Math.random() * 0.18,
        alpha: 0.12 + Math.random() * 0.25,
      });
    }
  }

  function spawnRipple(x, y) {
    rippleCount += 1;
    if (rippleCounterEl) {
      rippleCounterEl.textContent =
        rippleCount === 1 ? "1 ripple sent today" : `${rippleCount} ripples sent today`;
    }

    if (prefersReducedMotion || !ctx) return;

    ripples.push({
      x,
      y,
      r: 8,
      maxR: Math.max(140, Math.min(width, height) * 0.34),
      alpha: 0.42,
    });
  }

  if (rippleBtn) {
    rippleBtn.addEventListener("click", (e) => {
      const rect = rippleBtn.getBoundingClientRect();
      spawnRipple(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("button, a")) return;
    spawnRipple(e.clientX, e.clientY);
  });

  function animate() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const rgb = getParticleRgb();

    if (!prefersReducedMotion) {
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;

        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;

        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${m.alpha})`;
        ctx.fill();
      }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rip = ripples[i];
      rip.r += (rip.maxR - rip.r) * 0.045 + 1.1;
      rip.alpha *= 0.965;

      ctx.beginPath();
      ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgb}, ${rip.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (rip.alpha < 0.015 || rip.r >= rip.maxR) {
        ripples.splice(i, 1);
      }
    }

    requestAnimationFrame(animate);
  }

  if (canvas && ctx) {
    resizeCanvas();
    initMotes();
    window.addEventListener("resize", () => {
      resizeCanvas();
      initMotes();
    });
    requestAnimationFrame(animate);
  }
})();
