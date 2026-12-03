
const statusBadge = document.getElementById("status-badge");
const cacheStatus = document.getElementById("cache-status");
const langBtn = document.getElementById("lang-btn");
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

let currentLang = localStorage.getItem("gramlearn_lang") || "en";

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js")
    .then(() => { cacheStatus.textContent = "App Ready for Offline Use"; })
    .catch(() => { cacheStatus.textContent = "Offline Cache Unavailable"; });
}

const uiText = {
  en: {
    toggle: "தமிழ்",
    sec1: "1. Study Modules",
    sec2: "2. Offline Quiz",
    sec3: "3. AI Doubt Queue & Portal Sync",
    download: "Download All Lessons",
    saved: "All Lessons Saved Offline",
    saveDoubt: "Save Doubt",
    sync: "Sync & Get AI Answers",
    placeholder: "Ask any study question (e.g., What is chloroplast?) even in Airplane Mode..."
  },
  ta: {
    toggle: "English",
    sec1: "1. பாடப் பகுதிகள் (ஆஃப்லைன்)",
    sec2: "2. பயிற்சி வினாடி வினா",
    sec3: "3. AI சந்தேகங்கள் & ஒத்திசைவு",
    download: "அனைத்து பாடங்களையும் பதிவிறக்கவும்",
    saved: "பாடங்கள் ஆஃப்லைனில் சேமிக்கப்பட்டன",
    saveDoubt: "சந்தேகத்தை சேமி",
    sync: "ஒத்திசைத்து AI பதில் பெறுக",
    placeholder: "இணையம் இல்லாமலும் உங்கள் கேள்வியை இங்கே தட்டச்சு செய்யவும்..."
  }
};

const studyPack = [
  {
    title: { en: "Science: Photosynthesis", ta: "அறிவியல்: ஒளிச்சேர்க்கை" },
    content: {
      en: "Photosynthesis is the process where green plants use sunlight, water, and carbon dioxide inside chloroplasts to produce glucose (food) and release oxygen.",
      ta: "ஒளிச்சேர்க்கை என்பது பசுந்தாவரங்கள் சூரிய ஒளி, நீர் மற்றும் கார்பன் டை ஆக்சைடைப் பயன்படுத்தி பச்சையத்தில் உணவை (குளுக்கோஸ்) தயாரித்து ஆக்ஸிஜனை வெளியிடும் நிகழ்வாகும்."
    },
    question: {
      en: "Which gas do plants release during photosynthesis?",
      ta: "ஒளிச்சேர்க்கையின் போது தாவரங்கள் வெளியிடும் வாயு எது?"
    },
    options: {
      en: ["Carbon Dioxide", "Oxygen", "Nitrogen"],
      ta: ["கார்பன் டை ஆக்சைடு", "ஆக்ஸிஜன்", "நைட்ரஜன்"]
    },
    answer: 1
  },
  {
    title: { en: "Math: Fractions & Percentages", ta: "கணிதம்: பின்னங்கள் மற்றும் சதவீதம்" },
    content: {
      en: "A percentage represents a fraction out of 100. To convert a fraction like 3/4 into a percentage, multiply by 100: (3 / 4) × 100 = 75%.",
      ta: "சதவீதம் என்பது 100-க்கு எவ்வளவு என்பதைக் குறிக்கும். 3/4 என்ற பின்னத்தை சதவீதமாக மாற்ற 100-ஆல் பெருக்க வேண்டும்: (3 / 4) × 100 = 75%."
    },
    question: {
      en: "What is 3/5 written as a percentage?",
      ta: "3/5 என்பதன் சதவீத மதிப்பு என்ன?"
    },
    options: {
      en: ["40%", "60%", "75%"],
      ta: ["40%", "60%", "75%"]
    },
    answer: 1
  },
  {
    title: { en: "English: Tenses & Grammar", ta: "ஆங்கிலம்: காலங்கள் மற்றும் இலக்கணம்" },
    content: {
      en: "Simple Past Tense describes an action that started and finished in the past. Regular verbs usually end in -ed (e.g., walked, studied, played).",
      ta: "கடந்த காலத்தில் நடந்து முடிந்த செயலைக் குறிக்க Simple Past Tense பயன்படுகிறது. பெரும்பாலான வினைச்சொற்கள் -ed உடன் முடியும் (எ.கா: walked, studied)."
    },
    question: {
      en: "Which sentence uses the Simple Past Tense?",
      ta: "கீழ்க்கண்டவற்றில் Simple Past Tense வாக்கியம் எது?"
    },
    options: {
      en: ["She studies every night.", "She studied yesterday.", "She will study tomorrow."],
      ta: ["She studies every night.", "She studied yesterday.", "She will study tomorrow."]
    },
    answer: 1
  }
];


