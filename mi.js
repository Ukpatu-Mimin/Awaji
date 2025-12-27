// === PARTICLES ===
const particlesContainer = document.getElementById("particles");
function createParticle() {
  const p = document.createElement("div");
  p.className = "particle";
  p.style.left = Math.random() * 100 + "vw";
  p.style.animationDuration = Math.random() * 5 + 5 + "s";
  p.style.animationDelay = Math.random() * 5 + "s";
  particlesContainer.appendChild(p);
  setTimeout(() => p.remove(), 10000);
}
setInterval(createParticle, 300);

// === LOGO PULSE ===
function pulseLogo() {
  const logo = document.querySelector(".logo-header");
  logo.style.transform = "translateX(-50%) scale(1.1)";
  setTimeout(() => (logo.style.transform = "translateX(-50%) scale(1)"), 200);
}

// === THEME TOGGLE ===
let isDark = true;
function toggleTheme() {
  isDark = !isDark;
  document.body.style.background = isDark ? "#000" : "#010020ff";
  document.getElementById("themeIcon").className = isDark
    ? "fas fa-sun"
    : "fas fa-moon";
}

// === NAVIGATION ===
function goHome() {
  location.href = "index.html";
}
function openPopup(id) {
  alert(`${id.toUpperCase()} feature coming soon!`);
}

// ===========================================
// === CAROUSEL (9 SLIDES) — FIXED ===
// ===========================================
let currentSlide = 0;
const track = document.getElementById("carouselTrack");
const dots = document.querySelectorAll(".dot");
const totalSlides = 9;
let autoSlide; // ← Global timer

// === FEATURE NAMES & ICONS ===
const featureNames = [
  "Home",
  "Class Notes",
  "Deadline Alerts",
  "Pomodoro Focus",
  "AI Review",
  "Why Awaji?",
  "Mood Tracker",
  "Study Streak",
  "Dark/Light Mode",
];

// === MAIN SLIDE FUNCTION (ONLY ONCE!) ===
function goToSlide(n) {
  currentSlide = (n + totalSlides) % totalSlides;
  track.style.transform = `translateX(-${currentSlide * 100}%)`;

  // Update dots
  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === currentSlide);
    dot.style.animation =
      i === currentSlide ? "pulseDot 1.5s infinite" : "none";
  });

  // Update cards
  updateRecent(currentSlide);
  updateSuggestion();
}

// === AUTO-SLIDE CONTROL ===
function startAutoSlide() {
  stopAutoSlide(); // Prevent duplicates
  autoSlide = setInterval(() => goToSlide(currentSlide + 1), 7000); // 7s
}

function stopAutoSlide() {
  if (autoSlide) clearInterval(autoSlide);
}

// === PAUSE ON HOVER / TAP ===
const carousel = document.querySelector(".carousel");

carousel.addEventListener("mouseenter", stopAutoSlide);
carousel.addEventListener("mouseleave", startAutoSlide);
carousel.addEventListener("touchstart", stopAutoSlide);
carousel.addEventListener("touchend", () => setTimeout(startAutoSlide, 3000));

// === SWIPE SUPPORT ===
let touchStartX = 0;
track.parentElement.addEventListener("touchstart", (e) => {
  touchStartX = e.touches[0].clientX;
  stopAutoSlide();
});
track.parentElement.addEventListener("touchend", (e) => {
  const touchEndX = e.changedTouches[0].clientX;
  if (touchStartX - touchEndX > 50) goToSlide(currentSlide + 1);
  if (touchEndX - touchStartX > 50) goToSlide(currentSlide - 1);
  setTimeout(startAutoSlide, 3000);
});

// === RECENTLY USED CARD ===
function updateRecent(featureIndex) {
  const name = featureNames[featureIndex];
  const iconClass = document.querySelectorAll(".carousel-slide .icon-card i")[
    featureIndex
  ].className;
  const recentEl = document.getElementById("recentText");
  if (recentEl) {
    recentEl.innerHTML = `<i class="${iconClass}"></i> <strong>${name}</strong><br>You used this last!`;
  }
}

// === QUICK TIP CARD ===
function updateSuggestion() {
  const hour = new Date().getHours();
  let tip = "";

  if (hour >= 5 && hour < 12) {
    tip =
      "Morning! Start with <strong>Pomodoro Focus</strong> to crush your goals.";
  } else if (hour >= 12 && hour < 17) {
    tip = "Afternoon slump? Try <strong>Mood Tracker</strong> to stay sharp.";
  } else if (hour >= 17 && hour < 22) {
    tip = "Evening study? Use <strong>AI Review</strong> to quiz yourself.";
  } else {
    tip = "Night owl? Write in <strong>Dear Diary</strong> to reflect.";
  }

  const suggestEl = document.getElementById("suggestText");
  if (suggestEl) suggestEl.innerHTML = tip;
}

