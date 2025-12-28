// ==========================================
// AWAJI - COMPLETE & FIXED JAVASCRIPT
// ==========================================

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
  document.getElementById("themeIcon").className = isDark ? "fas fa-sun" : "fas fa-moon";
  setRecent("Theme", "fas fa-" + (isDark ? "sun" : "moon"), 8);
}

// === NAVIGATION ===
function goHome() { location.href = "index.html"; }

// === RECENTLY USED - NOW TRACKS NAVBAR CLICKS ===
function setRecent(name, iconClass, index) {
  const el = document.getElementById("recentText");
  if (el) {
    el.innerHTML = `<i class="${iconClass}" style="color:#a0f7ff; font-size:1.5rem; margin-right:8px;"></i><br><strong>${name}</strong><br><span style="font-size:0.85rem; opacity:0.8;">Last used feature</span>`;
  }
  localStorage.setItem("awajiRecent", JSON.stringify({name, iconClass, index}));
}

// Load recent on page load
window.addEventListener('DOMContentLoaded', () => {
  const recent = JSON.parse(localStorage.getItem("awajiRecent") || "null");
  if (recent) {
    setRecent(recent.name, recent.iconClass, recent.index);
  }
});

// === CAROUSEL (9 SLIDES) ===
let currentSlide = 0;
const track = document.getElementById("carouselTrack");
const dots = document.querySelectorAll(".dot");
const totalSlides = 9;
let autoSlide;

function goToSlide(n) {
  currentSlide = (n + totalSlides) % totalSlides;
  track.style.transform = `translateX(-${currentSlide * 100}%)`;
  dots.forEach((dot, i) => dot.classList.toggle("active", i === currentSlide));
}

function startAutoSlide() { stopAutoSlide(); autoSlide = setInterval(() => goToSlide(currentSlide + 1), 7000); }
function stopAutoSlide() { if (autoSlide) clearInterval(autoSlide); }

const carousel = document.querySelector(".carousel");
carousel.addEventListener("mouseenter", stopAutoSlide);
carousel.addEventListener("mouseleave", startAutoSlide);
carousel.addEventListener("touchstart", stopAutoSlide);
carousel.addEventListener("touchend", () => setTimeout(startAutoSlide, 3000));

let touchStartX = 0;
track.parentElement.addEventListener("touchstart", e => { touchStartX = e.touches[0].clientX; stopAutoSlide(); });
track.parentElement.addEventListener("touchend", e => {
  const touchEndX = e.changedTouches[0].clientX;
  if (touchStartX - touchEndX > 50) goToSlide(currentSlide + 1);
  if (touchEndX - touchStartX > 50) goToSlide(currentSlide - 1);
  setTimeout(startAutoSlide, 3000);
});

// INITIALIZE
goToSlide(0); startAutoSlide();

// ==========================================
// CLASS ATTENDANCE SYSTEM - COMPLETE NEW FEATURE
// ==========================================

let classes = JSON.parse(localStorage.getItem("awajiClasses") || "[]");
let attendance = JSON.parse(localStorage.getItem("awajiAttendance") || "{}");
let editingClassId = null;
let currentClassView = 'weekly';

function openClass() {
  document.getElementById("classOverlay").classList.add("show");
  renderClasses();
  updateClassStats();
  setRecent("Class Attendance", "fas fa-chalkboard-teacher", 1);
}

function closeClass() {
  document.getElementById("classOverlay").classList.remove("show");
}

function openAddClass() {
  document.getElementById("addClassModal").classList.add("show");
  document.getElementById("classModalTitle").textContent = editingClassId ? "Edit Class" : "Add Class";
  
  if (editingClassId) {
    const cls = classes.find(c => c.id === editingClassId);
    if (cls) {
      document.getElementById("className").value = cls.name;
      document.getElementById("classCode").value = cls.code;
      document.getElementById("classTime").value = cls.time;
      document.getElementById("classTotal").value = cls.totalPerWeek;
      document.getElementById("classColor").value = cls.color;
      
      // Set days
      document.querySelectorAll('.days-picker input').forEach(cb => {
        cb.checked = cls.days.includes(cb.value);
      });
      
      // Set color
      document.querySelectorAll('.colors span').forEach(span => {
        span.classList.toggle('selected', span.dataset.color === cls.color);
      });
    }
  } else {
    document.getElementById("className").value = "";
    document.getElementById("classCode").value = "";
    document.getElementById("classTime").value = "";
    document.getElementById("classTotal").value = "2";
    document.getElementById("classColor").value = "#E74C3C";
    document.querySelectorAll('.days-picker input').forEach(cb => cb.checked = false);
    document.querySelectorAll('.colors span').forEach((span, i) => {
      span.classList.toggle('selected', i === 0);
    });
  }
}