function applyLanguage() {
  const t = uiText[currentLang];
  langBtn.textContent = t.toggle;
  document.getElementById("sec1-title").textContent = t.sec1;
  document.getElementById("sec2-title").textContent = t.sec2;
  document.getElementById("sec3-title").textContent = t.sec3;
  doubtInput.placeholder = t.placeholder;
  saveDoubtBtn.textContent = t.saveDoubt;
  syncBtn.textContent = t.sync;

  const hasSaved = Boolean(localStorage.getItem("gramlearn_pack"));
  downloadBtn.textContent = hasSaved ? t.saved : t.download;

  Array.from(lessonSelect.options).forEach((opt, idx) => {
    opt.textContent = studyPack[idx].title[currentLang];
  });
  renderLessonAndQuiz();
}

langBtn.addEventListener("click", () => {
  currentLang = currentLang === "en" ? "ta" : "en";
  localStorage.setItem("gramlearn_lang", currentLang);
  applyLanguage();
});

function renderLessonAndQuiz() {
  const saved = JSON.parse(localStorage.getItem("gramlearn_pack") || "null");
  if (!saved) return;
  const idx = Number(lessonSelect.value);
  const item = saved[idx];
  lessonBox.textContent = item.content[currentLang];
  quizQuestion.textContent = item.question[currentLang];
  quizFeedback.textContent = "";
  quizOptions.innerHTML = item.options[currentLang]
    .map((opt, i) => `<button class="option-btn" onclick="checkAnswer(${idx}, ${i})">${opt}</button>`)
    .join("");
}

window.checkAnswer = function(lessonIdx, chosenIdx) {
  const saved = JSON.parse(localStorage.getItem("gramlearn_pack"));
  const correct = saved[lessonIdx].answer === chosenIdx;
  if (currentLang === "ta") {
    quizFeedback.textContent = correct
      ? "சரியான பதில்! மதிப்பெண் சேமிக்கப்பட்டது."
      : "தவறான பதில்—பாடத்தை மீண்டும் படித்து முயற்சிக்கவும்.";
  } else {
    quizFeedback.textContent = correct
      ? "Correct! Score saved for portal sync."
      : "Not quite—re-read the lesson above and try again.";
  }
  quizFeedback.style.color = correct ? "#059669" : "#dc2626";

  const scores = JSON.parse(localStorage.getItem("quiz_scores") || "[]");
  scores.push({ lesson: saved[lessonIdx].title.en, correct, synced: navigator.onLine });
  localStorage.setItem("quiz_scores", JSON.stringify(scores));
};

downloadBtn.addEventListener("click", () => {
  localStorage.setItem("gramlearn_pack", JSON.stringify(studyPack));
  applyLanguage();
});

lessonSelect.addEventListener("change", renderLessonAndQuiz);

async function fetchTutorAnswer(question) {
  const qLower = question.toLowerCase();

  if (qLower.includes("chloroplast")) {
    return "A chloroplast is a green organelle found in plant cells that contains chlorophyll. It captures sunlight to convert water and carbon dioxide into glucose (food) and oxygen during photosynthesis.";
  }
  if (qLower.includes("lotus") || qLower.includes("oily")) {
    return "Lotus leaves and petals have a microscopic waxy coating (the lotus effect) that repels water and prevents rotting in muddy ponds.";
  }
  if (qLower.includes("gas") && qLower.includes("plant")) {
    return "Plants take in Carbon Dioxide (CO2) during the day for photosynthesis and release Oxygen (O2), while using Oxygen at night for respiration.";
  }

  const cleanTopic = qLower
    .replace(/what is|what are|why does|why do|explain|define|how does|tell me about|\?/g, "")
    .trim();

  if (cleanTopic) {
    try {
      const apiUrl = `https://wikipedia.org{encodeURIComponent(cleanTopic)}&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&exsentences=2&format=json&origin=*`;
      const res = await fetch(apiUrl);
      const data = await res.json();
      const pages = data?.query?.pages;
      if (pages) {
        const firstPage = Object.values(pages)[0];
        if (firstPage?.extract) {
          return firstPage.extract;
        }
      }
    } catch (e) {}
  }
  return `Concept note for "${question}": Break the topic into definition, key function, and a real-world example, and review your downloaded module notes.`;
}

function renderDoubts() {
  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");
  doubtList.innerHTML = doubts
    .map(d => `<li><strong>[${d.status}]</strong> ${d.question}${d.reply ? `<span class="ai-reply"><strong>AI Tutor:</strong> ${d.reply}</span>` : ""}</li>`)
    .join("");
}

async function syncData(forceRefreshAll = false) {
  if (!navigator.onLine) return;
  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");
  let changed = false;

  for (let d of doubts) {
    const needsRealAnswer =
      forceRefreshAll ||
      d.status !== "Synced" ||
      d.reply.startsWith("Logged for teacher") ||
      d.reply.startsWith("Received by teacher");

    if (needsRealAnswer) {
      d.status = "Syncing...";
      renderDoubts();
      d.reply = await fetchTutorAnswer(d.question);
      d.status = "Synced";
      changed = true;
    }
  }

  const scores = JSON.parse(localStorage.getItem("quiz_scores") || "[]");
  scores.forEach(s => { s.synced = true; });
  localStorage.setItem("quiz_scores", JSON.stringify(scores));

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
  if (navigator.onLine) syncData(false);
});

