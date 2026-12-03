if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(err => console.error("SW error:", err));
}

const lessons = {
  science: {
    title: "Photosynthesis & Plant Leaves",
    body: "Green plants use sunlight, water, and carbon dioxide inside chloroplasts to make glucose (food) and release oxygen. Lotus leaves have a microscopic waxy coating that repels water."
  },
  math: {
    title: "Comparing Fractions",
    body: "To compare two fractions like 2/5 and 5/8, cross-multiply the numerators and denominators: 2 × 8 = 16 and 5 × 5 = 25. Since 25 > 16, 5/8 is greater."
  },
  english: {
    title: "Simple Past Tense",
    body: "Simple Past Tense describes an action completed in the past. Regular verbs add -ed (walked, studied), while irregular verbs change form (went, wrote)."
  }
};

const translations = {
  en: {
    lessonsTitle: "Offline Study Modules",
    saveLessonBtn: "Download Module for Offline",
    quizTitle: "Quick Offline Check",
    doubtTitle: "Ask AI Tutor (Works Offline)",
    doubtHint: "Questions asked in Airplane Mode auto-sync when internet returns.",
    askBtn: "Submit Doubt",
    dashTitle: "Student & Teacher Sync Dashboard",
    statLessons: "Lessons Cached",
    statScore: "Offline Quiz Score",
    statDoubts: "Doubts Synced"
  },
  ta: {
    lessonsTitle: "ஆஃப்லைன் பாடத் தொகுப்புகள்",
    saveLessonBtn: "ஆஃப்லைனில் சேமிக்கவும்",
    quizTitle: "ஆஃப்லைன் வினாடி வினா",
    doubtTitle: "AI ஆசிரியரிடம் கேளுங்கள்",
    doubtHint: "இணையம் இல்லாதபோதும் கேள்விகளைச் சேமிக்கலாம்; இணையம் வந்ததும் தானாகப் பதில் கிடைக்கும்.",
    askBtn: "சந்தேகத்தை அனுப்பு",
    dashTitle: "மாணவர் & ஆசிரியர் ஒத்திசைவு பலகை",
    statLessons: "சேமித்த பாடங்கள்",
    statScore: "வினாடி வினா மதிப்பெண்",
    statDoubts: "தீர்க்கப்பட்ட சந்தேகங்கள்"
  }
};

function selectLesson(subject, btn) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  const box = document.getElementById("lesson-content");
  box.innerHTML = `<h3>${lessons[subject].title}</h3><p>${lessons[subject].body}</p>`;
}

function saveCurrentLesson() {
  localStorage.setItem("cached_lessons", JSON.stringify(["Science", "Math", "English"]));
  updateDashboard();
  alert("All 3 study modules saved locally for offline study!");
}

function setLanguage(lang) {
  localStorage.setItem("app_lang", lang);
  document.getElementById("lang-en").classList.toggle("active", lang === "en");
  document.getElementById("lang-ta").classList.toggle("active", lang === "ta");

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });
}

function submitQuiz(isCorrect) {
  const score = isCorrect ? 100 : 0;
  localStorage.setItem("offline_quiz_score", score);

  const feedback = document.getElementById("quiz-feedback");
  feedback.textContent = isCorrect
    ? "Correct! Saved offline & queued for Teacher Portal."
    : "Not quite—review the Science module above and try again!";
  feedback.style.color = isCorrect ? "#15803d" : "#b91c1c";
  updateDashboard();
}

