
const STORAGE_KEY = "ny2027_greetings_v1";
const MAX_HISTORY_ITEMS = 50;

const VALID_RELATIONSHIPS = [
  "Friend", "Family", "Relative", "Teacher",
  "Colleague", "Client", "Other"
];

const GREETING_TEMPLATES = {
  Friend: (name) => [
    `Dear ${name},`,
    "May this New Year bring you happiness, good health, success and countless beautiful moments. Thank you for being such a wonderful part of my life.",
    "Here's to more laughter, unforgettable memories and new adventures. Happy New Year 2027!"
  ],

  Family: (name) => [
    `Dear ${name},`,
    "Every year becomes more special because of the love, care and support we share. May 2027 fill our home with peace, good health, laughter and beautiful memories.",
    "Wishing you a year full of blessings, happiness and togetherness. Happy New Year!"
  ],

  Relative: (name) => [
    `Dear ${name},`,
    "As we welcome 2027, sending you and your family warm wishes for good health, peace, prosperity and happiness. May the year ahead bring new opportunities and countless reasons to smile.",
    "Have a wonderful New Year filled with love and blessings!"
  ],

  Teacher: (name) => [
    `Respected ${name},`,
    "Thank you for your valuable guidance, patience and encouragement. Your support inspires us to keep learning, growing and becoming better every day.",
    "May 2027 bring you good health, happiness and success. Wishing you and your family a joyful New Year!"
  ],

  Colleague: (name) => [
    `Dear ${name},`,
    "It has been wonderful working with you. May 2027 bring fresh opportunities, exciting achievements, positive teamwork and success in every challenge.",
    "Wishing you and your loved ones a happy, healthy and successful New Year!"
  ],

  Client: (name) => [
    `Dear ${name},`,
    "Thank you for your trust, support and for being a valued part of our journey. We truly appreciate the opportunity to work with you.",
    "May 2027 bring your business continued growth, new opportunities and remarkable achievements. Wishing you and your team a prosperous New Year!"
  ],

  Other: (name) => [
    `Dear ${name},`,
    "May 2027 open the door to new beginnings, beautiful opportunities, good health and happiness. May every step you take bring you closer to your dreams.",
    "Wishing you and your loved ones a wonderful year filled with peace, love and success!"
  ]
};

const RELATIONSHIP_LABELS = {
  Friend: "For a Wonderful Friend",
  Family: "For Dear Family",
  Relative: "Warm Family Wishes",
  Teacher: "With Gratitude & Respect",
  Colleague: "Season's Greetings",
  Client: "With Appreciation",
  Other: "Warm New Year Wishes"
};

// Elements
const homeLink = document.getElementById("homeLink");
const headerBadge = document.getElementById("headerBadge");
const dashboardView = document.getElementById("dashboardView");
const greetingView = document.getElementById("greetingView");

const greetingForm = document.getElementById("greetingForm");
const recipientNameInput = document.getElementById("recipientName");
const relationshipSelect = document.getElementById("relationship");
const formMessage = document.getElementById("formMessage");

const resultSection = document.getElementById("resultSection");
const resultRelationship = document.getElementById("resultRelationship");
const resultId = document.getElementById("resultId");
const qrContainer = document.getElementById("qrcode");
const qrFallback = document.getElementById("qrFallback");
const downloadBtn = document.getElementById("downloadBtn");
const previewTitle = document.getElementById("previewTitle");
const previewMessage = document.getElementById("previewMessage");
const generatedUrlInput = document.getElementById("generatedUrl");
const copyBtn = document.getElementById("copyBtn");
const localFileNote = document.getElementById("localFileNote");
const whatsappBtn = document.getElementById("whatsappBtn");
const openGreetingBtn = document.getElementById("openGreetingBtn");
const actionMessage = document.getElementById("actionMessage");
const newGreetingBtn = document.getElementById("newGreetingBtn");

const historySection = document.getElementById("historySection");
const historyCount = document.getElementById("historyCount");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const greetingRelTag = document.getElementById("greetingRelTag");
const greetingHeadline = document.getElementById("greetingHeadline");
const greetingBody = document.getElementById("greetingBody");
const replayBtn = document.getElementById("replayBtn");

const sparkleCanvas = document.getElementById("sparkleCanvas");

let currentGreeting = null;
let sparkleController = null;

function getBaseUrl() {
  return window.location.href.split("?")[0].split("#")[0];
}

