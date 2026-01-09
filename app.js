// --- elements ---
const doorTyped = document.getElementById("doorTyped");
const menu = document.getElementById("menu");
const startBtn = document.getElementById("startBtn");

const bg = document.getElementById("bg");
const screenHome = document.getElementById("screenHome");
const screenBen = document.getElementById("screenBen");

// reuse Ben screen textbox for now
const speakerEl = document.getElementById("speaker");
const textEl = document.getElementById("text");
const nextBtn = document.getElementById("nextBtn");

// --- home line ---
const homeLine = "Welcome to the";

// ✅ Ben dialogue (your exact lines)
const benLines = [
  "Hi there, intern! I am Ben.",
  "Welcome to the Verification Office - we verify common online harms caused by Generative AI!",
  "Today, you'll review 3 cases and spot the warning signs of Gen AI.",
  "Ready? Let's begin!"
];

// --- CASE + QUIZ STATE ---
let currentCaseNum = null;
let readTimer = null;
let timeLeft = 45;

const caseDone = { 1: false, 2: false, 3: false };
let quizIndex = 0;

// --- QUIZ DATA ---
const QUIZZES = {
  1: [
    {
      q: "Q1: What is the safest first move when a caller claims to be from your bank and asks for your password?",
      opts: [
        "A) Give the Password first, then call the bank to double-check",
        "B) Hang up and call the bank using an official number you find yourself",
        "C) Ask the caller to say your NRIC to prove they are real",
        "D) Continue the call but don’t speak much"
      ],
      correct: 1
    },
    {
      q: "Q2: Which piece of information should never be shared, even if the caller sounds real?",
      opts: [
        "A) Your name",
        "B) Your bank’s name",
        "C) Your password to your bank app",
        "D) Your age"
      ],
      correct: 2
    },
    {
      q: "Q3: How does GenAI most directly help impersonation scams succeed?",
      opts: [
        "A) It increases your phone’s signal strength",
        "B) It makes the bank’s app faster",
        "C) It can clone voices / generate convincing messages that sound official",
        "D) It automatically refunds victims"
      ],
      correct: 2
    }
  ],
  2: [
    {
      q: "Q1: What is the safest move if you suspect that you're being groomed online?",
      opts: [
        "A) Screenshot and save evidence",
        "B) Gossip with friends",
        "C) Feed your cat",
        "D) Continue the chat"
      ],
      correct: 0
    },
    {
      q: "Q2: What’s the best action if someone asks Jia En to move to a private app quickly?",
      opts: [
        "A) Move apps so the conversation is faster",
        "B) Send one selfie first to “prove” she’s real",
        "C) Stay on the platform, don’t share info, and report/block if pressured",
        "D) Keep chatting but avoid talking about school"
      ],
      correct: 2
    },
    {
      q: "Q3: How does GenAI help grooming feel more convincing?",
      opts: [
        "A) It makes your phone battery last longer",
        "B) It can reply instantly and mirror your style/interests to build trust fast",
        "C) It improves your Wi-Fi connection",
        "D) It automatically verifies everyone’s age"
      ],
      correct: 1
    }
  ],
  3: [
    {
      q: "Q1: What is the best first response if Ryan is being threatened with a deepfake unless he pays?",
      opts: [
        "A) Pay quickly to make it go away",
        "B) Threaten them back to scare them",
        "C) Don’t pay; save evidence and report/block",
        "D) Delete all his social media immediately"
      ],
      correct: 2
    },
    {
      q: "Q2: Which item is most important to collect as evidence?",
      opts: [
        "A) Their favourite emoji",
        "B) Screenshots of threats + username + links/timestamps",
        "C) Ryan’s follower count",
        "D) A screenshot of Ryan’s home screen only"
      ],
      correct: 1
    },
    {
      q: "Q3: How does GenAI directly increase the risk of image abuse?",
      opts: [
        "A) It forces cameras to take clearer photos",
        "B) It can create realistic fake images using a person’s face from normal photos",
        "C) It blocks reporting features on apps",
        "D) It prevents platforms from removing content"
      ],
      correct: 1
    }
  ]
};

// --- Ben OUTRO lines ---
const outroLines = [
  "Fantastic work, Intern!",
  "I sure hope you've learnt something new today.",
  "Same time tomorrow! See you then."
];

let outroIndex = 0;

async function showOutroLine(index) {
  speakerOutro.textContent = "Ben";
  await typewriter(textOutro, outroLines[index], 45);
}

