const slides = [...document.querySelectorAll(".slide")];
const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");
const timerText = document.getElementById("timerText");
const ringProgress = document.getElementById("ringProgress");
const timerButton = document.getElementById("timerButton");
const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const RING_LENGTH = 175.93;
let currentSlide = 0;
let secondsLeft = 10;
let intervalId = null;
let isPaused = false;

function setTimer(seconds) {
  secondsLeft = seconds;
  timerText.textContent = seconds;
  ringProgress.style.strokeDashoffset = RING_LENGTH * (1 - seconds / 10);
}

function stopTimer() {
  if (intervalId) clearInterval(intervalId);
  intervalId = null;
  isPaused = false;
  timerButton.setAttribute("aria-label", "Pause countdown");
}

function startPuzzleTimer() {
  stopTimer();
  setTimer(10);

  intervalId = setInterval(() => {
    if (isPaused) return;
    secondsLeft -= 1;
    setTimer(Math.max(secondsLeft, 0));

    if (secondsLeft <= 0) {
      stopTimer();
      revealAnswer();
    }
  }, 1000);
}

function revealAnswer() {
  const slide = slides[currentSlide];
  if (!slide?.dataset.kind || slide.dataset.kind !== "puzzle") return;
  const answer = slide.querySelector(".answer");
  if (answer) answer.hidden = false;
  timerText.textContent = "✓";
  ringProgress.style.strokeDashoffset = RING_LENGTH;
}

function showSlide(index) {
  currentSlide = Math.max(0, Math.min(index, slides.length - 1));
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === currentSlide);
  });

  progressFill.style.width = `${((currentSlide + 1) / slides.length) * 100}%`;
  progressLabel.textContent = `${currentSlide + 1} / ${slides.length}`;
  previousButton.disabled = currentSlide === 0;
  nextButton.disabled = currentSlide === slides.length - 1;

  stopTimer();
  const current = slides[currentSlide];

  if (current.dataset.kind === "puzzle") {
    current.querySelector(".answer").hidden = true;
    startPuzzleTimer();
  } else if (current.dataset.kind === "intro") {
    setTimer(10);
  } else {
    setTimer(10);
  }
}

previousButton.addEventListener("click", () => showSlide(currentSlide - 1));
nextButton.addEventListener("click", () => showSlide(currentSlide + 1));
startButton.addEventListener("click", () => showSlide(1));
restartButton.addEventListener("click", () => showSlide(0));

timerButton.addEventListener("click", () => {
  if (!slides[currentSlide].classList.contains("is-active")) return;
  if (!slides[currentSlide].dataset.kind || slides[currentSlide].dataset.kind !== "puzzle") return;

  if (secondsLeft === 0) {
    revealAnswer();
    return;
  }

  if (!intervalId) {
    startPuzzleTimer();
  } else {
    isPaused = !isPaused;
    timerButton.setAttribute("aria-label", isPaused ? "Resume countdown" : "Pause countdown");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" && currentSlide < slides.length - 1) showSlide(currentSlide + 1);
  if (event.key === "ArrowLeft" && currentSlide > 0) showSlide(currentSlide - 1);
  if (event.key === " " && slides[currentSlide].dataset.kind === "puzzle") {
    event.preventDefault();
    timerButton.click();
  }
});

showSlide(0);