function normalizeRelationship(rel) {
  return VALID_RELATIONSHIPS.includes(rel) ? rel : "Other";
}

function createUniqueId() {
  const randomPart = Math.random().toString(36).slice(2, 7);
  const timePart = Date.now().toString(36).slice(-4);
  return `ny27-${timePart}${randomPart}`;
}

function buildGreetingUrl(name, relationship, id) {
  const params = new URLSearchParams();
  params.set("name", name);
  params.set("rel", normalizeRelationship(relationship));
  params.set("id", id);
  return `${getBaseUrl()}?${params.toString()}`;
}

function getHeadlineText(name) {
  return `✨ Happy New Year 2027, ${name}! ✨`;
}

function getMessageParagraphs(name, relationship) {
  const safeRel = normalizeRelationship(relationship);
  return GREETING_TEMPLATES[safeRel](name);
}

function buildWhatsAppUrl(name, url) {
  const message = `🎉 Happy New Year 2027, ${name}! ✨

I created a special New Year greeting just for you.

Open your personalised greeting here:
${url}

May this year bring you happiness, success and beautiful memories. Have an amazing 2027! 🥳`;

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

function setStatus(element, text, type = "") {
  element.textContent = text;
  element.className = "status-message";

  if (type) {
    element.classList.add(type);
  }
}

function sanitizeFilename(name) {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `new-year-2027-${cleaned || "greeting"}.png`;
}

// Local storage helpers
function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(items) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // Ignore storage errors
  }
}

function addToHistory(entry) {
  const history = loadHistory().filter(
    (item) => item.id !== entry.id
  );

  history.unshift(entry);
  saveHistory(history);
  renderHistory();
}

function removeFromHistory(id) {
  const history = loadHistory().filter(
    (item) => item.id !== id
  );

  saveHistory(history);
  renderHistory();
}

// QR Rendering
function renderQrCode(url) {
  qrContainer.innerHTML = "";
  qrFallback.textContent = "";
  qrFallback.classList.add("hidden");
  downloadBtn.disabled = false;

  if (typeof QRCode === "undefined") {
    qrFallback.textContent =
      "QR library could not load. Check your internet connection and refresh.";

    qrFallback.classList.remove("hidden");
    downloadBtn.disabled = true;
    return;
  }

  try {
    new QRCode(qrContainer, {
      text: url,
      width: 180,
      height: 180,
      colorDark: "#061124",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M
    });

    const img = qrContainer.querySelector("img");

    if (img) {
      img.alt = "Personalised New Year 2027 QR code";
    }
  } catch {
    qrFallback.textContent =
      "This link is too long for a QR code. Please use a shorter name.";

    qrFallback.classList.remove("hidden");
    downloadBtn.disabled = true;
  }
}

function downloadQrWithQuietZone() {
  if (!currentGreeting) return;

  const canvas = qrContainer.querySelector("canvas");
  const img = qrContainer.querySelector("img");
  const quietZone = 20;

  const filename = sanitizeFilename(currentGreeting.name);

  if (canvas) {
    const out = document.createElement("canvas");

    out.width = canvas.width + quietZone * 2;
    out.height = canvas.height + quietZone * 2;

    const ctx = out.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, quietZone, quietZone);

    triggerDownload(out.toDataURL("image/png"), filename);
    setStatus(actionMessage, "Your QR code has been downloaded!", "success");
    return;
  }

  if (img && img.src) {
    const tempImg = new Image();

    tempImg.onload = () => {
      const out = document.createElement("canvas");

      out.width = tempImg.naturalWidth + quietZone * 2;
      out.height = tempImg.naturalHeight + quietZone * 2;

      const ctx = out.getContext("2d");

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(tempImg, quietZone, quietZone);

      triggerDownload(out.toDataURL("image/png"), filename);
      setStatus(actionMessage, "Your QR code has been downloaded!", "success");
    };

    tempImg.onerror = () => {
      triggerDownload(img.src, filename);
      setStatus(actionMessage, "Your QR code has been downloaded!", "success");
    };

    tempImg.src = img.src;
    return;
  }

  setStatus(actionMessage, "No QR code available to download yet.", "error");
}

function triggerDownload(href, filename) {
  const link = document.createElement("a");

  link.href = href;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Clipboard helper
async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const helper = document.createElement("textarea");

  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.left = "-9999px";

  document.body.appendChild(helper);
  helper.select();

  const ok = document.execCommand("copy");
  document.body.removeChild(helper);

  if (!ok) {
    throw new Error("Copy failed");
  }
}