function closeAddClass() {
  document.getElementById("addClassModal").classList.remove("show");
  editingClassId = null;
}

function pickClassColor(el) {
  document.querySelectorAll('.colors span').forEach(s => s.classList.remove('selected'));
  el.classList.add('selected');
  document.getElementById("classColor").value = el.dataset.color;
}

function saveClass() {
  const name = document.getElementById("className").value.trim();
  const code = document.getElementById("classCode").value.trim();
  const time = document.getElementById("classTime").value;
  const totalPerWeek = parseInt(document.getElementById("classTotal").value) || 2;
  const color = document.getElementById("classColor").value;
  
  const days = [];
  document.querySelectorAll('.days-picker input:checked').forEach(cb => {
    days.push(cb.value);
  });
  
  if (!name || !code || days.length === 0) {
    alert("Please fill in all fields and select at least one day!");
    return;
  }
  
  if (editingClassId) {
    const index = classes.findIndex(c => c.id === editingClassId);
    classes[index] = { ...classes[index], name, code, time, days, totalPerWeek, color };
  } else {
    classes.push({
      id: Date.now().toString(),
      name,
      code,
      time,
      days,
      totalPerWeek,
      color,
      createdAt: new Date().toISOString()
    });
  }
  
  localStorage.setItem("awajiClasses", JSON.stringify(classes));
  closeAddClass();
  renderClasses();
  updateClassStats();
}

function deleteClass(id) {
  if (confirm("Delete this class? All attendance records will be lost.")) {
    classes = classes.filter(c => c.id !== id);
    // Remove attendance records
    Object.keys(attendance).forEach(key => {
      if (key.startsWith(id + '_')) delete attendance[key];
    });
    localStorage.setItem("awajiClasses", JSON.stringify(classes));
    localStorage.setItem("awajiAttendance", JSON.stringify(attendance));
    renderClasses();
    updateClassStats();
  }
}

function editClass(id) {
  editingClassId = id;
  openAddClass();
}

function markAttendance(classId, date, status) {
  const key = `${classId}_${date}`;
  attendance[key] = status;
  localStorage.setItem("awajiAttendance", JSON.stringify(attendance));
  renderClasses();
  updateClassStats();
  
  // Celebration effect
  if (status === 'present') {
    startEmojiRain("✓", "#27AE60");
    setTimeout(stopEmojiRain, 2000);
  }
}

function switchClassView(view) {
  currentClassView = view;
  document.querySelectorAll('.dl-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.tab === view);
  });
  renderClasses();
}