// ===========================================
// === INITIALIZE ===
// ===========================================
goToSlide(0); // Show first slide
updateSuggestion(); // Set tip
startAutoSlide(); // Begin auto-slide

// ===========================================
// === MOOD SYSTEM + EMOJI RAIN (FINAL) ===
// ===========================================
let moodTimer = null;
let rainInterval = null;

function openMoodPopup() {
  document.getElementById("moodOverlay").classList.add("show");
  stopAutoSlide();
}

function closeMoodPopup() {
  document.getElementById("moodOverlay").classList.remove("show");
  // DO NOT stop rain or color here → let it run full 15s
}

function selectMood(element) {
  const color = element.getAttribute("data-color");
  const emoji = element.querySelector(".mood-emoji").textContent.trim();

  // Apply background color
  document.body.style.background = color;
  document.body.style.transition = "background 0.8s ease";

  // Start emoji rain
  startEmojiRain(emoji, color);

  // Auto-revert after 15 seconds
  clearTimeout(moodTimer);
  moodTimer = setTimeout(() => {
    document.body.style.background = "#000";
    stopEmojiRain();
  }, 15000);

  // Close popup but KEEP effect running
  closeMoodPopup();
}

// === EMOJI RAIN ===
function startEmojiRain(emoji, color) {
  stopEmojiRain();
  const container = document.getElementById("emojiRain");

  rainInterval = setInterval(() => {
    const e = document.createElement("div");
    e.className = "rain-emoji";
    e.textContent = emoji;
    e.style.color = color;
    e.style.left = Math.random() * 100 + "vw";
    e.style.animationDuration = Math.random() * 4 + 5 + "s";
    e.style.animationDelay = Math.random() * 2 + "s";
    e.style.fontSize = Math.random() * 1.5 + 1.8 + "rem";
    container.appendChild(e);

    // Remove after animation
    setTimeout(() => e.remove(), 12000);
  }, 200);
}

function stopEmojiRain() {
  if (rainInterval) clearInterval(rainInterval);
  rainInterval = null;
  const container = document.getElementById("emojiRain");
  if (container) container.innerHTML = "";
}

// Fix: Mood button click
document.querySelector('[data-tool="mood"]').onclick = openMoodPopup;

// ===========================================
// === DEADLINE SYSTEM (OFFLINE-FIRST) ===
// ===========================================
let deadlines = JSON.parse(localStorage.getItem("awajiDeadlines") || "[]");
let editingId = null;

function openDeadline() {
  document.getElementById("deadlineOverlay").classList.add("show");
  renderDeadlines();
}
function closeDeadline() {
  document.getElementById("deadlineOverlay").classList.remove("show");
}

// Render all deadlines
function renderDeadlines() {
  const list = document.getElementById("deadlineList");
  const doneCount = deadlines.filter((d) => d.done).length;
  document.getElementById("doneCount").textContent = doneCount;

  const upcoming = deadlines.filter(
    (d) =>
      !d.done &&
      new Date(d.due) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  );
  const html =
    upcoming.length === 0
      ? `<div class="empty-state"><p>No deadlines yet?<br>Enjoy the peace relaxed face</p><button class="dl-add-btn" onclick="openAddDeadline()">+ Add Your First</button></div>`
      : upcoming
          .sort((a, b) => new Date(a.due) - new Date(b.due))
          .map((dl) => {
            const timeLeft = formatTimeLeft(dl.due);
            const urgency = getUrgency(dl.due);
            const progress = dl.progress || 0;
            return `
        <div class="dl-item" style="border-left-color:${dl.color}">
          <div class="dl-content">
            <div class="dl-title">${dl.title}</div>
            <div class="dl-course">Course: ${dl.course}</div>
            <div class="dl-countdown">${timeLeft}</div>
            <div class="progress-ring" style="--p:${progress}%">
              <span>${progress}%</span>
            </div>
          </div>
          <div class="dl-actions">
            <button onclick="editDeadline('${dl.id}')">Edit</button>
            <button class="done-btn" onclick="completeDeadline('${dl.id}')">Done</button>
          </div>
        </div>`;
          })
          .join("");
  list.innerHTML = html;
}

function getUrgency(due) {
  const diff = new Date(due) - Date.now();
  if (diff < 24 * 60 * 60 * 1000) return "#E74C3C";
  if (diff < 3 * 24 * 60 * 60 * 1000) return "#FF8C00";
  return "#27AE60";
}

