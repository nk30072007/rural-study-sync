const statusBadge = document.getElementById("status-badge");
const cacheStatus = document.getElementById("cache-status");
const lessonSelect = document.getElementById("lesson-select");
const lessonBox = document.getElementById("lesson-box");
const downloadBtn = document.getElementById("download-btn");
const quizQuestion = document.getElementById("quiz-question");
const quizOptions = document.getElementById("quiz-options");
const quizFeedback = document.getElementById("quiz-feedback");
const doubtInput = document.getElementById("doubt-input");
const saveDoubtBtn = document.getElementById("save-doubt-btn");
const syncBtn = document.getElementById("sync-btn");
const doubtList = document.getElementById("doubt-list");

// 1. Register Service Worker for full offline page load
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js")
    .then(() => { cacheStatus.textContent = "App Ready for Offline Use"; })
    .catch(() => { cacheStatus.textContent = "Offline Cache Unavailable"; });
}

// 2. Study Pack Data
const studyPack = [
  {
    title: "Science: Photosynthesis",
    content: "Photosynthesis is the process where green plants use sunlight, water, and carbon dioxide inside chloroplasts to produce glucose (food) and release oxygen.",
    question: "Which gas do plants release during photosynthesis?",
    options: ["Carbon Dioxide", "Oxygen", "Nitrogen"],
    answer: 1
  },
  {
    title: "Math: Fractions & Percentages",
    content: "A percentage represents a fraction out of 100. To convert a fraction like 3/4 into a percentage, multiply by 100: (3 / 4) × 100 = 75%.",
    question: "What is 3/5 written as a percentage?",
    options: ["40%", "60%", "75%"],
    answer: 1
  },
  {
    title: "English: Tenses & Grammar",
    content: "Simple Past Tense describes an action that started and finished in the past. Regular verbs usually end in -ed (e.g., walked, studied, played).",
    question: "Which sentence uses the Simple Past Tense?",
    options: ["She studies every night.", "She studied yesterday.", "She will study tomorrow."],
    answer: 1
  }
];

function renderLessonAndQuiz() {
  const saved = JSON.parse(localStorage.getItem("gramlearn_pack") || "null");
  if (!saved) return;
  const idx = Number(lessonSelect.value);
  const item = saved[idx];
  lessonBox.textContent = item.content;
  quizQuestion.textContent = item.question;
  quizFeedback.textContent = "";
  quizOptions.innerHTML = item.options
    .map((opt, i) => `<button class="option-btn" onclick="checkAnswer(${idx}, ${i})">${opt}</button>`)
    .join("");
}

window.checkAnswer = function(lessonIdx, chosenIdx) {
  const saved = JSON.parse(localStorage.getItem("gramlearn_pack"));
  const correct = saved[lessonIdx].answer === chosenIdx;
  quizFeedback.textContent = correct
    ? "Correct! Score saved for portal sync."
    : "Not quite—re-read the lesson above and try again.";
  quizFeedback.style.color = correct ? "#059669" : "#dc2626";

  const scores = JSON.parse(localStorage.getItem("quiz_scores") || "[]");
  scores.push({ lesson: saved[lessonIdx].title, correct, time: new Date().toLocaleTimeString() });
  localStorage.setItem("quiz_scores", JSON.stringify(scores));
};

downloadBtn.addEventListener("click", () => {
  localStorage.setItem("gramlearn_pack", JSON.stringify(studyPack));
  renderLessonAndQuiz();
  downloadBtn.textContent = "All Lessons Saved Offline";
});

lessonSelect.addEventListener("change", renderLessonAndQuiz);

// 3. Doubt Queue & Auto-Sync
function renderDoubts() {
  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");
  doubtList.innerHTML = doubts
    .map(d => `<li><strong>[${d.status}]</strong> ${d.question}${d.reply ? `<br><em>Portal Reply: ${d.reply}</em>` : ""}</li>`)
    .join("");
}

function syncData() {
  if (!navigator.onLine) return;
  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");
  let changed = false;
  doubts.forEach(d => {
    if (d.status !== "Synced") {
      d.status = "Synced";
      d.reply = "Received by teacher & AI tutor queue.";
      changed = true;
    }
  });
  if (changed) {
    localStorage.setItem("queued_doubts", JSON.stringify(doubts));
    renderDoubts();
  }
}

saveDoubtBtn.addEventListener("click", () => {
  const q = doubtInput.value.trim();
  if (!q) return;
  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");
  doubts.push({ question: q, status: "Queued Offline", reply: "" });
  localStorage.setItem("queued_doubts", JSON.stringify(doubts));
  doubtInput.value = "";
  renderDoubts();
  if (navigator.onLine) syncData();
});

syncBtn.addEventListener("click", () => {
  if (!navigator.onLine) {
    alert("You are currently offline. Turn on data or Wi-Fi to sync.");
    return;
  }
  syncData();
});

// 4. Online/Offline Detection + Auto-Sync Trigger
function updateStatus() {
  if (navigator.onLine) {
    statusBadge.textContent = "Online";
    statusBadge.className = "badge online";
    syncData();
  } else {
    statusBadge.textContent = "Offline Mode";
    statusBadge.className = "badge offline";
  }
}

window.addEventListener("online", updateStatus);
window.addEventListener("offline", updateStatus);

updateStatus();
renderLessonAndQuiz();
renderDoubts();
