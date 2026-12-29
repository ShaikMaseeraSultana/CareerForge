const seed = [
  { id: 1, title: "Two Sum", difficulty: "Easy", done: true },
  { id: 2, title: "Valid Parentheses", difficulty: "Easy", done: false },
  { id: 3, title: "Best Time to Buy and Sell Stock", difficulty: "Easy", done: false },
  { id: 4, title: "Longest Substring Without Repeating Characters", difficulty: "Medium", done: false },
  { id: 5, title: "Binary Tree Level Order Traversal", difficulty: "Medium", done: false },
];

const qs = [
  {
    q: "A number is increased by 20% and then decreased by 20%. What is the net change?",
    a: ["No change", "4% decrease", "4% increase", "2% decrease"],
    c: 1,
    e: "100 becomes 120, then 96: a net 4% decrease.",
  },
  {
    q: "5 workers complete a task in 12 days. How many days will 10 workers take?",
    a: ["3 days", "5 days", "6 days", "8 days"],
    c: 2,
    e: "Total work is 60 worker-days; 60 ÷ 10 = 6 days.",
  },
  {
    q: "Find the next number: 3, 6, 12, 24, __",
    a: ["36", "42", "48", "54"],
    c: 2,
    e: "Each term is multiplied by 2. The answer is 48.",
  },
  {
    q: "The average of 8, 12, 16 and 20 is:",
    a: ["12", "14", "15", "16"],
    c: 1,
    e: "The sum is 56; 56 ÷ 4 = 14.",
  },
  {
    q: "A shop gives a 10% discount on ₹800. What is the selling price?",
    a: ["₹700", "₹710", "₹720", "₹740"],
    c: 2,
    e: "10% of ₹800 is ₹80; selling price is ₹720.",
  },
];

const checklist = [
  "Explain your introduction in 60 seconds",
  "Revise OOP concepts with examples",
  "Prepare two project explanations",
  "Practice strengths and challenge questions",
  "Ask the interviewer one thoughtful question",
];

let tasks = JSON.parse(localStorage.getItem("cf_tasks") || "null") || seed;
let checked = JSON.parse(localStorage.getItem("cf_checks") || "[]");
let qi = 0;
let answered = false;
let score = 0;
let best = +(localStorage.getItem("cf_best") || 0);

const $ = (id) => document.getElementById(id);

$("today").textContent = new Date().toLocaleDateString(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric",
});
$("greeting").textContent = `Good ${
  new Date().getHours() < 12
    ? "morning"
    : new Date().getHours() < 17
      ? "afternoon"
      : "evening"
}. Keep building.`;

function stats() {
  const n = tasks.filter((t) => t.done).length;
  $("completed").textContent = n;
  $("total").textContent = tasks.length + " total tasks";
  $("rate").textContent =
    (tasks.length ? Math.round((n / tasks.length) * 100) : 0) + "%";
  $("score").textContent = best ? best + "/5" : "—";
  $("ready").textContent = checked.length + "/5";
  $("progress").textContent =
    Math.round((checked.length / 5) * 100) + "% complete";
}

function renderTasks() {
  $("tasks").replaceChildren();
  tasks.forEach((t) => {
    const row = document.createElement("div");
    row.className = "task-row" + (t.done ? " done" : "");

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = t.done;
    cb.addEventListener("change", () => {
      t.done = cb.checked;
      save();
    });

    const title = document.createElement("span");
    title.textContent = t.title;

    const level = document.createElement("small");
    level.className = "level " + t.difficulty;
    level.textContent = t.difficulty;

    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "×";
    del.setAttribute("aria-label", "Delete task");
    del.onclick = () => {
      tasks = tasks.filter((x) => x.id !== t.id);
      save();
    };

    row.append(cb, title, level, del);
    $("tasks").append(row);
  });
}

function save() {
  localStorage.setItem("cf_tasks", JSON.stringify(tasks));
  renderTasks();
  stats();
}

$("taskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = $("taskInput").value.trim();
  if (!title) return;
  tasks.unshift({
    id: Date.now(),
    title,
    difficulty: $("difficulty").value,
    done: false,
  });
  $("taskInput").value = "";
  save();
});

$("reset").onclick = () => {
  tasks = seed.map((x) => ({ ...x }));
  save();
};

function renderQ() {
  answered = false;
  const q = qs[qi];
  $("qcount").textContent =
    String(qi + 1).padStart(2, "0") + " / 05";
  $("question").textContent = q.q;
  $("answers").replaceChildren();
  $("feedback").textContent = "Choose an answer to check yourself.";
  $("next").disabled = true;
  $("next").textContent = qi === 4 ? "Finish quiz" : "Next →";

  q.a.forEach((a, i) => {
    const b = document.createElement("button");
    b.textContent = String.fromCharCode(65 + i) + ". " + a;
    b.onclick = () => choose(i, b);
    $("answers").append(b);
  });
}

function choose(i, btn) {
  if (answered) return;
  answered = true;
  const q = qs[qi];

  [...$("answers").children].forEach((b, j) => {
    b.disabled = true;
    if (j === q.c) b.classList.add("correct");
  });

  if (i === q.c) {
    score++;
  } else {
    btn.classList.add("wrong");
  }

  $("feedback").textContent =
    (i === q.c ? "Correct! " : "Review: ") + q.e;
  $("next").disabled = false;
}

$("next").onclick = () => {
  if (qi < 4) {
    qi++;
    renderQ();
  } else {
    best = Math.max(best, score);
    localStorage.setItem("cf_best", best);
    $("question").textContent = `You scored ${score} out of 5.`;
    $("answers").replaceChildren();
    $("feedback").textContent = "Review the explanations and try again.";
    $("next").textContent = "Try again";
    $("next").onclick = () => {
      qi = 0;
      score = 0;
      $("next").onclick = nextQuestion;
      renderQ();
    };
    stats();
  }
};

function nextQuestion() {
  if (qi < 4) {
    qi++;
    renderQ();
  } else {
    $("next").click();
  }
}

function renderChecks() {
  $("checks").replaceChildren();
  checklist.forEach((s, i) => {
    const label = document.createElement("label");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = checked.includes(i);
    cb.onchange = () => {
      checked = cb.checked
        ? [...checked, i]
        : checked.filter((x) => x !== i);
      localStorage.setItem("cf_checks", JSON.stringify(checked));
      stats();
    };
    label.append(cb, document.createTextNode(s));
    $("checks").append(label);
  });
}

renderTasks();
renderChecks();
stats();
renderQ();