function renderClasses() {
  const container = document.getElementById("classList");
  
  if (classes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No classes tracked yet!<br>Add your first class 📖</p>
        <button class="dl-add-btn" onclick="openAddClass()">+ Add Class</button>
      </div>
    `;
    return;
  }
  
  container.innerHTML = "";
  
  classes.forEach(cls => {
    const today = new Date().toISOString().slice(0, 10);
    const attendanceKey = `${cls.id}_${today}`;
    const todayStatus = attendance[attendanceKey];
    
    // Calculate stats
    const stats = getClassStats(cls.id, currentClassView);
    
    const item = document.createElement("div");
    item.className = "class-item";
    item.style.borderLeftColor = cls.color;
    
    item.innerHTML = `
      <div class="class-item-header">
        <div>
          <div class="class-name">${cls.name}</div>
          <div class="class-code">${cls.code}</div>
        </div>
        <div style="text-align:right;">
          <button onclick="editClass('${cls.id}')" style="background:none; border:none; color:#a0f7ff; cursor:pointer; margin-right:8px;">✏️</button>
          <button onclick="deleteClass('${cls.id}')" style="background:none; border:none; color:#ff6b6b; cursor:pointer;">🗑️</button>
        </div>
      </div>
      
      <div class="class-time">${cls.time || 'No time set'} • ${cls.days.join(', ')}</div>
      
      <div class="class-stats">
        <div class="stat-item">
          <div class="stat-value">${stats.attended}</div>
          <div class="stat-label">Attended</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${stats.total}</div>
          <div class="stat-label">Total</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${stats.percentage}%</div>
          <div class="stat-label">Rate</div>
        </div>
      </div>
      
      <div class="class-actions">
        <button class="btn-present" onclick="markAttendance('${cls.id}', '${today}', 'present')" ${todayStatus === 'present' ? 'disabled' : ''}>
          ${todayStatus === 'present' ? '✓ Marked Present' : '✓ Mark Present'}
        </button>
        <button class="btn-absent" onclick="markAttendance('${cls.id}', '${today}', 'absent')" ${todayStatus === 'absent' ? 'disabled' : ''}>
          ${todayStatus === 'absent' ? '✗ Marked Absent' : '✗ Mark Absent'}
        </button>
      </div>
    `;
    
    container.appendChild(item);
  });
}

function getClassStats(classId, view) {
  const now = new Date();
  let startDate, endDate;
  
  if (view === 'weekly') {
    // Current week (Mon-Sun)
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    startDate = new Date(now.setDate(diff));
    endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
  } else if (view === 'monthly') {
    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else { // semester (last 4 months)
    startDate = new Date(now);
    startDate.setMonth(now.getMonth() - 4);
    endDate = new Date();
  }
  
  let attended = 0;
  let total = 0;
  
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().slice(0, 10);
    const key = `${classId}_${dateStr}`;
    
    if (attendance[key]) {
      total++;
      if (attendance[key] === 'present') attended++;
    }
  }
  
  const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;
  
  return { attended, total, percentage };
}

function updateClassStats() {
  const today = new Date().toISOString().slice(0, 10);
  const weekStart = new Date();
  const day = weekStart.getDay();
  const diff = weekStart.getDate() - day + (day === 0 ? -6 : 1);
  weekStart.setDate(diff);
  
  let weekAttended = 0;
  let weekTotal = 0;
  
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    
    Object.keys(attendance).forEach(key => {
      if (key.endsWith(dateStr)) {
        weekTotal++;
        if (attendance[key] === 'present') weekAttended++;
      }
    });
  }
  
  document.getElementById("classAttendedCount").textContent = weekAttended;
  document.getElementById("classTotalCount").textContent = weekTotal;
}

// ==========================================
// MOOD SYSTEM
// ==========================================

let moodTimer = null, rainInterval = null;

function openMoodPopup() {
  document.getElementById("moodOverlay").classList.add("show");
  stopAutoSlide();
  setRecent("Mood Tracker", "fas fa-smile", 6);
}

function closeMoodPopup() {
  document.getElementById("moodOverlay").classList.remove("show");
}

function selectMood(el) {
  const color = el.getAttribute("data-color");
  const emoji = el.getAttribute("data-emoji");
  document.body.style.background = color;
  document.body.style.transition = "background 0.8s ease";
  startEmojiRain(emoji, color);
  clearTimeout(moodTimer);
  moodTimer = setTimeout(() => {
    document.body.style.background = "#000";
    stopEmojiRain();
  }, 15000);
  closeMoodPopup();
  
  // Save mood
  const moods = JSON.parse(localStorage.getItem("awajiMoods") || "[]");
  moods.push({ emoji, color, date: new Date().toISOString() });
  localStorage.setItem("awajiMoods", JSON.stringify(moods.slice(-30)));
}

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
    setTimeout(() => e.remove(), 12000);
  }, 200);
}

function stopEmojiRain() {
  if (rainInterval) clearInterval(rainInterval);
  rainInterval = null;
  const container = document.getElementById("emojiRain");
  if (container) container.innerHTML = "";
}

// ==========================================
// DEADLINE SYSTEM - FIXED & COMPLETE
// ==========================================

let deadlines = JSON.parse(localStorage.getItem("awajiDeadlines") || "[]");
let editingDeadlineId = null;
let currentDeadlineTab = 'upcoming';

function openDeadline() {
  document.getElementById("deadlineOverlay").classList.add("show");
  renderDeadlines();
  setRecent("Deadline Alerts", "fas fa-bell", 2);
}

function closeDeadline() {
  document.getElementById("deadlineOverlay").classList.remove("show");
}

function openAddDeadline() {
  document.getElementById("addDeadlineModal").classList.add("show");
  document.getElementById("modalTitle").textContent = editingDeadlineId ? "Edit Deadline" : "Add Deadline";
  
  if (editingDeadlineId) {
    const dl = deadlines.find(d => d.id === editingDeadlineId);
    if (dl) {
      document.getElementById("dlTitle").value = dl.title;
      document.getElementById("dlCourse").value = dl.course;
      document.getElementById("dlDue").value = dl.due.slice(0, 16);
      document.getElementById("dlColor").value = dl.color;
      
      document.querySelectorAll('.colors span').forEach(span => {
        span.classList.toggle('selected', span.dataset.color === dl.color);
      });
    }
  } else {
    document.getElementById("dlTitle").value = "";
    document.getElementById("dlCourse").value = "";
    document.getElementById("dlDue").value = "";
    document.getElementById("dlColor").value = "#E74C3C";
    
    document.querySelectorAll('.colors span').forEach((span, i) => {
      span.classList.toggle('selected', i === 0);
    });
  }
}

function closeAddDeadline() {
  document.getElementById("addDeadlineModal").classList.remove("show");
  editingDeadlineId = null;
}

function pickColor(el) {
  document.querySelectorAll('.colors span').forEach(s => s.classList.remove('selected'));
  el.classList.add('selected');
  document.getElementById("dlColor").value = el.dataset.color;
}

function saveDeadline() {
  const title = document.getElementById("dlTitle").value.trim();
  const course = document.getElementById("dlCourse").value.trim();
  const due = document.getElementById("dlDue").value;
  const color = document.getElementById("dlColor").value;
  
  if (!title || !due) {
    alert("Please fill in title and due date!");
    return;
  }
  
  if (editingDeadlineId) {
    const index = deadlines.findIndex(d => d.id === editingDeadlineId);
    deadlines[index] = { ...deadlines[index], title, course, due, color };
  } else {
    deadlines.push({
      id: Date.now().toString(),
      title,
      course,
      due,
      color,
      done: false,
      createdAt: new Date().toISOString()
    });
  }
  
  localStorage.setItem("awajiDeadlines", JSON.stringify(deadlines));
  closeAddDeadline();
  renderDeadlines();
}

function deleteDeadline(id) {
  if (confirm("Delete this deadline?")) {
    deadlines = deadlines.filter(d => d.id !== id);
    localStorage.setItem("awajiDeadlines", JSON.stringify(deadlines));
    renderDeadlines();
  }
}

function editDeadline(id) {
  editingDeadlineId = id;
  openAddDeadline();
}

function toggleDeadline(id) {
  const dl = deadlines.find(d => d.id === id);
  if (dl) {
    dl.done = !dl.done;
    localStorage.setItem("awajiDeadlines", JSON.stringify(deadlines));
    renderDeadlines();
    
    if (dl.done) {
      startEmojiRain("🎉", "#FFD700");
      setTimeout(stopEmojiRain, 3000);
    }
  }
}

function switchDeadlineTab(tab) {
  currentDeadlineTab = tab;
  document.querySelectorAll('.dl-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === tab);
  });
  renderDeadlines();
}

function renderDeadlines() {
  const container = document.getElementById("deadlineList");
  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  
  let filtered = deadlines.filter(d => {
    const due = new Date(d.due);
    
    if (currentDeadlineTab === 'done') return d.done;
    if (d.done) return false;
    
    if (currentDeadlineTab === 'upcoming') return due <= weekFromNow;
    if (currentDeadlineTab === 'week') return due <= weekFromNow;
    if (currentDeadlineTab === 'later') return due > weekFromNow;
    
    return true;
  });
  
  // Sort by due date
  filtered.sort((a, b) => new Date(a.due) - new Date(b.due));
  
  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No deadlines in this category 😌</p>
        <button class="dl-add-btn" onclick="openAddDeadline()">+ Add Deadline</button>
      </div>
    `;
    return;
  }
  
  container.innerHTML = "";
  
  filtered.forEach(dl => {
    const due = new Date(dl.due);
    const diffMs = due - now;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
    
    let countdown = "";
    if (diffMs < 0) {
      countdown = "Overdue!";
    } else if (diffHours < 24) {
      countdown = `${diffHours} hours left`;
    } else {
      countdown = `${diffDays} days left`;
    }
    
    const item = document.createElement("div");
    item.className = "dl-item";
    item.style.borderLeftColor = dl.color;
    
    item.innerHTML = `
      <div class="dl-content">
        <div class="dl-title">${dl.title}</div>
        <div class="dl-course">${dl.course || 'No course'}</div>
        <div class="dl-countdown">${countdown}</div>
        <div style="font-size:0.85rem; color:rgba(255,255,255,0.6); margin-top:4px;">
          Due: ${new Date(dl.due).toLocaleString('en-US', { 
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
          })}
        </div>
      </div>
      <div class="dl-actions">
        ${!dl.done ? `<button class="done-btn" onclick="toggleDeadline('${dl.id}')">✓ Mark Done</button>` : ''}
        <button onclick="editDeadline('${dl.id}')">Edit</button>
        <button onclick="deleteDeadline('${dl.id}')">Delete</button>
      </div>
    `;
    
    container.appendChild(item);
  });
  
  // Update count
  const doneThisMonth = deadlines.filter(d => {
    if (!d.done) return false;
    const doneDate = new Date(d.createdAt);
    return doneDate.getMonth() === now.getMonth() && doneDate.getFullYear() === now.getFullYear();
  }).length;
  
  document.getElementById("doneCount").textContent = doneThisMonth;
}