function goToOutro() {
  // show ben.png as background for the outro too
  bg.style.background = 'url("ben.png") center center / cover no-repeat';

  // hide other screens
  screenMemory.classList.add("hidden");
  screenComputer.classList.add("hidden");
  screenCase.classList.add("hidden");
  screenQuiz.classList.add("hidden");
  screenBen.classList.add("hidden");

  // show outro screen
  screenOutro.classList.remove("hidden");

  // reset outro state + buttons
  outroIndex = 0;
  outroNextBtn.classList.remove("hidden");
  homeBtn.classList.add("hidden");

  showOutroLine(outroIndex);
}

function restartToHome() {
  // reset case + overlay state
  currentCaseNum = null;
  stopReadTimer();
  timeLeft = 45;
  quizIndex = 0;

  // reset case completion
  caseDone[1] = false;
  caseDone[2] = false;
  caseDone[3] = false;

  // hide stamps + overlay
  stamp1.classList.add("hidden");
  stamp2.classList.add("hidden");
  stamp3.classList.add("hidden");
  finalOverlay.classList.add("hidden");

  // reset memory game state + UI
  if (memoryBoard) memoryBoard.innerHTML = "";
  answerOverlay.classList.add("hidden");
  answerImg.src = "";
  memFirst = null;
  memSecond = null;
  memLock = false;
  memMatchedPairs = 0;
  memAwaitingOverlayClick = false;
  memCompleted = false;

  // hide all screens except home
  screenOutro.classList.add("hidden");
  screenMemory.classList.add("hidden");
  screenComputer.classList.add("hidden");
  screenCase.classList.add("hidden");
  screenQuiz.classList.add("hidden");
  screenBen.classList.add("hidden");

  // show home
  bg.style.background = 'url("home.png") center center / cover no-repeat';
  screenHome.classList.remove("hidden");

  // restart typing + menu
  menu.classList.remove("show");
  doorTyped.textContent = "";
  typewriter(doorTyped, homeLine, 55).then(async () => {
    await sleep(700);
    menu.classList.add("show");
  });
}

const screenComputer = document.getElementById("screenComputer");
const computerImg = document.getElementById("computerImg");
const screenCase = document.getElementById("screenCase");
const caseImg = document.getElementById("caseImg");
const backBtn = document.getElementById("backBtn");

// --- NEW: case read UI + quiz screen ---
const timerValue = document.getElementById("timerValue");
const startQuizBtn = document.getElementById("startQuizBtn");

const screenQuiz = document.getElementById("screenQuiz");
const quizQuestion = document.getElementById("quizQuestion");
const optBtns = Array.from(document.querySelectorAll(".optBtn"));

// --- NEW: done stamps + final overlay ---
const stamp1 = document.getElementById("stamp1");
const stamp2 = document.getElementById("stamp2");
const stamp3 = document.getElementById("stamp3");

const finalOverlay = document.getElementById("finalOverlay");
const playGameBtn = document.getElementById("playGameBtn");

const screenMemory = document.getElementById("screenMemory");

// --- MEMORY GAME elements ---
const memoryBoard = document.getElementById("memoryBoard");
const answerOverlay = document.getElementById("answerOverlay");
const answerImg = document.getElementById("answerImg");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// --- OUTRO elements ---
const screenOutro = document.getElementById("screenOutro");
const speakerOutro = document.getElementById("speakerOutro");
const textOutro = document.getElementById("textOutro");
const outroNextBtn = document.getElementById("outroNextBtn");
const homeBtn = document.getElementById("homeBtn");

/* =========================
   AUDIO (SFX + BGM)
   ========================= */
const AUDIO = {
  click: new Audio("click.mp3"),
  correct: new Audio("correct.mp3"),
  wrong: new Audio("false.mp3"),
  bgm: new Audio("background.mp3"),
};

// volumes (tweak if needed)
AUDIO.click.volume = 0.7;
AUDIO.correct.volume = 0.8;
AUDIO.wrong.volume = 0.8;
AUDIO.bgm.volume = 0.35;

AUDIO.bgm.loop = true;

// Helps reduce initial delay
Object.values(AUDIO).forEach(a => a.preload = "auto");

// Play SFX without cutting off previous plays
function playSfx(key) {
  const base = AUDIO[key];
  if (!base) return;

  const a = base.cloneNode();     // allow confirmation overlaps
  a.volume = base.volume;
  a.play().catch(() => {});       // ignore blocked play errors
}

// Attempt to start BGM immediately; if blocked, it will start on first click
let bgmStarted = false;
function startBgm() {
  if (bgmStarted) return;
  bgmStarted = true;

  AUDIO.bgm.play().catch(() => {
    // Autoplay blocked — we’ll start it on first user interaction instead
    bgmStarted = false;
  });
}

// Try at page open
startBgm();