// Dashboard result display
function showGeneratedGreeting(entry) {
  currentGreeting = entry;

  resultRelationship.textContent = entry.relationship;
  resultId.textContent = entry.id;
  previewTitle.textContent = getHeadlineText(entry.name);

  previewMessage.textContent = getMessageParagraphs(
    entry.name,
    entry.relationship
  ).join("\n\n");

  generatedUrlInput.value = entry.url;
  whatsappBtn.href = buildWhatsAppUrl(entry.name, entry.url);
  openGreetingBtn.href = entry.url;

  const hostname = window.location.hostname;

  const isLocalPreview =
    window.location.protocol === "file:" ||
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]";

  localFileNote.classList.toggle("hidden", !isLocalPreview);

  renderQrCode(entry.url);
  setStatus(actionMessage, "");

  resultSection.classList.remove("hidden");

  resultSection.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}

function renderHistory() {
  const items = loadHistory();

  historyCount.textContent = String(items.length);

  if (items.length === 0) {
    historySection.classList.add("hidden");
    historyList.innerHTML = "";
    return;
  }

  historySection.classList.remove("hidden");
  historyList.innerHTML = "";

  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";

    const meta = document.createElement("div");
    meta.className = "history-meta";

    const nameEl = document.createElement("div");
    nameEl.className = "history-name";
    nameEl.textContent = item.name;

    const subEl = document.createElement("div");
    subEl.className = "history-sub";
    subEl.textContent = `${item.relationship} • ${item.id}`;

    meta.appendChild(nameEl);
    meta.appendChild(subEl);

    const actions = document.createElement("div");
    actions.className = "history-actions";

    const showBtn = document.createElement("button");

    showBtn.type = "button";
    showBtn.className = "history-btn";
    showBtn.textContent = "Show QR";

    showBtn.addEventListener("click", () => {
      recipientNameInput.value = item.name;
      relationshipSelect.value = normalizeRelationship(item.relationship);
      showGeneratedGreeting(item);
    });

    const openLink = document.createElement("a");

    openLink.className = "history-btn";
    openLink.href = item.url;
    openLink.textContent = "Open";

    const copyItemBtn = document.createElement("button");

    copyItemBtn.type = "button";
    copyItemBtn.className = "history-btn";
    copyItemBtn.textContent = "Copy";

    copyItemBtn.addEventListener("click", async () => {
      try {
        await copyTextToClipboard(item.url);
        setStatus(formMessage, `Link for ${item.name} copied successfully!`, "success");
      } catch {
        setStatus(formMessage, "Could not copy the link. Please try again.", "error");
      }
    });

    const delBtn = document.createElement("button");

    delBtn.type = "button";
    delBtn.className = "history-btn delete";
    delBtn.textContent = "×";
    delBtn.setAttribute(
      "aria-label",
      `Remove ${item.name} from saved list`
    );

    delBtn.addEventListener("click", () => {
      removeFromHistory(item.id);
    });

    actions.appendChild(showBtn);
    actions.appendChild(openLink);
    actions.appendChild(copyItemBtn);
    actions.appendChild(delBtn);

    li.appendChild(meta);
    li.appendChild(actions);

    historyList.appendChild(li);
  });
}

// Celebratory Canvas Particles
function initSparkles(intense = false) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return null;
  }

  const ctx = sparkleCanvas.getContext("2d");

  if (!ctx) return null;

  let width = 0;
  let height = 0;

  const colors = [
    "#ffd166",
    "#38bdf8",
    "#fef08a",
    "#e0f2fe"
  ];

  const count = intense ? 52 : 24;
  const particles = [];

  function resize() {
    width = sparkleCanvas.width = window.innerWidth;
    height = sparkleCanvas.height = window.innerHeight;
  }

  function createParticle(fromBurst = false) {
    return {
      x: Math.random() * width,

      y: fromBurst
        ? height * (0.15 + Math.random() * 0.45)
        : Math.random() * height,

      radius: Math.random() * (intense ? 2.6 : 1.8) + 0.8,

      vx: (Math.random() - 0.5) * (fromBurst ? 2.4 : 0.3),

      vy: fromBurst
        ? Math.random() * -2.2 - 0.4
        : -(Math.random() * 0.35 + 0.12),

      alpha: Math.random() * 0.55 + 0.25,

      color: colors[Math.floor(Math.random() * colors.length)],

      life: fromBurst
        ? 90 + Math.random() * 40
        : Infinity
    };
  }

  resize();

  for (let i = 0; i < count; i++) {
    particles.push(createParticle(false));
  }

  window.addEventListener("resize", resize);

  function frame() {
    ctx.clearRect(0, 0, width, height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      p.x += p.vx;
      p.y += p.vy;

      if (p.life !== Infinity) {
        p.vy += 0.03;
        p.life -= 1;
        p.alpha = Math.max(0, p.life / 120);

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
      } else {
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
      }

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);

  return {
    burst() {
      for (let i = 0; i < 36; i++) {
        particles.push(createParticle(true));
      }
    }
  };
}

