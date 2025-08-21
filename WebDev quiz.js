/* ===========================
   WebDev Quiz — data + logic
   =========================== */

/* ---------- Question Bank ----------
   - Each stream has 10 questions.
   - Edit/add questions freely.
   {
     q: "Question text",
     options: ["A","B","C","D"],
     answer: 2   // index in options (0..3)
   }
*/
const QUESTION_BANK = {
  html: [
    { q: "What does HTML stand for?", options: ["Hyperlinks and Text Markup Language","Hyper Text Markup Language","Home Tool Markup Language","Hyper Tool Multi Language"], answer: 1 },
    { q: "Which tag creates a hyperlink?", options: ["<a>","<link>","<href>","<nav>"], answer: 0 },
    { q: "Best place to put metadata (charset, title)?", options: ["<header>","<meta>","<body>","<head>"], answer: 3 },
    { q: "Correct image element?", options: ["<img src='cat.jpg' alt='cat'>","<image src='cat.jpg'>","<img href='cat.jpg'>","<img>cat.jpg</img>"], answer: 0 },
    { q: "Semantic element for self-contained content:", options: ["<div>","<article>","<span>","<b>"], answer: 1 },
   
  ],
  css: [
    { q: "What does CSS stand for?", options: ["Creative Style Sheets","Cascading Style Sheets","Colorful Style Syntax","Computer Style System"], answer: 1 },
    { q: "How to select elements with class 'card'?", options: ["#card",".card","card","*card"], answer: 1 },
    { q: "Flexbox main axis is controlled by:", options: ["justify-content","align-items","align-content","gap"], answer: 0 },
    { q: "Make text color red:", options: ["font-color:red","color:red","text-color:red","fg:red"], answer: 1 },
    { q: "Which is NOT a valid position value?", options: ["sticky","relative","fixed","inline"], answer: 3 },
    
  ],
  js: [
    { q: "Which is NOT a JS primitive?", options: ["number","string","undefined","array"], answer: 3 },
    { q: "Strict equality operator:", options: ["==","===","=>","=<="], answer: 1 },
    { q: "Convert string to integer:", options: ["toInt(x)","Number.int(x)","parseInt(x)","int(x)"], answer: 2 },
    { q: "Arrow function correct form:", options: ["let f => {}","let f = () => {}","let f = > () {}","() -> {}"], answer: 1 },
    { q: "Array method to add at the end:", options: ["push","shift","unshift","concat"], answer: 0 },
    
  ]
};

/* ---------- State ---------- */
let currentStream = null;
let currentIndex = 0;
let score = 0;
let userAnswers = []; // store chosen option indices (or null)

/* ---------- DOM Helpers ---------- */
const el = sel => document.querySelector(sel);
const home = el("#home");
const quiz = el("#quiz");
const result = el("#result");
const qText = el("#questionText");
const optionsEl = el("#options");
const qCount = el("#qCount");
const streamChip = el("#streamChip");
const progressBar = el("#progressBar");
const liveScore = el("#liveScore");

/* ---------- Navigation ---------- */
function goHome(){
  quiz.classList.add("hidden");
  result.classList.add("hidden");
  home.classList.remove("hidden");
  progressBar.style.width = "0%";
  liveScore.textContent = "Score: 0";
}
function restartSame(){ startQuiz(currentStream); }

/* ---------- Start / Render ---------- */
function startQuiz(stream){
  currentStream = stream;
  currentIndex = 0;
  score = 0;
  userAnswers = Array(10).fill(null); // exactly 10 questions per stream

  home.classList.add("hidden");
  result.classList.add("hidden");
  quiz.classList.remove("hidden");

  streamChip.textContent = stream.toUpperCase();
  streamChip.style.background =
    stream === "html" ? "#29170f" :
    stream === "css"  ? "#0e2330" : "#29220e";

  renderQuestion();
  updateHeader();
}

