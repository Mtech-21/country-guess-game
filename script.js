// ==============================
// GLOBAL VARIABLES
// ==============================
let currentTab = "flags";
let score = 0;
let level = 1;
let questionIndex = 0;
let questions = [];
const maxQuestions = 20;

// ==============================
// FUNNY RANDOM INSULTS
// ==============================
const funnyInsults = [
  "Your brain just rage-quit 😭",
  "Even the cat knew that one 😹",
  "Maps everywhere are disappointed 🗺️",
  "That guess was… ambitious 💀",
  "Your brain took a nap 💤",
  "An ostrich has entered the chat 🦤",
  "Confidence was high. Accuracy was not.",
  "Bold guess. Very wrong. Respect."
];

function getRandomInsult() {
  return funnyInsults[Math.floor(Math.random() * funnyInsults.length)];
}

// ==============================
// DOM ELEMENTS
// ==============================
const loginDiv = document.getElementById("login");
const gameDiv = document.getElementById("app");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const usernameInput = document.getElementById("username");

const tabs = {
  flags: document.getElementById("flagsTab"),
  currency: document.getElementById("currencyTab"),
  capital: document.getElementById("capitalTab"),
  continent: document.getElementById("continentTab"),
  facts: document.getElementById("factsTab")
};

const gameArea = document.getElementById("game");
const pointsEl = document.getElementById("points");
const levelEl = document.getElementById("level");
const messageEl = document.getElementById("message");
const laughOverlay = document.getElementById("laugh");
const insultDiv = document.getElementById("insultMessage");
const playAgainOverlay = document.getElementById("playAgainOverlay");
const playAgainBtn = document.getElementById("playAgainBtn");
const closePlayAgainBtn = document.getElementById("closePlayAgain");

// AUDIO ELEMENTS
const bgMusic = document.getElementById("bgMusic");
const clickSound = document.getElementById("clickSound");
const correctSound = document.getElementById("correctSound");
const laughSound = document.getElementById("laughSound");

// TAB UNLOCK LEVELS
const tabUnlockLevel = { flags:1, currency:2, capital:2, continent:3, facts:5 };

// ==============================
// LOGIN
// ==============================
loginBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim().toLowerCase();
  if(!username){ alert("Enter your name!"); return; }

  // Multi-user setup
  let users = JSON.parse(localStorage.getItem("users") || "[]");
  if(!users.includes(username)){
    users.push(username);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem(`${username}_score`, 0);
    localStorage.setItem(`${username}_level`, 1);
  }

  localStorage.setItem("lastUser", username);
  loadUser(username);
});

// ==============================
// LOGOUT
// ==============================
logoutBtn.addEventListener("click", () => {
  const username = localStorage.getItem("lastUser");
  if(username){
    localStorage.removeItem("lastUser");
  }
  location.reload(); // back to login
});

// ==============================
// LOAD USER
// ==============================
function loadUser(username){
  score = parseInt(localStorage.getItem(`${username}_score`)) || 0;
  level = parseInt(localStorage.getItem(`${username}_level`)) || 1;

  loginDiv.style.display = "none";
  gameDiv.style.display = "block";

  updateScoreLevel();
  startTab(currentTab);
  bgMusic.play();
  showMessage(`Welcome, ${capitalize(username)}!`, 2000);
}

// ==============================
// TAB CLICK EVENTS
// ==============================
Object.keys(tabs).forEach(tab => {
  tabs[tab].addEventListener("click", () => {
    if(level >= tabUnlockLevel[tab]){
      currentTab = tab;
      startTab(tab);
    } else {
      showMessage(`Reach Level ${tabUnlockLevel[tab]} to unlock ${capitalize(tab)}`, 2000);
    }
  });
});

// ==============================
// START TAB
// ==============================
function startTab(tabName){
  questionIndex = 0;
  questions = generateQuestions(tabName);

  playAgainOverlay.style.display = "none";
  insultDiv.classList.remove("show");
  insultDiv.innerText = "";

  renderQuestion();
}

// ==============================
// GENERATE QUESTIONS
// ==============================
function generateQuestions(tabName){
  let selected = [];
  let copy = [...countries];
  while(selected.length < maxQuestions && copy.length){
    const idx = Math.floor(Math.random() * copy.length);
    selected.push(copy.splice(idx,1)[0]);
  }
  return selected;
}

