const resultDisplay = document.querySelector("#result");
const expressionDisplay = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");

let displayValue = "0";
let storedValue = null;
let pendingOperator = null;
let replaceDisplay = false;
let lastOperator = null;
let lastOperand = null;
let justEvaluated = false;
let completedExpression = "";

const formatNumber = (value) => {
  if (!Number.isFinite(value)) return "错误";
  const rounded = Number.parseFloat(value.toPrecision(12));
  return String(Object.is(rounded, -0) ? 0 : rounded);
};

function render() {
  resultDisplay.textContent = displayValue;
  expressionDisplay.textContent = pendingOperator
    ? `${formatNumber(storedValue)} ${pendingOperator}`
    : completedExpression;
}

function enterDigit(digit) {
  if (displayValue === "错误" || replaceDisplay || justEvaluated) {
    if (justEvaluated) {
      lastOperator = null;
      lastOperand = null;
      completedExpression = "";
    }
    displayValue = digit;
    replaceDisplay = false;
    justEvaluated = false;
  } else if (displayValue === "0") {
    displayValue = digit;
  } else if (displayValue.replace("-", "").length < 14) {
    displayValue += digit;
  }
}

function enterDecimal() {
  if (displayValue === "错误" || replaceDisplay || justEvaluated) {
    if (justEvaluated) {
      lastOperator = null;
      lastOperand = null;
      completedExpression = "";
    }
    displayValue = "0.";
    replaceDisplay = false;
    justEvaluated = false;
  } else if (!displayValue.includes(".")) {
    displayValue += ".";
  }
}

function calculate(left, operator, right) {
  switch (operator) {
    case "+":
      return left + right;
    case "−":
      return left - right;
    case "×":
      return left * right;
    case "÷":
      return right === 0 ? NaN : left / right;
    default:
      return right;
  }
}

function chooseOperator(operator) {
  if (displayValue === "错误") return;
  completedExpression = "";
  const currentValue = Number(displayValue);

  if (pendingOperator && !replaceDisplay) {
    const intermediate = calculate(storedValue, pendingOperator, currentValue);
    displayValue = formatNumber(intermediate);
    storedValue = intermediate;
  } else if (storedValue === null || justEvaluated) {
    storedValue = currentValue;
  }

  pendingOperator = operator;
  replaceDisplay = true;
  justEvaluated = false;
  lastOperator = null;
  lastOperand = null;
}

function equals() {
  if (displayValue === "错误") return;
  if (pendingOperator) {
    const rightValue = replaceDisplay ? storedValue : Number(displayValue);
    const leftValue = storedValue;
    const operator = pendingOperator;
    const answer = calculate(leftValue, operator, rightValue);
    completedExpression = `${formatNumber(leftValue)} ${operator} ${formatNumber(rightValue)} =`;
    displayValue = formatNumber(answer);
    lastOperator = operator;
    lastOperand = rightValue;
    pendingOperator = null;
    storedValue = null;
    replaceDisplay = true;
    justEvaluated = true;
    return;
  }

  if (lastOperator && lastOperand !== null) {
    const leftValue = Number(displayValue);
    const answer = calculate(leftValue, lastOperator, lastOperand);
    completedExpression = `${formatNumber(leftValue)} ${lastOperator} ${formatNumber(lastOperand)} =`;
    displayValue = formatNumber(answer);
    replaceDisplay = true;
    justEvaluated = true;
    return;
  }
}

function performAction(action) {
  if (action === "clear") {
    displayValue = "0";
    storedValue = null;
    pendingOperator = null;
    replaceDisplay = false;
    lastOperator = null;
    lastOperand = null;
    justEvaluated = false;
    completedExpression = "";
  } else if (action === "sign" && displayValue !== "错误") {
    displayValue = formatNumber(-Number(displayValue));
  } else if (action === "percent" && displayValue !== "错误") {
    displayValue = formatNumber(Number(displayValue) / 100);
  } else if (action === "decimal") {
    enterDecimal();
  } else if (action === "equals") {
    equals();
  } else if (action === "backspace" && displayValue !== "错误") {
    if (replaceDisplay || justEvaluated) {
      displayValue = "0";
      replaceDisplay = false;
      justEvaluated = false;
    } else {
      displayValue = displayValue.length <= 1 || (displayValue.length === 2 && displayValue.startsWith("-"))
        ? "0"
        : displayValue.slice(0, -1);
    }
  }
  render();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.digit !== undefined) {
    enterDigit(button.dataset.digit);
    render();
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
    render();
  } else {
    performAction(button.dataset.action);
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    enterDigit(event.key);
  } else if (event.key === "." || event.key === ",") {
    enterDecimal();
  } else if (event.key === "+" || event.key === "-") {
    chooseOperator(event.key === "-" ? "−" : "+");
  } else if (event.key === "*" || event.key.toLowerCase() === "x") {
    chooseOperator("×");
  } else if (event.key === "/") {
    chooseOperator("÷");
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    equals();
  } else if (event.key === "Escape") {
    performAction("clear");
    return;
  } else if (event.key === "Backspace") {
    performAction("backspace");
    return;
  } else if (event.key === "%") {
    performAction("percent");
  } else {
    return;
  }
  render();
});

render();