// ==========================================
// STAR POINTS / STREAK SYSTEM - FIXED
// ==========================================

let streakDates = JSON.parse(localStorage.getItem("awajiStreakDates") || "[]");
let totalStars = parseInt(localStorage.getItem("awajiTotalStars") || "0");

function openStreak() {
  document.getElementById("streakOverlay").classList.add("show");
  updateRewardScreen();
  setRecent("Study Streak", "fas fa-fire", 7);
}

function closeStreak() {
  document.getElementById("streakOverlay").classList.remove("show");
}

function getCurrentStreak() {
  if (streakDates.length === 0) return 0;
  let count = 0;
  let date = new Date();
  
  while (true) {
    const d = date.toISOString().slice(0, 10);
    if (streakDates.includes(d)) {
      count++;
      date.setDate(date.getDate() - 1);
    } else break;
  }
  return count;
}

function updateRewardScreen() {
  const streak = getCurrentStreak();
  const today = new Date().toISOString().slice(0, 10);
  const hasClaimedToday = streakDates.includes(today);
  
  // Update streak number
  document.getElementById("streakNumber").textContent = String(streak).padStart(2, "0");
  document.getElementById("totalStars").textContent = totalStars;
  
  // Light up ladder flames
  const currentCycle = streak % 5;
  document.querySelectorAll(".ladder-item").forEach((item, i) => {
    item.classList.toggle("active", i < currentCycle || (currentCycle === 0 && streak > 0));
  });
  
  // Show claim button only if not claimed today
  const btn = document.getElementById("claimBtn");
  if (btn) {
    if (!hasClaimedToday) {
      btn.classList.add("active");
      btn.disabled = false;
    } else {
      btn.classList.remove("active");
      btn.disabled = true;
    }
  }
}

