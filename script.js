const display = document.querySelector("#display");
const hint = document.querySelector("#display-hint");
const keypad = document.querySelector(".keypad");

let currentInput = "0";
let storedValue = null;
let pendingOperator = null;
let shouldStartNewInput = false;
let hasError = false;

function render() {
  display.textContent = currentInput;

  if (pendingOperator !== null && storedValue !== null) {
    hint.textContent = `${formatNumber(storedValue)} ${pendingOperator}`;
  } else if (hasError) {
    hint.textContent = "Perhitungan tidak dapat dilakukan";
  } else {
    hint.textContent = "Siap menghitung";
  }
}

function formatNumber(value) {
  return String(Number(value.toPrecision(10)));
}

function enterDigit(digit) {
  if (hasError || shouldStartNewInput) {
    currentInput = digit;
    shouldStartNewInput = false;
    hasError = false;
    render();
    return;
  }

  if (currentInput === "0") {
    currentInput = digit;
  } else if (currentInput.length < 14) {
    currentInput += digit;
  }

  render();
}

function enterDecimal() {
  if (hasError || shouldStartNewInput) {
    currentInput = "0.";
    shouldStartNewInput = false;
    hasError = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }

  render();
}

function calculate(left, right, operator) {
  switch (operator) {
    case "+":
      return left + right;
    case "−":
      return left - right;
    case "×":
      return left * right;
    case "÷":
      return right === 0 ? null : left / right;
    default:
      return null;
  }
}

function chooseOperator(operator) {
  if (hasError) {
    clearCalculator();
    return;
  }

  const inputValue = Number(currentInput);

  if (pendingOperator !== null && !shouldStartNewInput) {
    const result = calculate(storedValue, inputValue, pendingOperator);
    if (result === null || !Number.isFinite(result)) {
      showError();
      return;
    }
    currentInput = formatNumber(result);
    storedValue = result;
  } else {
    storedValue = inputValue;
  }

  pendingOperator = operator;
  shouldStartNewInput = true;
  render();
}

function showError() {
  currentInput = "Error";
  storedValue = null;
  pendingOperator = null;
  shouldStartNewInput = true;
  hasError = true;
  render();
}

function equals() {
  if (pendingOperator === null || storedValue === null || hasError) {
    return;
  }

  const result = calculate(storedValue, Number(currentInput), pendingOperator);
  if (result === null || !Number.isFinite(result)) {
    showError();
    return;
  }

  currentInput = formatNumber(result);
  storedValue = null;
  pendingOperator = null;
  shouldStartNewInput = true;
  render();
}

function clearCalculator() {
  currentInput = "0";
  storedValue = null;
  pendingOperator = null;
  shouldStartNewInput = false;
  hasError = false;
  render();
}

function deleteDigit() {
  if (hasError) {
    clearCalculator();
    return;
  }

  if (shouldStartNewInput) {
    if (pendingOperator === null) {
      clearCalculator();
      return;
    }

    currentInput = "0";
    shouldStartNewInput = false;
    render();
    return;
  }

  currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : "0";
  if (currentInput === "-") {
    currentInput = "0";
  }
  render();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.digit !== undefined) {
    enterDigit(button.dataset.digit);
  } else if (button.dataset.operator !== undefined) {
    chooseOperator(button.dataset.operator);
  } else {
    switch (button.dataset.action) {
      case "clear":
        clearCalculator();
        break;
      case "delete":
        deleteDigit();
        break;
      case "decimal":
        enterDecimal();
        break;
      case "equals":
        equals();
        break;
      default:
        break;
    }
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    enterDigit(event.key);
  } else if (event.key === "." || event.key === ",") {
    enterDecimal();
  } else if (event.key === "+") {
    chooseOperator("+");
  } else if (event.key === "-") {
    chooseOperator("−");
  } else if (event.key === "*") {
    chooseOperator("×");
  } else if (event.key === "/") {
    event.preventDefault();
    chooseOperator("÷");
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    equals();
  } else if (event.key === "Backspace") {
    deleteDigit();
  } else if (event.key === "Escape") {
    clearCalculator();
  }
});

render();