// Guaranteed start on first interaction (Chrome/Safari autoplay rules)
window.addEventListener("pointerdown", startBgm, { once: true });

// Click sound for ANY button/card click (includes memory cards + quiz options)
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest("button, area")) playSfx("click");
  },
  true // capture so it fires consistently
);

// --- typewriter (supports skip) ---
let typing = false;
let stopTyping = null;

function typewriter(el, text, speed = 45) {
  if (stopTyping) stopTyping();

  el.textContent = "";
  el.classList.add("typing");

  typing = true;
  let i = 0;
  let stopped = false;

  return new Promise((resolve) => {
    stopTyping = () => {
      stopped = true;
    };

    function finish() {
      el.classList.remove("typing");
      typing = false;
      stopTyping = null;
      resolve();
    }

    function tick() {
      if (stopped) {
        finish();
        return;
      }

      el.textContent += text[i];
      i++;

      if (i >= text.length) {
        finish();
        return;
      }

      setTimeout(tick, speed);
    }

    tick();
  });
}

// --- home init ---
(async function init() {
  bg.style.background = 'url("home.png") center center / cover no-repeat';
  screenBen.classList.add("hidden");
  screenHome.classList.remove("hidden");

  await typewriter(doorTyped, homeLine, 55);
  await sleep(700);
  menu.classList.add("show");
})();

// --- Ben dialogue state ---
let benIndex = 0;

async function showBenLine(index) {
  speakerEl.textContent = "Ben";
  await typewriter(textEl, benLines[index], 45);
}

// --- start game -> show ben screen + first line ---
startBtn.addEventListener("click", async () => {
  bg.style.background = 'url("ben.png") center center / cover no-repeat';

  screenHome.classList.add("hidden");
  screenBen.classList.remove("hidden");

  benIndex = 0;
  await showBenLine(benIndex);
});

function goToComputer() {
  // keep your background swap (fine)
  bg.style.background = 'url("computer.png") center center / cover no-repeat';

  // hide Ben screen
  screenBen.classList.add("hidden");

  // show the clickable computer screen
  screenComputer.classList.remove("hidden");

  // ensure coords fit even if image scales
  if (!computerImg.complete) {
    computerImg.addEventListener("load", resizeImageMap, { once: true });
  } else {
    resizeImageMap();
  }
}

// --- next button: skip typing OR go next line ---
nextBtn.addEventListener("click", async () => {
  // 1) if still typing, finish instantly
  if (typing) {
    if (stopTyping) stopTyping();
    textEl.classList.remove("typing");
    textEl.textContent = benLines[benIndex];
    typing = false;
    stopTyping = null;
    return;
  }

  // 2) go to next line
  benIndex++;

  // 3) if reached end, go to computer.png
  if (benIndex >= benLines.length) {
    goToComputer();
    return;
  }

  await showBenLine(benIndex);
});

function openCase(file) {
  // file is like "case1.png" / "case2.png" / "case3.png"
  const match = file.match(/case(\d)\.png$/);
  if (!match) return;

  currentCaseNum = Number(match[1]);

  // show case image
  caseImg.src = file;

  // reset timer
  stopReadTimer();
  timeLeft = 45;
  timerValue.textContent = `${timeLeft}s`;

  // show case screen
  screenComputer.classList.add("hidden");
  screenQuiz.classList.add("hidden");
  screenCase.classList.remove("hidden");

  // start countdown
  startReadTimer();
}

// back to computer
backBtn.addEventListener("click", () => {
  stopReadTimer();
  screenCase.classList.add("hidden");
  screenQuiz.classList.add("hidden");
  screenComputer.classList.remove("hidden");
  resizeImageMap();
});

// clicking any area opens the correct case
document.querySelectorAll(".caseArea").forEach(area => {
  area.addEventListener("click", (e) => {
    e.preventDefault();
    openCase(area.dataset.case);
  });
});

function resizeImageMap() {
  if (!computerImg.naturalWidth || !computerImg.naturalHeight) return;

  const cw = computerImg.clientWidth;   // container width (960)
  const ch = computerImg.clientHeight;  // container height (540)

  const iw = computerImg.naturalWidth;
  const ih = computerImg.naturalHeight;

  // object-fit: cover math
  const scale = Math.max(cw / iw, ch / ih);
  const drawnW = iw * scale;
  const drawnH = ih * scale;

  // cropping offsets (negative when image is larger than container)
  const offsetX = (cw - drawnW) / 2;
  const offsetY = (ch - drawnH) / 2;

  document.querySelectorAll(".caseArea").forEach(area => {
    const orig = area.dataset.orig.split(",").map(Number);

    const scaled = [
      Math.round(orig[0] * scale + offsetX),
      Math.round(orig[1] * scale + offsetY),
      Math.round(orig[2] * scale + offsetX),
      Math.round(orig[3] * scale + offsetY),
    ];

    area.coords = scaled.join(",");
  });
  positionStampsFromAreas();
}