function claimReward() {
  const btn = document.getElementById("claimBtn");
  if (!btn || !btn.classList.contains("active")) return;
  
  const today = new Date().toISOString().slice(0, 10);
  if (streakDates.includes(today)) return;
  
  const nextDay = getCurrentStreak() + 1;
  const dayInCycle = ((nextDay - 1) % 5) + 1;
  const starsEarned = dayInCycle === 5 ? 5 : 2;
  
  // Grant reward
  streakDates.push(today);
  totalStars += starsEarned;
  
  localStorage.setItem("awajiStreakDates", JSON.stringify(streakDates));
  localStorage.setItem("awajiTotalStars", totalStars);
  
  // Celebration
  startEmojiRain("⭐", "#FFD700");
  setTimeout(() => {
    startEmojiRain("🔥", "#FF4500");
  }, 1000);
  setTimeout(stopEmojiRain, 5000);
  
  // Update UI
  btn.classList.remove("active");
  btn.disabled = true;
  btn.textContent = "Claimed Today! ⭐";
  setTimeout(() => {
    btn.textContent = "CLAIM STAR POINTS";
  }, 3000);
  
  document.getElementById("totalStars").textContent = totalStars;
  updateRewardScreen();
}

// ==========================================
// YOUR WHY FEATURE
// ==========================================

let whyReasons = JSON.parse(localStorage.getItem("awajiWhys")) || [
  "Because my family believes in me even when I don't",
  "Because I am the dream my ancestors prayed for"
];

function openWhy() {
  document.getElementById("whyOverlay").classList.add("show");
  renderWhyList();
  stopAutoSlide();
  setRecent("Your Why", "fas fa-heart", 5);
}

function closeWhy() {
  document.getElementById("whyOverlay").classList.remove("show");
  startAutoSlide();
}

function renderWhyList() {
  const container = document.getElementById("whyList");
  container.innerHTML = "";
  
  whyReasons.forEach((reason, i) => {
    const item = document.createElement("div");
    item.style.cssText = "background:rgba(255,255,255,0.08); border:1px solid rgba(160,247,255,0.3); border-radius:20px; padding:16px; position:relative;";
    item.innerHTML = `
      <p style="margin:0; color:#fff; line-height:1.6; padding-right:30px;">"${reason}"</p>
      <button onclick="removeWhy(${i})" style="position:absolute; top:12px; right:12px; background:none; border:none; color:#ff6b6b; cursor:pointer; font-size:1.5rem;">×</button>
    `;
    container.appendChild(item);
  });
}