function formatTimeLeft(due) {
  const diff = new Date(due) - Date.now();
  if (diff < 0) return "Overdue!";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${mins} minutes left`;
}

// Add/Edit Modal
function openAddDeadline() {
  editingId = null;
  document.getElementById("modalTitle").textContent = "Add Deadline";
  document.getElementById("dlTitle").value = "";
  document.getElementById("dlCourse").value = "";
  document.getElementById("dlDue").value = "";
  document.getElementById("addDeadlineModal").classList.add("show");
}
function closeAddDeadline() {
  document.getElementById("addDeadlineModal").classList.remove("show");
}
function pickColor(el) {
  document
    .querySelectorAll(".colors span")
    .forEach((s) => s.classList.remove("selected"));
  el.classList.add("selected");
  document.getElementById("dlColor").value = el.dataset.color;
}
function saveDeadline() {
  const dl = {
    id: editingId || Date.now().toString(),
    title: document.getElementById("dlTitle").value,
    course: document.getElementById("dlCourse").value,
    due: document.getElementById("dlDue").value,
    color: document.getElementById("dlColor").value,
    progress: 0,
    done: false,
  };
  if (editingId) {
    deadlines = deadlines.map((d) => (d.id === editingId ? dl : d));
  } else {
    deadlines.push(dl);
  }
  localStorage.setItem("awajiDeadlines", JSON.stringify(deadlines));
  closeAddDeadline();
  renderDeadlines();
}
function completeDeadline(id) {
  deadlines = deadlines.map((d) => (d.id === id ? { ...d, done: true } : d));
  localStorage.setItem("awajiDeadlines", JSON.stringify(deadlines));
  celebrateCompletion();
  renderDeadlines();
}
function celebrateCompletion() {
  startEmojiRain("party popper", "#FFD700");
  setTimeout(() => stopEmojiRain(), 4000);
}

// Update navbar click
document.querySelector('[data-tool="deadline"]').onclick = openDeadline;

// Auto-update countdowns every minute
setInterval(() => {
  if (document.getElementById("deadlineOverlay").classList.contains("show")) {
    renderDeadlines();
  }
}, 60000);

// SIMPLE CALENDAR STREAK
let streakDates = JSON.parse(localStorage.getItem("awajiStreakDates") || "[]");
let currentMonth = new Date();

function openStreak() {
  document.getElementById("streakOverlay").classList.add("show");
  renderCalendar();
}

function closeStreak() {
  document.getElementById("streakOverlay").classList.remove("show");
}

function renderCalendar() {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  document.getElementById("monthYear").textContent =
    currentMonth.toLocaleString("default", { month: "long", year: "numeric" });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let html = "";
  for (let i = 0; i < firstDay; i++) html += "<div></div>";
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;
    const isToday = dateStr === new Date().toISOString().slice(0, 10);
    const hasFire = streakDates.includes(dateStr);
    const fireEmoji = hasFire ? '<span class="fire-emoji">Fire</span>' : "";
    html += `<div class="cal-day ${isToday ? "today" : ""} ${
      hasFire ? "has-fire" : ""
    }" 
         onclick="markDate('${dateStr}', this)">${day}${fireEmoji}</div>`;
  }
  document.getElementById("calDays").innerHTML = html;

  // Update streaks
  document.getElementById("currentStreak").textContent = getCurrentStreak();
  document.getElementById("longestStreak").textContent = getLongestStreak();
}

function markDate(dateStr, el) {
  if (streakDates.includes(dateStr)) return; // already marked

  streakDates.push(dateStr);
  localStorage.setItem("awajiStreakDates", JSON.stringify(streakDates));

  el.classList.add("has-fire");
  el.classList.add("ring");

  // Celebration only for today
 // ONLY REAL EMOJI RAIN – NO TEXT
  if (dateStr === new Date().toISOString().slice(0, 10)) {
    startEmojiRain("Fire", "#FF4500");
    setTimeout(stopEmojiRain, 3000);
  }

  renderCalendar();
}

function getCurrentStreak() {
  let count = 0;
  let date = new Date();
  while (true) {
    const d = date.toISOString().slice(0, 10);
    if (streakDates.includes(d)) count++;
    else break;
    date.setDate(date.getDate() - 1);
  }
  return count;
}

function getLongestStreak() {
  // simple version - improve later if needed
  return Math.max(...[0, getCurrentStreak(), 68]);
}

function prevMonth() {
  currentMonth.setMonth(currentMonth.getMonth() - 1);
  renderCalendar();
}
function nextMonth() {
  currentMonth.setMonth(currentMonth.getMonth() + 1);
  renderCalendar();
}

// Navbar
document.querySelector('[data-tool="streak"]').onclick = openStreak;