function positionStampsFromAreas() {
  const areas = Array.from(document.querySelectorAll(".caseArea"));
  if (!areas.length) return;

  // map case file -> stamp element
  const stampByFile = {
    "case1.png": stamp1,
    "case2.png": stamp2,
    "case3.png": stamp3
  };

  areas.forEach(area => {
    const file = area.dataset.case;
    const stamp = stampByFile[file];
    if (!stamp) return;

    // only position if done
    const numMatch = file.match(/case(\d)\.png$/);
    const num = numMatch ? Number(numMatch[1]) : null;
    if (!num || !caseDone[num]) return;

    const parts = area.coords.split(",").map(Number);
    const x1 = parts[0], y1 = parts[1], x2 = parts[2], y2 = parts[3];

    // stamp size based on button width
    const w = (x2 - x1) + 40;
    const left = x1 - 20;
    const top = y1 - 170;

    stamp.style.left = `${left}px`;
    stamp.style.top = `${top}px`;
    stamp.style.width = `${Math.max(160, w)}px`;
  });
}

function startReadTimer() {
  readTimer = setInterval(() => {
    timeLeft--;
    timerValue.textContent = `${timeLeft}s`;

    if (timeLeft <= 0) {
      stopReadTimer();
      startQuizForCurrentCase();
    }
  }, 1000);
}

function stopReadTimer() {
  if (readTimer) {
    clearInterval(readTimer);
    readTimer = null;
  }
}

startQuizBtn.addEventListener("click", () => {
  stopReadTimer();
  startQuizForCurrentCase();
});

function startQuizForCurrentCase() {
  if (!currentCaseNum) return;

  // show quiz screen
  screenCase.classList.add("hidden");
  screenComputer.classList.add("hidden");
  screenQuiz.classList.remove("hidden");

  // reset quiz index
  quizIndex = 0;
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const questions = QUIZZES[currentCaseNum];
  const qObj = questions[quizIndex];

  quizQuestion.textContent = qObj.q;

  optBtns.forEach((btn, i) => {
    btn.textContent = qObj.opts[i];
  });
}

optBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const chosen = Number(btn.dataset.i);
    const questions = QUIZZES[currentCaseNum];
    const qObj = questions[quizIndex];

    if (chosen !== qObj.correct) {
      playSfx("wrong");
      setTimeout(() => alert("Oops! Try again."), 60); // sound before alert
      return;
    }

    playSfx("correct");

    quizIndex++; // ✅ THIS WAS MISSING

    if (quizIndex >= questions.length) {
      finishCase(currentCaseNum);
      return;
    }

    renderQuizQuestion();
  });
});

function finishCase(caseNum) {
  caseDone[caseNum] = true;

  // hide quiz, return to computer
  screenQuiz.classList.add("hidden");
  screenCase.classList.add("hidden");
  screenComputer.classList.remove("hidden");
  bg.style.background = 'url("computer.png") center center / cover no-repeat';

  // show stamp + check all done
  updateStamps();
  maybeShowFinalOverlay();
}

function updateStamps() {
  // show/hide stamps
  stamp1.classList.toggle("hidden", !caseDone[1]);
  stamp2.classList.toggle("hidden", !caseDone[2]);
  stamp3.classList.toggle("hidden", !caseDone[3]);

  // position stamps relative to scaled hotspots
  positionStampsFromAreas();
}

function maybeShowFinalOverlay() {
  const allDone = caseDone[1] && caseDone[2] && caseDone[3];
  finalOverlay.classList.toggle("hidden", !allDone);
}

playGameBtn.addEventListener("click", () => {
  finalOverlay.classList.add("hidden");

  // hide other screens
  screenComputer.classList.add("hidden");
  screenCase.classList.add("hidden");
  screenQuiz.classList.add("hidden");

  // show memory game screen
  screenMemory.classList.remove("hidden");

  // keep bg matching
  bg.style.background = 'url("memorygame.png") center center / cover no-repeat';

  // START the memory game
  startMemoryGame();
});

/* =========================
   MEMORY GAME LOGIC
   ========================= */

const MEMORY_PAIRS = [
  { type: "alien", front: "cardalien.png", answer: "alienanswer.png" },
  { type: "phone", front: "cardphone.png", answer: "phoneanswer.png" },
  { type: "photo", front: "cardphoto.png", answer: "photoanswer.png" }
];