// Recipient View Renderer
function renderGreetingPage(name, relationship) {
  const safeRel = normalizeRelationship(relationship);

  document.title = `Happy New Year 2027, ${name}!`;
  headerBadge.textContent = "SPECIAL GREETING";

  dashboardView.classList.add("hidden");
  greetingView.classList.remove("hidden");

  greetingRelTag.textContent = RELATIONSHIP_LABELS[safeRel];
  greetingHeadline.textContent = getHeadlineText(name);

  greetingBody.innerHTML = "";

  getMessageParagraphs(name, safeRel).forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    greetingBody.appendChild(p);
  });

  // Create a Greeting button removed. Keep the home link.
  homeLink.href = getBaseUrl();

  sparkleController = initSparkles(true);

  if (sparkleController) {
    sparkleController.burst();
  }
}

// Celebrate Again button
function replayGreetingAnimation() {
  greetingView.classList.add("replaying");

  void greetingView.offsetWidth;

  greetingView.classList.remove("replaying");

  if (sparkleController) {
    sparkleController.burst();
  }
}

// Dashboard Event Listeners
function initDashboard() {
  homeLink.href = getBaseUrl();

  renderHistory();
  sparkleController = initSparkles(false);

  recipientNameInput.addEventListener("input", () => {
    if (formMessage.classList.contains("error")) {
      setStatus(formMessage, "");
    }
  });

  greetingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = recipientNameInput.value.trim();
    const relationship = normalizeRelationship(relationshipSelect.value);

    if (!name) {
      setStatus(
        formMessage,
        "Please enter a name to create your personalised New Year greeting.",
        "error"
      );

      recipientNameInput.focus();
      return;
    }

    const id = createUniqueId();
    const url = buildGreetingUrl(name, relationship, id);

    const entry = {
      id,
      name,
      relationship,
      url,
      createdAt: new Date().toISOString()
    };

    setStatus(
      formMessage,
      `Your special New Year greeting for ${name} is ready!`,
      "success"
    );

    addToHistory(entry);
    showGeneratedGreeting(entry);
  });

  copyBtn.addEventListener("click", async () => {
    if (!currentGreeting) return;

    try {
      await copyTextToClipboard(currentGreeting.url);

      copyBtn.textContent = "Copied!";

      setStatus(
        actionMessage,
        "Greeting link copied! It's ready to share.",
        "success"
      );

      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1800);
    } catch {
      generatedUrlInput.select();

      setStatus(
        actionMessage,
        "Select the link above and press Ctrl+C to copy.",
        "error"
      );
    }
  });

  downloadBtn.addEventListener("click", downloadQrWithQuietZone);

  newGreetingBtn.addEventListener("click", () => {
    recipientNameInput.value = "";

    setStatus(formMessage, "");
    setStatus(actionMessage, "");

    recipientNameInput.focus();

    greetingForm.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });

  clearHistoryBtn.addEventListener("click", () => {
    saveHistory([]);
    renderHistory();

    setStatus(
      formMessage,
      "Your saved greeting history has been cleared.",
      "success"
    );
  });
}

// Route based on URL parameters
const params = new URLSearchParams(window.location.search);

const recipientFromUrl = (params.get("name") || "").trim();
const relationshipFromUrl = params.get("rel") || "Friend";

if (recipientFromUrl) {
  renderGreetingPage(recipientFromUrl, relationshipFromUrl);

  // This listener remains active after removing Create a Greeting.
  if (replayBtn) {
    replayBtn.addEventListener("click", replayGreetingAnimation);
  }
} else {
  initDashboard();
}
