const configContainer = document.querySelector(".config-container");
const quizContainer = document.querySelector(".quiz-container");
const answerOptions = document.querySelector(".answer-options");
const nextQuestionBtn = document.querySelector(".next-question-btn");
const questionStatus = document.querySelector(".question-status");
const timerDisplay = document.querySelector(".time-duration");
const resultContainer = document.querySelector(".result-container");
const userNameInput = configContainer.querySelector(".user-name");

// quiz state variables
const QUESTION_TIME_LIMIT = 15; // 15 sec per question
let currentTime = QUESTION_TIME_LIMIT; 
let timer = null;
let quizCategory = "Programming";
let numberOfQuestions = 5;
let currentQuestion = null;
const questionsIndexHistory = [];
let correctAnswerCount = 0;
let userName = "";

// show results
const showQuizResult = () => {
  quizContainer.style.display = "none";
  resultContainer.style.display = "block";

  const resultText = `Hello ${userName}, you answered <b>${correctAnswerCount}</b> out of <b>${numberOfQuestions}</b> questions correctly. Great effort!`;
  document.querySelector(".result-message").innerHTML = resultText;
};

// reset & start the timer for each question
const startTimer = () => {
  clearInterval(timer);
  currentTime = QUESTION_TIME_LIMIT;
  timerDisplay.textContent = `${currentTime}s`;

  timer = setInterval(() => {
    currentTime--;
    timerDisplay.textContent = `${currentTime}s`;

    if (currentTime <= 0) {
      clearInterval(timer);
      highlightCorrectAnswer();
      nextQuestionBtn.style.visibility = "visible";
      answerOptions.querySelectorAll(".answer-option").forEach(option => option.style.pointerEvents = "none");
    }
  }, 1000);
};

// get random question
const getRandomQuestion = () => {
  const categoryQuestions = questions.find(
    cat => cat.category.toLowerCase() === quizCategory.toLowerCase()
  ).questions || [];

  if (questionsIndexHistory.length >= Math.min(categoryQuestions.length, numberOfQuestions)) {
    return showQuizResult();
  }

  const availableQuestions = categoryQuestions.filter(
    (_, index) => !questionsIndexHistory.includes(index)
  );
  const randomQuestion = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
  questionsIndexHistory.push(categoryQuestions.indexOf(randomQuestion));
  return randomQuestion;
};

// highlight correct answer
const highlightCorrectAnswer = () => {
  const correctOption = answerOptions.querySelectorAll(".answer-option")[currentQuestion.correctAnswer];
  correctOption.classList.add("correct");
  const iconHTML = `<span class="material-symbols-outlined">check_circle</span>`;
  correctOption.insertAdjacentHTML("beforeend", iconHTML);
};

// handle answer click
const handleAnswer = (option, answerIndex) => {
  clearInterval(timer);
  const isCorrect = currentQuestion.correctAnswer === answerIndex;
  option.classList.add(isCorrect ? 'correct' : 'incorrect');
  if (!isCorrect) highlightCorrectAnswer(); else correctAnswerCount++;

  const iconHTML = `<span class="material-symbols-outlined">${isCorrect ? 'check_circle' : 'cancel'}</span>`;
  option.insertAdjacentHTML("beforeend", iconHTML);

  answerOptions.querySelectorAll(".answer-option").forEach(option => option.style.pointerEvents = "none");
  nextQuestionBtn.style.visibility = "visible";
};

// render question
const renderQuestion = () => {
  currentQuestion = getRandomQuestion();
  if (!currentQuestion) return;

  answerOptions.innerHTML = "";
  nextQuestionBtn.style.visibility = "hidden";
  document.querySelector(".question-text").textContent = currentQuestion.question;
  questionStatus.innerHTML = `<b>${questionsIndexHistory.length}</b> of <b>${numberOfQuestions}</b> Questions`;

  currentQuestion.options.forEach((option, index) => {
    const li = document.createElement("li");
    li.classList.add("answer-option");
    li.textContent = option;
    answerOptions.appendChild(li);
    li.addEventListener("click", () => handleAnswer(li, index));
  });

  startTimer();
};

// start quiz
const startQuiz = () => {
  userName = userNameInput.value.trim();
  if (!userName) {
    alert("Please enter your name to start the quiz!");
    return;
  }

  const activeCategory = configContainer.querySelector(".category-option.active");
  const activeQuestions = configContainer.querySelector(".question-option.active");

  quizCategory = activeCategory ? activeCategory.textContent : "Programming";
  numberOfQuestions = activeQuestions ? parseInt(activeQuestions.textContent) : 5;

  configContainer.style.display = "none";
  quizContainer.style.display = "block";

  renderQuestion();
};

// reset quiz
const resetQuiz = () => {
  clearInterval(timer);
  correctAnswerCount = 0;
  questionsIndexHistory.length = 0;
  userNameInput.value = "";
  configContainer.style.display = "block";
  resultContainer.style.display = "none";
};

// option selection styling
document.querySelectorAll(".category-option, .question-option").forEach(option => {
  option.addEventListener("click", () => {
    const active = option.parentNode.querySelector(".active");
    if (active) active.classList.remove("active");
    option.classList.add("active");
  });
});

// event listeners
nextQuestionBtn.addEventListener("click", renderQuestion);
document.querySelector(".try-again-btn").addEventListener("click", resetQuiz);
document.querySelector(".start-quiz-btn").addEventListener("click", startQuiz);