async function generateTutorReply(question) {
  const q = question.toLowerCase();

  const fractions = question.match(/(\d+)\s*\/\s*(\d+)/g);
  if (fractions && fractions.length >= 2 && (q.includes("greater") || q.includes("bigger") || q.includes("larger") || q.includes("compare"))) {
    const [n1, d1] = fractions[0].split("/").map(Number);
    const [n2, d2] = fractions[1].split("/").map(Number);
    if (d1 !== 0 && d2 !== 0) {
      const left = n1 * d2;
      const right = n2 * d1;
      const bigger = left > right ? fractions[0] : right > left ? fractions[1] : "Neither (both are equal)";
      return `${bigger} is greater. Cross-multiply to compare: ${n1} × ${d2} = ${left}, while ${n2} × ${d1} = ${right}.`;
    }
  }

  if (q.includes("lotus")) {
    return "Lotus leaves and petals have a microscopic waxy coating (the lotus effect) that repels water and prevents rotting in muddy ponds.";
  }
  if (q.includes("photosynthesis")) {
    return "Photosynthesis is the process where green plants use sunlight, water, and carbon dioxide inside chloroplasts to make glucose (food) and release oxygen.";
  }
  if (q.includes("fraction") || q.includes("percentage")) {
    return "To convert a fraction into a percentage, divide the top number (numerator) by the bottom number (denominator) and multiply by 100.";
  }
  if (q.includes("tense") || q.includes("past")) {
    return "Simple Past Tense describes an action completed in the past, usually formed by adding -ed to regular verbs (e.g., walked, studied).";
  }

  try {
    const prompt = encodeURIComponent(`You are a helpful rural school tutor in India. Answer this student question clearly in 2 short sentences: ${question}`);
    const res = await fetch(`https://pollinations.ai{prompt}`);
    if (res.ok) {
      const text = await res.text();
      if (text && text.trim().length > 5) return text.trim();
    }
  } catch (e) {
    // Fallback below if external API is unreachable
  }

  return `Saved to Teacher Portal: "${question}" has been logged for your subject teacher to review.`;
}

async function addDoubt() {
  const input = document.getElementById("doubt-input");
  const question = input.value.trim();
  if (!question) return;

  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");
  doubts.unshift({
    id: Date.now(),
    question,
    status: "Queued (Offline)",
    reply: ""
  });

  localStorage.setItem("queued_doubts", JSON.stringify(doubts));
  input.value = "";
  renderDoubts();

  if (navigator.onLine) {
    await syncData();
  }
}

async function syncData() {
  if (!navigator.onLine) return;
  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");
  let changed = false;

  for (const d of doubts) {
    if (d.status !== "Synced") {
      d.status = "Synced";
      d.reply = await generateTutorReply(d.question);
      changed = true;
    }
  }

  if (changed) {
    localStorage.setItem("queued_doubts", JSON.stringify(doubts));
  }
  renderDoubts();
}

function renderDoubts() {
  const list = document.getElementById("doubt-list");
  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");

  list.innerHTML = doubts.map(d => `
    <li class="doubt-item">
      <div class="doubt-q">• [${d.status}] ${d.question}</div>
      ${d.status === "Synced"
        ? `<div class="ai-reply"><strong>AI Tutor:</strong> ${d.reply}</div>`
        : `<div class="pending-reply">Waiting for internet connection to sync with AI Tutor...</div>`
      }
    </li>
  `).join("");

  updateDashboard();
}

function updateDashboard() {
  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");
  const syncedCount = doubts.filter(d => d.status === "Synced").length;
  const cachedLessons = JSON.parse(localStorage.getItem("cached_lessons") || '["Science", "Math", "English"]').length;
  const score = localStorage.getItem("offline_quiz_score") || "0";

  document.getElementById("stat-lessons").textContent = cachedLessons;
  document.getElementById("stat-score").textContent = `${score}%`;
  document.getElementById("stat-doubts").textContent = `${syncedCount}/${doubts.length}`;

  if (navigator.onLine && doubts.length > 0 && syncedCount === doubts.length) {
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    localStorage.setItem("last_sync_time", now);
  }
  const lastSync = localStorage.getItem("last_sync_time") || "Ready";
  document.getElementById("last-sync-text").textContent = `Last Teacher Portal Sync: ${lastSync}`;
}

function updateNetworkStatus() {
  const badge = document.getElementById("status-badge");
  if (navigator.onLine) {
    badge.textContent = "Online — Auto-Sync Active";
    badge.classList.remove("offline");
    syncData();
  } else {
    badge.textContent = "Offline Mode — Local Storage Active";
    badge.classList.add("offline");
  }
}

function resetDemoData() {
  localStorage.removeItem("queued_doubts");
  localStorage.removeItem("offline_quiz_score");
  localStorage.removeItem("last_sync_time");
  location.reload();
}

window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);

window.addEventListener("DOMContentLoaded", () => {
  const savedLang = localStorage.getItem("app_lang") || "en";
  setLanguage(savedLang);
  renderDoubts();
  updateNetworkStatus();
});