const TOTAL_PAIRS = MEMORY_PAIRS.length;

let memFirst = null;
let memSecond = null;
let memLock = false;
let memMatchedPairs = 0;
let memAwaitingOverlayClick = false;
let memCompleted = false;

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildMemoryDeck() {
  const deck = [];
  MEMORY_PAIRS.forEach(p => {
    deck.push({ ...p });
    deck.push({ ...p });
  });
  return shuffle(deck);
}

function startMemoryGame() {
  memFirst = null;
  memSecond = null;
  memLock = false;
  memMatchedPairs = 0;
  memAwaitingOverlayClick = false;
  memCompleted = false;

  answerOverlay.classList.add("hidden");
  answerImg.src = "";

  renderMemoryBoard();
}

function renderMemoryBoard() {
  const deck = buildMemoryDeck();
  memoryBoard.innerHTML = "";

  deck.forEach((card, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "memoryCard";
    btn.dataset.type = card.type;
    btn.dataset.front = card.front;
    btn.dataset.answer = card.answer;
    btn.dataset.idx = String(idx);

    const inner = document.createElement("div");
    inner.className = "memoryCardInner";
    btn.appendChild(inner);

    btn.addEventListener("click", () => onMemoryCardClick(btn));
    memoryBoard.appendChild(btn);
  });
}

function setCardFace(btn, face) {
  // face: "back" or "front"
  const inner = btn.querySelector(".memoryCardInner");
  if (!inner) return;

  if (face === "front") {
    inner.style.backgroundImage = `url("${btn.dataset.front}")`;
    btn.classList.add("flipped");
  } else {
    inner.style.backgroundImage = `url("cardlogo.png")`;
    btn.classList.remove("flipped");
  }
}

function onMemoryCardClick(btn) {
  if (memLock || memCompleted) return;
  if (btn.classList.contains("matched") || btn.classList.contains("flipped")) return;

  setCardFace(btn, "front");

  if (!memFirst) {
    memFirst = btn;
    return;
  }

  // second pick
  memSecond = btn;
  memLock = true;

  const isMatch = memFirst.dataset.type === memSecond.dataset.type;

    if (!isMatch) {
    playSfx("wrong");
    setTimeout(() => {
      setCardFace(memFirst, "back");
      setCardFace(memSecond, "back");
      resetMemoryPick();
      memLock = false;
    }, 900);
    return;
  }

  // correct pair
playSfx("correct");
memFirst.classList.add("matched");
memSecond.classList.add("matched");

memMatchedPairs++; // ✅ ADD THIS LINE

// linger on the matched cards BEFORE showing the answer
setTimeout(() => {
  showAnswerOverlay(memFirst.dataset.answer);
}, 850);

}

function resetMemoryPick() {
  memFirst = null;
  memSecond = null;
}

function showAnswerOverlay(answerSrc) {
  answerImg.src = answerSrc;
  answerOverlay.classList.remove("hidden");
  memAwaitingOverlayClick = true;

  // keep locked while overlay is up
  memLock = true;
}

async function finalizeMemoryBoardAllFaceUp() {
  memCompleted = true;
  memLock = true;

  // show ALL cards face-up
  document.querySelectorAll(".memoryCard").forEach(btn => {
    btn.classList.add("matched");
    setCardFace(btn, "front");
    btn.style.pointerEvents = "none";
  });

  // linger on the completed board
  await sleep(1500); // <-- tweak this duration (ms)

  // then go to Ben outro
  goToOutro();
}

// click anywhere on overlay to continue
answerOverlay.addEventListener("click", () => {
  if (!memAwaitingOverlayClick) return;

  answerOverlay.classList.add("hidden");
  memAwaitingOverlayClick = false;

  if (memMatchedPairs >= TOTAL_PAIRS) {
  resetMemoryPick();
  finalizeMemoryBoardAllFaceUp();
  return;
}

  // otherwise continue game
  resetMemoryPick();
  memLock = false;
});

outroNextBtn.addEventListener("click", async () => {
  // same “skip typing” logic as intro
  if (typing) {
    if (stopTyping) stopTyping();
    textOutro.classList.remove("typing");
    textOutro.textContent = outroLines[outroIndex];
    typing = false;
    stopTyping = null;
    return;
  }

  outroIndex++;

  // if we're at the last line, swap Next -> Home
  if (outroIndex >= outroLines.length) {
    outroNextBtn.classList.add("hidden");
    homeBtn.classList.remove("hidden");
    return;
  }

  await showOutroLine(outroIndex);
});

homeBtn.addEventListener("click", () => {
  restartToHome();
});