function addNewWhy() {
  const input = prompt("Add another reason you refuse to quit:");
  if (input && input.trim()) {
    whyReasons.push(input.trim());
    localStorage.setItem("awajiWhys", JSON.stringify(whyReasons));
    updateWhyCard();
    renderWhyList();
    celebrateWhy();
  }
}

function removeWhy(i) {
  whyReasons.splice(i, 1);
  localStorage.setItem("awajiWhys", JSON.stringify(whyReasons));
  updateWhyCard();
  renderWhyList();
}

function updateWhyCard() {
  const preview = document.getElementById("whyPreview");
  const displayReasons = whyReasons.slice(0, 2);
  
  if (displayReasons.length === 0) {
    preview.innerHTML = `<p style="color:rgba(255,255,255,0.6);">Tap to set your WHY →</p>`;
  } else {
    preview.innerHTML = displayReasons.map(r => 
      `<p style="margin:6px 0; color:#fff; font-size:0.9rem; line-height:1.5;">"${r}"</p>`
    ).join("") + 
    (whyReasons.length > 2 ? 
      `<p style="color:#a0f7ff; font-weight:600; margin-top:12px;">+ ${whyReasons.length - 2} more →</p>` : 
      `<p style="color:#a0f7ff; font-weight:600; margin-top:12px;">Tap to add more →</p>`
    );
  }
}

function celebrateWhy() {
  startEmojiRain("✨", "#a0f7ff");
  setTimeout(() => startEmojiRain("❤️", "#ff9a9e"), 500);
  setTimeout(stopEmojiRain, 5000);
}

updateWhyCard();

// ==========================================
// POMODORO FOCUS TIMER
// ==========================================

let pomoTimes = JSON.parse(localStorage.getItem("awajiPomoTimes")) || { pomodoro: 1500, short: 300, long: 900 };
let pomoTime = pomoTimes.pomodoro;
let pomoInterval;
let isRunning = false;
let currentMode = 'pomodoro';

function openPomodoro() {
  document.getElementById("pomodoroOverlay").classList.add("show");
  updatePomoTimer();
  setRecent("Pomodoro Focus", "fas fa-clock", 3);
  stopAutoSlide();
}

function closePomodoro() {
  document.getElementById("pomodoroOverlay").classList.remove("show");
  stopPomo();
  startAutoSlide();
}

function updatePomoTimer() {
  const mins = Math.floor(pomoTime / 60);
  const secs = pomoTime % 60;
  document.getElementById("pomoTimer").textContent = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  
  // Update progress ring
  const totalTime = pomoTimes[currentMode];
  const progress = ((totalTime - pomoTime) / totalTime) * 100;
  const circumference = 339.292;
  const offset = circumference - (progress / 100) * circumference;
  document.getElementById("pomoProgress").style.strokeDashoffset = offset;
}

function startPomo() {
  if (isRunning) return;
  isRunning = true;
  document.getElementById("pomoStart").textContent = 'Pause';
  
  if (Notification.permission !== 'granted') {
    Notification.requestPermission();
  }
  
  pomoInterval = setInterval(() => {
    if (pomoTime > 0) {
      pomoTime--;
      updatePomoTimer();
    } else {
      stopPomo();
      
      if (currentMode === 'pomodoro') {
        totalStars += 2;
        localStorage.setItem("awajiTotalStars", totalStars);
        startEmojiRain("✨", "#a0f7ff");
        setTimeout(stopEmojiRain, 3000);
        showWhyMotivation();
        switchMode('short');
        
        if (Notification.permission === 'granted') {
          new Notification('Awaji: Pomodoro Complete! 🎉', { 
            body: 'Time for a break. You crushed it!' 
          });
        }
      } else {
        switchMode('pomodoro');
        if (Notification.permission === 'granted') {
          new Notification('Awaji: Break Over! 💪', { 
            body: 'Back to focus mode.' 
          });
        }
      }
    }
  }, 1000);
}

function pausePomo() {
  isRunning = false;
  clearInterval(pomoInterval);
  document.getElementById("pomoStart").textContent = 'Start';
}

function resetPomo() {
  stopPomo();
  switchMode(currentMode);
}

function stopPomo() {
  isRunning = false;
  clearInterval(pomoInterval);
  document.getElementById("pomoStart").textContent = 'Start';
}

