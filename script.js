const expression = document.getElementById("expression");
const result = document.getElementById("result");
const history = document.getElementById("history");
const themeBtn = document.getElementById("themeBtn");
const clearBtn = document.getElementById("clearBtn");
const scientificToggle = document.getElementById("scientificToggle");
const scientificPanel = document.getElementById("scientificPanel");

let memory = 0;
let historyList = [];

const buttons = document.querySelectorAll(".buttons button, .scientific button");

buttons.forEach((button) => {
    button.addEventListener("click", () => {
        handleButton(button.textContent.trim());
    });
});

function handleButton(value) {
    switch (value) {
        case "=":
            calculate();
            break;
        case "\u232B":
            backspace();
            break;
        case "AC":
            clearDisplay();
            break;
        case "sin":
            appendValue("sin(");
            break;
        case "cos":
            appendValue("cos(");
            break;
        case "tan":
            appendValue("tan(");
            break;
        case "log":
            appendValue("log10(");
            break;
        case "ln":
            appendValue("log(");
            break;
        case "\u221A":
            appendValue("sqrt(");
            break;
        case "\u03C0":
            appendValue("pi");
            break;
        case "e":
            appendValue("e");
            break;
        case "x\u00B2":
            appendValue("^2");
            break;
        case "x\u02B8":
            appendValue("^");
            break;
        case "!":
            appendValue("!");
            break;
        case "1/x":
            expression.value = `1/(${expression.value || ""})`;
            break;
        default:
            appendValue(value);
    }
}

function appendValue(value) {
    const map = {
        "\u00D7": "*",
        "\u00F7": "/",
        "\u2212": "-",
    };

    expression.value += map[value] || value;
}

function backspace() {
    expression.value = expression.value.slice(0, -1);
}

function clearDisplay() {
    expression.value = "";
    result.value = "";
}

function calculate() {
    if (!expression.value.trim()) {
        result.value = "0";
        return;
    }

    try {
        const answer = math.evaluate(expression.value);
        const formattedAnswer = Number.isFinite(answer)
            ? math.format(answer, { precision: 14 })
            : String(answer);

        result.value = formattedAnswer;
        saveHistory(expression.value, formattedAnswer);
    } catch (error) {
        result.value = "Error";
    }
}

function saveHistory(exp, res) {
    historyList.unshift({ exp, res });
    if (historyList.length > 10) {
        historyList.pop();
    }
    renderHistory();
}

function renderHistory() {
    history.innerHTML = "";

    historyList.forEach((item) => {
        const div = document.createElement("div");
        div.className = "history-item";
        div.innerHTML = `${item.exp}<br><strong>${item.res}</strong>`;
        div.addEventListener("click", () => {
            expression.value = item.exp;
            result.value = item.res;
        });
        history.appendChild(div);
    });
}

function updateTheme(theme) {
    const isLight = theme === "light";
    document.body.classList.toggle("light", isLight);
    themeBtn.textContent = isLight ? "\u2600\uFE0F" : "\u263E";
    localStorage.setItem("calc-theme", isLight ? "light" : "dark");
}

themeBtn.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("light") ? "dark" : "light";
    updateTheme(nextTheme);
});

scientificToggle.addEventListener("click", () => {
    scientificPanel.classList.toggle("open");
    const isOpen = scientificPanel.classList.contains("open");
    scientificToggle.textContent = isOpen ? "Hide" : "Sci";
});

clearBtn.addEventListener("click", clearDisplay);

document.getElementById("mc").addEventListener("click", () => {
    memory = 0;
});

document.getElementById("mr").addEventListener("click", () => {
    expression.value += memory;
});

document.getElementById("mplus").addEventListener("click", () => {
    if (result.value && result.value !== "Error") {
        memory += Number(result.value);
    }
});

document.getElementById("mminus").addEventListener("click", () => {
    if (result.value && result.value !== "Error") {
        memory -= Number(result.value);
    }
});

document.addEventListener("keydown", (event) => {
    const key = event.key;
    const allowedKeys = /[0-9+\-*/().%]/;

    if (allowedKeys.test(key)) {
        event.preventDefault();
        appendValue(key);
    } else if (key === "Enter") {
        event.preventDefault();
        calculate();
    } else if (key === "Backspace") {
        event.preventDefault();
        backspace();
    } else if (key === "Escape") {
        event.preventDefault();
        clearDisplay();
    }
});

result.addEventListener("click", async () => {
    if (!result.value || result.value === "Error") {
        return;
    }

    const currentResult = result.value;

    try {
        await navigator.clipboard.writeText(currentResult);
        result.value = "Copied";
        window.setTimeout(() => {
            result.value = currentResult;
        }, 700);
    } catch (error) {
        result.value = "Copy failed";
    }
});

updateTheme(localStorage.getItem("calc-theme") || "dark");
result.value = "0";