function renderQuestion(){
  const list = QUESTION_BANK[currentStream];
  const qObj = list[currentIndex];

  qText.textContent = qObj.q;
  qCount.textContent = `Q ${currentIndex+1} / ${list.length}`;
  optionsEl.innerHTML = "";

  qObj.options.forEach((opt, i) => {
    const li = document.createElement("li");
    li.className = "option";
    li.role = "button";
    li.tabIndex = 0;
    li.dataset.index = i;

    const selected = userAnswers[currentIndex] === i;
    if (selected) li.style.outline = "2px solid #394684";

    li.innerHTML = `
      <span class="letter">${String.fromCharCode(65+i)}</span>
      <label><input type="radio" name="opt" ${selected?"checked":""}/> ${opt}</label>
    `;

    li.addEventListener("click", () => selectOption(i));
    li.addEventListener("keypress", (e)=>{ if(e.key === "Enter") selectOption(i); });
    optionsEl.appendChild(li);
  });

  // button states
  el("#prevBtn").disabled = currentIndex === 0;
  el("#nextBtn").classList.toggle("hidden", currentIndex === list.length - 1);
  el("#finishBtn").classList.toggle("hidden", currentIndex !== list.length - 1);
}

function selectOption(i){
  const qObj = QUESTION_BANK[currentStream][currentIndex];
  const prev = userAnswers[currentIndex];

  userAnswers[currentIndex] = i;
  // live scoring: if changed from wrong->right or right->wrong adjust
  if (prev !== null){
    if (prev === qObj.answer && i !== qObj.answer) score--;
    if (prev !== qObj.answer && i === qObj.answer) score++;
  } else {
    if (i === qObj.answer) score++;
  }
  liveScore.textContent = `Score: ${score}`;
  renderQuestion(); // re-render to highlight selection
  updateHeader();
}

function nextQuestion(){ if(currentIndex < 9){ currentIndex++; renderQuestion(); updateHeader(); } }
function prevQuestion(){ if(currentIndex > 0){ currentIndex--; renderQuestion(); updateHeader(); } }

function updateHeader(){
  const total = QUESTION_BANK[currentStream].length;
  const pct = ((currentIndex) / (total-1)) * 100;
  progressBar.style.width = Math.max(0, Math.min(100, pct)) + "%";
}

/* ---------- Finish & Review ---------- */
function finishQuiz(){
  quiz.classList.add("hidden");
  result.classList.remove("hidden");

  const total = QUESTION_BANK[currentStream].length;
  const percent = Math.round((score / total) * 100);
  const title = el("#resultTitle");
  const text = el("#resultText");
  const trophy = el("#trophy");

  let tier = "Participant";
  if (percent >= 90){ tier = "🏆 GOLD WINNER"; }
  else if (percent >= 70){ tier = "🥈 SILVER"; }
  else if (percent >= 50){ tier = "🥉 BRONZE"; }

  title.textContent = `${tier} — ${percent}%`;
  text.textContent  = `You scored ${score} / ${total} in ${currentStream.toUpperCase()}.`;

  // review list
  const review = el("#review");
  review.innerHTML = "";
  QUESTION_BANK[currentStream].forEach((q,i)=>{
    const you = userAnswers[i];
    const item = document.createElement("div");
    item.className = "item";
    const correctness = you === q.answer ? 
      `<span class="badge good">Correct</span>` :
      `<span class="badge bad">Wrong</span>`;
    item.innerHTML = `
      <div><strong>Q${i+1}.</strong> ${q.q}</div>
      <div style="margin-top:6px">
        Your answer: <em>${you!==null ? q.options[you] : "—"}</em> |
        Correct: <strong>${q.options[q.answer]}</strong>
        ${correctness}
      </div>
    `;
    review.appendChild(item);
  });

  liveScore.textContent = `Score: ${score}`;

  // fun trophy icon
  trophy.textContent = percent >= 90 ? "🏆" : percent >= 70 ? "🥈" : percent >= 50 ? "🥉" : "🎯";
}

/* ---------- Expose for HTML ---------- */
window.startQuiz   = startQuiz;
window.nextQuestion= nextQuestion;
window.prevQuestion= prevQuestion;
window.finishQuiz  = finishQuiz;
window.goHome      = goHome;
window.restartSame = restartSame;

/* ---------- Init ---------- */
goHome();
