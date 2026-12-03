const statusBadge = document.getElementById("status-badge");
const lessonText = document.getElementById("lesson-text");
const downloadBtn = document.getElementById("download-btn");
const doubtInput = document.getElementById("doubt-input");
const saveDoubtBtn = document.getElementById("save-doubt-btn");
const doubtList = document.getElementById("doubt-list");

function updateStatus() {
  if (navigator.onLine) {
      statusBadge.textContent = "Online";
          statusBadge.className = "badge online";
            } else {
                statusBadge.textContent = "Offline Mode";
                    statusBadge.className = "badge offline";
                      }
                      }

                      window.addEventListener("online", updateStatus);
                      window.addEventListener("offline", updateStatus);
                      updateStatus();

                      // Load cached lesson on startup
                      const savedLesson = localStorage.getItem("offline_lesson");
                      if (savedLesson) {
                        lessonText.textContent = savedLesson;
                        }

                        downloadBtn.addEventListener("click", () => {
                          const sampleLesson = "Photosynthesis: Plants convert sunlight, water, and CO2 into glucose and oxygen inside chloroplasts.";
                            localStorage.setItem("offline_lesson", sampleLesson);
                              lessonText.textContent = sampleLesson;
                                alert("Lesson saved! Turn on Airplane Mode to test offline access.");
                                });

                                // Save & render offline doubts
                                function renderDoubts() {
                                  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");
                                    doubtList.innerHTML = doubts
                                        .map(d => `<li><strong>[${d.status}]</strong> ${d.question}</li>`)
                                            .join("");
                                            }

                                            saveDoubtBtn.addEventListener("click", () => {
                                              const q = doubtInput.value.trim();
                                                if (!q) return;
                                                  const doubts = JSON.parse(localStorage.getItem("queued_doubts") || "[]");
                                                    doubts.push({ question: q, status: navigator.onLine ? "Ready to Sync" : "Queued Offline" });
                                                      localStorage.setItem("queued_doubts", JSON.stringify(doubts));
                                                        doubtInput.value = "";
                                                          renderDoubts();
                                                          });

                                                          renderDoubts();
                                                          