const nameInput = document.getElementById("name");
const startBtn = document.getElementById("startExam");

const questionNumber = document.getElementById("questionNumber");
const questionText = document.getElementById("questionText");
const answersContainer = document.getElementById("answersContainer");

const previousBtn = document.getElementById("prevQuestion");
const nextBtn = document.getElementById("nextQuestion");
const submitBtn = document.getElementById("submitExam");

const timerElement = document.getElementById("time");

const scoreElement = document.getElementById("score");
const percentageElement = document.getElementById("percentage");

let questions = [];
let userAnswers = {};
let currentQuestionIndex = 0;
let timeLeft = 600;
let timerInterval;
let examSubmitted = false;

if (startBtn) {
  startBtn.addEventListener("click", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();

    if (name === "") {
      alert("Please enter your name");
      return;
    }

    sessionStorage.setItem("userName", name);
    window.location.href = "exam.html";
  });
}

function shuffleArray(array) {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

async function loadQuestions() {
  try {
    const response = await fetch("data.json");

    if (!response.ok) {
      throw new Error("Failed to load questions");
    }

    questions = await response.json();

    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("no questions found");
    }

    questions = shuffleArray(questions);
  } catch (error) {
    alert("Unable to load questions!");
    console.error(error);
  }
}

function displayQuestion(index) {
  const question = questions[index];

  questionNumber.textContent = `Question ${index + 1} of ${questions.length}`;

  questionText.textContent = question.question;

  answersContainer.innerHTML = "";

  question.options.forEach(function (option) {
    const label = document.createElement("label");

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "answer";
    radio.value = option;

    if (userAnswers[question.id] === option) {
      radio.checked = true;
    }

    const span = document.createElement("span");
    span.textContent = option;

    label.appendChild(radio);
    label.appendChild(span);

    answersContainer.appendChild(label);
  });

  previousBtn.disabled = index === 0;

  nextBtn.hidden = index === questions.length - 1;
}

if (answersContainer) {
  answersContainer.addEventListener("change", function (event) {
    if (event.target.type === "radio") {
      const question = questions[currentQuestionIndex];

      userAnswers[question.id] = event.target.value;
    }
  });
}

if (nextBtn) {
  nextBtn.addEventListener("click", function () {
    if (currentQuestionIndex < questions.length - 1) {
      currentQuestionIndex++;
      displayQuestion(currentQuestionIndex);
    }
  });
}

if (previousBtn) {
  previousBtn.addEventListener("click", function () {
    if (currentQuestionIndex > 0) {
      currentQuestionIndex--;
      displayQuestion(currentQuestionIndex);
    }
  });
}

function startTimer() {
  timerInterval = setInterval(function () {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerElement.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      submitExam();
      return;
    }

    timeLeft--;
  }, 1000);
}

function calculateScore() {
  let correctAnswers = 0;

  questions.forEach(function (question) {
    if (userAnswers[question.id] === question.correctAnswer) {
      correctAnswers++;
    }
  });

  const totalQuestions = questions.length;

  const percentage = (correctAnswers / totalQuestions) * 100;

  return {
    correctAnswers,
    totalQuestions,
    percentage,
  };
}

function submitExam() {
  if (examSubmitted) {
    return;
  }

  examSubmitted = true;

  clearInterval(timerInterval);

  const result = calculateScore();

  sessionStorage.setItem("score", result.correctAnswers);
  sessionStorage.setItem("totalQuestions", result.totalQuestions);
  sessionStorage.setItem("percentage", result.percentage.toFixed(2));

  window.location.href = "result.html";
}

if (submitBtn) {
  submitBtn.addEventListener("click", submitExam);
}

async function startExam() {
  const userName = sessionStorage.getItem("userName");

  if (!userName) {
    window.location.href = "index.html";
    return;
  }

  await loadQuestions();

  if (questions.length === 0) {
    window.location.href = "index.html";
    return;
  }

  currentQuestionIndex = 0;

  displayQuestion(currentQuestionIndex);

  startTimer();
}

function displayResult() {
  const score = sessionStorage.getItem("score");
  const total = sessionStorage.getItem("totalQuestions");
  const percentage = sessionStorage.getItem("percentage");

  if (score === null || total === null) {
    window.location.href = "index.html";
    return;
  }

  scoreElement.textContent = `${score} / ${total}`;
  percentageElement.textContent = `${percentage}%`;
}

if (questionNumber && questionText && answersContainer) {
  startExam();
}

if (scoreElement && percentageElement) {
  displayResult();
}
