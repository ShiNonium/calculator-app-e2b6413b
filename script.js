const result = document.getElementById("result");
const expression = document.getElementById("expression");

let current = "0";
let previous = null;
let operation = null;
let resetCurrent = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Ошибка";

  const text = Number(value.toPrecision(12)).toString();
  return text.length > 12 ? value.toExponential(6) : text;
}

function updateDisplay() {
  result.textContent = current;
  if (previous !== null && operation) {
    const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };
    expression.textContent = `${previous} ${symbols[operation]}`;
  } else {
    expression.textContent = "";
  }
}

function inputNumber(number) {
  if (resetCurrent || current === "Ошибка") {
    current = number;
    resetCurrent = false;
  } else {
    current = current === "0" ? number : current + number;
  }
  updateDisplay();
}

function calculate() {
  if (operation === null || previous === null) return null;

  const a = Number(previous);
  const b = Number(current);
  switch (operation) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? NaN : a / b;
  }
}

function chooseOperation(nextOperation) {
  if (current === "Ошибка") return;

  if (operation && !resetCurrent) {
    const value = calculate();
    if (value === null) return;
    current = formatNumber(value);
  }

  previous = current;
  operation = nextOperation;
  resetCurrent = true;
  updateDisplay();
}

function equals() {
  if (!operation || previous === null) return;

  const value = calculate();
  expression.textContent = `${previous} ${({ "+": "+", "-": "−", "*": "×", "/": "÷" })[operation]} ${current} =`;
  current = formatNumber(value);
  previous = null;
  operation = null;
  resetCurrent = true;
  result.textContent = current;
}

document.querySelectorAll("[data-number]").forEach((button) => {
  button.addEventListener("click", () => inputNumber(button.dataset.number));
});

document.querySelectorAll("[data-operation]").forEach((button) => {
  button.addEventListener("click", () => chooseOperation(button.dataset.operation));
});

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    switch (button.dataset.action) {
      case "clear":
        current = "0";
        previous = null;
        operation = null;
        resetCurrent = false;
        updateDisplay();
        break;
      case "decimal":
        if (resetCurrent || current === "Ошибка") {
          current = "0";
          resetCurrent = false;
        }
        if (!current.includes(".")) {
          current += ".";
          updateDisplay();
        }
        break;
      case "sign":
        if (current !== "0" && current !== "Ошибка") {
          current = current.startsWith("-") ? current.slice(1) : "-" + current;
          updateDisplay();
        }
        break;
      case "percent":
        if (current !== "Ошибка") {
          current = formatNumber(Number(current) / 100);
          updateDisplay();
        }
        break;
      case "equals":
        equals();
        break;
    }
  });
});

window.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) inputNumber(event.key);
  if (event.key === ".") document.querySelector('[data-action="decimal"]').click();
  if (["+", "-", "*", "/"].includes(event.key)) chooseOperation(event.key);
  if (event.key === "Enter" || event.key === "=") equals();
  if (event.key === "Escape") document.querySelector('[data-action="clear"]').click();
  if (event.key === "Backspace") {
    if (!resetCurrent && current !== "0" && current !== "Ошибка") {
      current = current.length === 1 ? "0" : current.slice(0, -1);
      updateDisplay();
    }
  }
});