function switchMode(mode) {
  currentMode = mode;
  document.querySelectorAll('.pomo-mode').forEach(btn => btn.classList.remove('active'));
  document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
  pomoTime = pomoTimes[mode];
  updatePomoTimer();
  
  const whyEl = document.getElementById("pomoWhy");
  if (mode !== 'pomodoro') {
    showWhyMotivation();
  } else {
    if (whyEl) whyEl.style.display = "none";
  }
}

let lastWhyIndex = -1;

function showWhyMotivation() {
  let why = "This break is for the version of you who never gave up ♡";
  
  if (whyReasons && whyReasons.length > 0) {
    let index;
    do {
      index = Math.floor(Math.random() * whyReasons.length);
    } while (whyReasons.length > 1 && index === lastWhyIndex);
    
    lastWhyIndex = index;
    why = whyReasons[index];
  }
  
  const el = document.getElementById("pomoWhy");
  if (el) {
    el.textContent = `Your WHY: "${why}"`;
    el.style.display = "block";
  }
}

function openPomoSettings() {
  document.getElementById("pomoSettingsModal").style.display = 'flex';
  document.getElementById("customPomo").value = pomoTimes.pomodoro / 60;
  document.getElementById("customShort").value = pomoTimes.short / 60;
  document.getElementById("customLong").value = pomoTimes.long / 60;
}

function closePomoSettings() {
  document.getElementById("pomoSettingsModal").style.display = 'none';
}

function savePomoSettings() {
  pomoTimes.pomodoro = document.getElementById("customPomo").value * 60;
  pomoTimes.short = document.getElementById("customShort").value * 60;
  pomoTimes.long = document.getElementById("customLong").value * 60;
  localStorage.setItem("awajiPomoTimes", JSON.stringify(pomoTimes));
  switchMode(currentMode);
  closePomoSettings();
}

// Controls
document.getElementById("pomoStart").onclick = () => isRunning ? pausePomo() : startPomo();
document.getElementById("pomoReset").onclick = resetPomo;
document.getElementById("pomoSettings").onclick = openPomoSettings;

// Mode Switches
document.querySelectorAll('.pomo-mode').forEach(btn => {
  btn.onclick = () => switchMode(btn.dataset.mode);
});

// ==========================================
// AI CHATBOT - MASSIVELY UPGRADED
// ==========================================

let chatHistory = JSON.parse(localStorage.getItem("awajiChatHistory") || "[]");

function openReviewChat() {
  const overlay = document.getElementById("reviewOverlay");
  if (!overlay) return;
  
  overlay.classList.add("show");
  loadChatHistory();
  stopAutoSlide();
  setRecent("AI Review", "fas fa-robot", 4);
  
  // Welcome message (only once)
  if (!localStorage.getItem("awajiWelcomeShown") && chatHistory.length === 0) {
    setTimeout(() => {
      addMessage("awaji", "Hi! I'm Awaji, your study companion. I can help you with:\n\n• Explaining concepts step-by-step\n• Creating quiz questions\n• Study tips & motivation\n• Emotional support during tough times\n\nWhat's on your mind today?");
      localStorage.setItem("awajiWelcomeShown", "true");
    }, 600);
  }
}

function closeReviewChat() {
  document.getElementById("reviewOverlay")?.classList.remove("show");
  saveChatHistory();
  startAutoSlide();
}

// Send Message
document.getElementById("chatSend")?.addEventListener("click", sendMessage);
document.getElementById("chatInput")?.addEventListener("keypress", e => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

function sendMessage() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;
  
  addMessage("user", text);
  chatHistory.push({ role: "user", content: text });
  input.value = "";
  
  setTimeout(() => respondToUser(text), 800);
}

function addMessage(sender, text) {
  const container = document.getElementById("chatMessages");
  const div = document.createElement("div");
  div.className = `message ${sender}`;
  div.innerHTML = text.replace(/\n/g, '<br>');
  container.appendChild(div);
  div.scrollIntoView({ behavior: "smooth", block: "end" });
}