syncBtn.addEventListener("click", () => {
  if (!navigator.onLine) {
    alert(currentLang === "ta"
      ? "நீங்கள் ஆஃப்லைனில் உள்ளீர்கள். ஒத்திசைக்க இணையத்தை இயக்கவும்."
      : "You are offline. Turn on data or Wi-Fi to sync.");
    return;
  }
  syncData(true);
});

function updateStatus() {
  if (navigator.onLine) {
    statusBadge.textContent = "Online";
    statusBadge.className = "badge online";
    syncData(false);
  } else {
    statusBadge.textContent = "Offline Mode";
    statusBadge.className = "badge offline";
  }
}

window.addEventListener("online", updateStatus);
window.addEventListener("offline", updateStatus);

applyLanguage();
updateStatus();
renderDoubts();

const baseFetchTutorAnswer = fetchTutorAnswer;
fetchTutorAnswer = async function(question) {
  const q = question.trim();
  const qLower = q.toLowerCase();

  // 1. Solve percentages like "25% of 80"
  const pctMatch = qLower.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/);
  if (pctMatch) {
    const p = parseFloat(pctMatch[1]);
    const n = parseFloat(pctMatch[2]);
    const ans = (p / 100) * n;
    return `Step-by-step: (${p} ÷ 100) × ${n} = ${ans}.`;
  }

  // 2. Solve simple linear equations like "2x + 4 = 10" or "3x - 6 = 9"
  const eqMatch = qLower.replace(/\s+/g, "").match(/^(-?\d*)x([+-]\d+)=(-?\d+)$/);
  if (eqMatch) {
    const a = eqMatch[1] === "" || eqMatch[1] === "+" ? 1 : eqMatch[1] === "-" ? -1 : parseFloat(eqMatch[1]);
    const b = parseFloat(eqMatch[2]);
    const c = parseFloat(eqMatch[3]);
    const x = (c - b) / a;
    return `Step-by-step: Subtract ${b} from both sides → ${a}x = ${c - b}. Divide by ${a} → x = ${x}.`;
  }

  // 3. Evaluate clean arithmetic expressions like "15 * 4 + 10" or "(3/4) * 100"
  const mathExpr = qLower.replace(/what is|calculate|solve|evaluate|=|\?/g, "").trim();
  if (/^[0-9+\-*/().\s]+$/.test(mathExpr) && /[0-9]/.test(mathExpr) && /[+\-*/]/.test(mathExpr)) {
    try {
      const val = Function(`"use strict"; return (${mathExpr})`)();
      if (typeof val === "number" && isFinite(val)) {
        return `Answer: ${mathExpr} = ${Number(val.toFixed(4))}.`;
      }
    } catch (e) {}
  }

  // 4. Key school math concepts
  if (qLower.includes("fraction")) {
    return "A fraction (a/b) shows parts of a whole, where 'a' is the numerator and 'b' is the denominator. To convert to a percentage, multiply (a ÷ b) by 100.";
  }
  if (qLower.includes("pythagoras") || qLower.includes("pythagorean")) {
    return "Pythagoras Theorem: In a right-angled triangle, a² + b² = c², where 'c' is the hypotenuse (longest side opposite the right angle).";
  }

  return await baseFetchTutorAnswer(question);
};

const prevFetchTutorAnswer = fetchTutorAnswer;
fetchTutorAnswer = async function(question) {
  const qLower = question.toLowerCase();

  // Compare two fractions like "1/2 or 2/3" or "2/5 and 5/8"
  const fracMatches = [...qLower.matchAll(/(\d+)\s*\/\s*(\d+)/g)];
  if (fracMatches.length >= 2 && (qLower.includes("greater") || qLower.includes("larger") || qLower.includes("bigger") || qLower.includes("smaller") || qLower.includes("compare"))) {
    const [n1, d1] = [Number(fracMatches[0][1]), Number(fracMatches[0][2])];
    const [n2, d2] = [Number(fracMatches[1][1]), Number(fracMatches[1][2])];
    const v1 = n1 / d1;
    const v2 = n2 / d2;
    const f1 = `${n1}/${d1}`;
    const f2 = `${n2}/${d2}`;
    if (v1 === v2) return `${f1} and ${f2} are equal (${v1.toFixed(3)}).`;
    const bigger = v1 > v2 ? f1 : f2;
    const smaller = v1 > v2 ? f2 : f1;
    return `Step-by-step: ${f1} = ${v1.toFixed(3)} and ${f2} = ${v2.toFixed(3)}. Since ${Math.max(v1, v2).toFixed(3)} > ${Math.min(v1, v2).toFixed(3)}, ${bigger} is greater than ${smaller}.`;
  }

  return await prevFetchTutorAnswer(question);
};