// ==============================
// RENDER QUESTION
// ==============================
function renderQuestion(){
  if(questionIndex >= questions.length){
    showSessionComplete();
    return;
  }

  const q = questions[questionIndex];
  gameArea.innerHTML = "";
  let questionHTML = "";
  let options = [];

  switch(currentTab){
    case "flags":
      questionHTML = `<p class="question-text">Which country does this flag belong to?</p>
                      <img src="${q.flag}" class="flag">`;
      options = getOptions(q,"name");
      break;
    case "currency":
      questionHTML = `<p class="question-text">Which country uses ${q.currency}?</p>`;
      options = getOptions(q,"name");
      break;
    case "capital":
      questionHTML = `<p class="question-text">What is the capital of ${q.name}?</p>`;
      options = getOptions(q,"capital");
      break;
    case "continent":
      questionHTML = `<p class="question-text">Which continent is ${q.name} in?</p>`;
      options = getOptions(q,"continent");
      break;
    case "facts":
      questionHTML = `<p class="question-text">${q.fact}</p>`;
      options = getOptions(q,"name");
      break;
  }

  gameArea.innerHTML = questionHTML + renderOptions(options,q);
}

// ==============================
// GENERATE OPTIONS
// ==============================
function getOptions(correct, key){
  let opts = [correct[key]];
  let copy = countries.filter(c => c[key] !== correct[key]);
  while(opts.length < 4 && copy.length){
    const idx = Math.floor(Math.random()*copy.length);
    opts.push(copy[idx][key]);
    copy.splice(idx,1);
  }
  return shuffleArray(opts);
}

// ==============================
// RENDER OPTION BUTTONS
// ==============================
function renderOptions(options, correct){
  let html = '<div class="options">';
  options.forEach(opt => {
    html += `<button onclick="checkAnswer(this,'${correct.name}')">${opt}</button>`;
  });
  html += '</div>';
  return html;
}

// ==============================
// CHECK ANSWER
// ==============================
function checkAnswer(btn, correctName){
  clickSound.play();
  const selected = btn.innerText;
  const q = questions[questionIndex];
  const correctAnswer = getCorrectAnswer(currentTab,q);

  // FACTS tab wrong: show cat + insult
  if(currentTab==="facts" && selected!==correctAnswer){
    laughSound.play();
    laughOverlay.style.display="flex";

    insultDiv.innerText = getRandomInsult();
    insultDiv.classList.add("show");

    setTimeout(()=>{
      laughOverlay.style.display="none";
      insultDiv.classList.remove("show");
      insultDiv.innerText="";
      questionIndex++;
      updateScoreLevel();
      renderQuestion();
    },3500);
  }
  else {
    if(selected === correctAnswer){
      score += 5;
      correctSound.play();
    }
    questionIndex++;
    updateScoreLevel();
    setTimeout(renderQuestion, 200);
  }
}

// ==============================
// GET CORRECT ANSWER
// ==============================
function getCorrectAnswer(tab,q){
  switch(tab){
    case "flags": return q.name;
    case "currency": return q.name;
    case "capital": return q.capital;
    case "continent": return q.continent;
    case "facts": return q.name;
  }
}

// ==============================
// SESSION COMPLETE
// ==============================
function showSessionComplete(){
  playAgainOverlay.style.display="flex";
  setTimeout(()=>{
    playAgainOverlay.style.display="none";
  },3500);
}

// ==============================
// PLAY AGAIN & CLOSE
// ==============================
playAgainBtn.addEventListener("click", ()=>{ startTab(currentTab); });
closePlayAgainBtn.addEventListener("click", ()=>{ playAgainOverlay.style.display="none"; });

// ==============================
// UPDATE SCORE & LEVEL
// ==============================
function updateScoreLevel(){
  pointsEl.innerText = score;
  if(score >= 200) level = 2;
  if(score >= 300) level = 3;
  if(score >= 400) level = 4;
  if(score >= 500) level = 5;
  levelEl.innerText = level;

  const username = localStorage.getItem("lastUser");
  if(username){
    localStorage.setItem(`${username}_score`, score);
    localStorage.setItem(`${username}_level`, level);
  }

  Object.keys(tabs).forEach(tab=>{
    if(level >= tabUnlockLevel[tab]) tabs[tab].classList.remove("locked");
  });
}

// ==============================
// SHOW MESSAGE
// ==============================
function showMessage(msg,time){
  messageEl.innerText = msg;
  messageEl.classList.add("show");
  setTimeout(()=>{ messageEl.classList.remove("show"); }, time);
}

// ==============================
// UTILS
// ==============================
function shuffleArray(array){
  for(let i=array.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [array[i],array[j]]=[array[j],array[i]];
  }
  return array;
}

function capitalize(str){ return str.charAt(0).toUpperCase() + str.slice(1); }