function respondToUser(input) {
  const lower = input.toLowerCase();
  let reply = "";
  
  // Quiz Generation
  if (lower.includes("quiz") || lower.includes("test me") || lower.includes("question")) {
    reply = `Great! Let's test your knowledge. I'll ask you questions one at a time.\n\n**Question 1:** What topic would you like to be quizzed on? (e.g., "JavaScript arrays", "Photosynthesis", "World War 2")`;
  }
  
  // Study Tips
  else if (lower.includes("study") && (lower.includes("tip") || lower.includes("advice") || lower.includes("how"))) {
    const tips = [
      "**Active Recall:** Don't just re-read. Close the book and try to explain the concept out loud. This forces your brain to retrieve information.",
      "**Spaced Repetition:** Review material at increasing intervals (1 day, 3 days, 1 week). This fights the forgetting curve.",
      "**Feynman Technique:** Explain the concept as if teaching a 5-year-old. If you can't simplify it, you don't fully understand it yet.",
      "**Pomodoro Method:** 25-minute focused sessions + 5-minute breaks. Your brain needs rest to consolidate memories!",
      "**Study Environment:** Remove distractions. Put your phone in another room. Use website blockers if needed."
    ];
    reply = tips[Math.floor(Math.random() * tips.length)] + "\n\nWant another tip? Just ask!";
  }
  
  // Motivation & Emotional Support
  else if (lower.includes("tired") || lower.includes("give up") || lower.includes("can't do") || lower.includes("stressed")) {
    reply = `I hear you. Burnout is real, and you're allowed to feel this way.\n\n**Remember:** You don't have to be perfect. You just need to keep moving forward, even if it's one small step.\n\n💙 Take a 10-minute break. Stretch. Breathe. Then come back stronger.\n\nYou've made it this far—that already proves you're capable. Want to talk about what's overwhelming you?`;
  }
  
  else if (lower.includes("motivate") || lower.includes("inspiration") || lower.includes("why")) {
    const whyReason = whyReasons[Math.floor(Math.random() * whyReasons.length)];
    reply = `**Your WHY:** "${whyReason}"\n\nThis is not just a goal—it's your legacy. Every hour you study, every assignment you complete, every time you push through exhaustion—you're building the life you dream of.\n\n🔥 Keep going. You're closer than you think.`;
  }
  
  // Concept Explanation
  else if (lower.includes("explain") || lower.includes("what is") || lower.includes("how does")) {
    reply = `I'd love to explain! For the best explanation, please tell me:\n\n1. **Topic:** What concept do you want explained?\n2. **Level:** Are you a beginner, intermediate, or advanced?\n3. **Format:** Do you want a simple definition, step-by-step breakdown, or real-world example?\n\nExample: "Explain recursion in programming for a beginner with a real-world example."`;
  }
  
  // Pomodoro Integration
  else if (lower.includes("focus") || lower.includes("pomodoro") || lower.includes("concentrate")) {
    reply = `Let's get you into focus mode! 🎯\n\nI recommend starting a Pomodoro session:\n• 25 minutes of intense focus\n• 5-minute break to recharge\n\nWant me to open the Pomodoro timer for you?`;
    
    setTimeout(() => {
      if (confirm("Start a Pomodoro session now?")) {
        closeReviewChat();
        setTimeout(openPomodoro, 500);
      }
    }, 1500);
  }
  
  // Deadline Management
  else if (lower.includes("deadline") || lower.includes("assignment") || lower.includes("due")) {
    reply = `Let's organize your workload! 📝\n\nDo you want to:\n1. **Add a new deadline** (I'll help you break it into tasks)\n2. **See upcoming deadlines**\n3. **Plan a study schedule**\n\nJust tell me what you need!`;
  }
  
  // Default Fallback
  else {
    reply = `I'm here to help! Here's what I can do:\n\n✅ **Explain concepts** (just say "explain [topic]")\n✅ **Quiz you** (say "quiz me on [subject]")\n✅ **Study tips** (ask "how should I study?")\n✅ **Motivation** (when you're feeling down)\n✅ **Organize deadlines** (say "manage my deadlines")\n\nWhat do you need help with?`;
  }
  
  addMessage("awaji", reply);
  chatHistory.push({ role: "awaji", content: reply });
}

function saveChatHistory() {
  localStorage.setItem("awajiChatHistory", JSON.stringify(chatHistory.slice(-50)));
}

function loadChatHistory() {
  const container = document.getElementById("chatMessages");
  container.innerHTML = "";
  chatHistory.slice(-25).forEach(msg => addMessage(msg.role, msg.content));
  container.scrollTop = container.scrollHeight;
}

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  console.log("🌱 Awaji loaded successfully!");
  
  // Update navbar fire based on streak
  const streak = getCurrentStreak();
  const fireIcon = document.getElementById("navbarFire");
  if (fireIcon && streak > 0) {
    fireIcon.style.color = "#FF4500";
    fireIcon.style.filter = "drop-shadow(0 0 8px #FF4500)";
  }
});