document.addEventListener("DOMContentLoaded", () => {
  const display = document.getElementById("timer-display");
  const start = document.getElementById("timer-start");
  const reset = document.getElementById("timer-reset");
  const mode = document.getElementById("timer-mode");
  const status = document.getElementById("timer-status");

  if (display && start && reset) {
    const focusSeconds = 25 * 60;
    const breakSeconds = 5 * 60;
    let isBreak = false;
    let remaining = focusSeconds;
    let interval = null;

    const render = () => {
      display.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
      if (mode) mode.textContent = isBreak ? "Break time" : "Focus time";
    };
    const stop = () => {
      if (interval !== null) clearInterval(interval);
      interval = null;
      start.textContent = "Start";
    };
    start.addEventListener("click", () => {
      if (interval !== null) { stop(); if(status) status.textContent = "Timer paused."; return; }
      if (remaining <= 0) remaining = isBreak ? breakSeconds : focusSeconds;
      start.textContent = "Pause";
      if(status) status.textContent = isBreak ? "Take a short break." : "You are in a focus session.";
      interval = setInterval(() => {
        remaining -= 1;
        render();
        if (remaining <= 0) {
          stop();
          if (!isBreak) {
            isBreak = true; remaining = breakSeconds; render();
            if(status) status.textContent = "Focus session complete. Your 5-minute break is ready.";
          } else {
            isBreak = false; remaining = focusSeconds; render();
            if(status) status.textContent = "Break complete. You are ready for another focus session.";
          }
        }
      }, 1000);
    });
    reset.addEventListener("click", () => {
      stop(); isBreak = false; remaining = focusSeconds; render();
      if(status) status.textContent = "Timer reset: 25 minutes focus · 5 minutes break.";
    });
    render();
  }

  // Task list, saved in this browser.
  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const taskList = document.getElementById("task-list");
  const progressFill = document.getElementById("progress-fill");
  const progressText = document.getElementById("progress-text");
  const progressBar = document.getElementById("progress-bar");
  if (taskForm && taskInput && taskList) {
    const key = "focusmate-tasks";
    let tasks = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(parsed)) tasks = parsed.filter(t => t && typeof t.text === "string");
    } catch { tasks = []; }
    const save = () => localStorage.setItem(key, JSON.stringify(tasks));
    const render = () => {
      taskList.replaceChildren();
      tasks.forEach((task, index) => {
        const li = document.createElement("li");
        const label = document.createElement("label");
        label.className = `task-label${task.done ? " done" : ""}`;
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox"; checkbox.checked = Boolean(task.done);
        checkbox.setAttribute("aria-label", `Mark ${task.text} complete`);
        checkbox.addEventListener("change", () => { tasks[index].done = checkbox.checked; save(); render(); });
        const span = document.createElement("span"); span.textContent = task.text;
        label.append(checkbox, span);
        const remove = document.createElement("button");
        remove.type = "button"; remove.className = "remove-task"; remove.textContent = "Remove";
        remove.setAttribute("aria-label", `Remove ${task.text}`);
        remove.addEventListener("click", () => { tasks.splice(index, 1); save(); render(); });
        li.append(label, remove); taskList.append(li);
      });
      const done = tasks.filter(t => t.done).length;
      const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
      if (progressFill) progressFill.style.width = `${percent}%`;
      if (progressText) progressText.textContent = `${done} of ${tasks.length} tasks complete`;
      if (progressBar) progressBar.setAttribute("aria-valuenow", String(percent));
    };
    taskForm.addEventListener("submit", event => {
      event.preventDefault();
      const value = taskInput.value.trim();
      if (!value) { taskInput.focus(); return; }
      tasks.push({text:value, done:false}); save(); taskInput.value = ""; render(); taskInput.focus();
    });
    render();
  }

  // Study goal and study sessions.
  const goal = document.getElementById("study-goal");
  const saveGoal = document.getElementById("save-goal");
  const goalStatus = document.getElementById("goal-status");
  if (goal && saveGoal) {
    const saved = localStorage.getItem("focusmate-study-goal");
    if (saved !== null) goal.value = saved;
    saveGoal.addEventListener("click", () => {
      localStorage.setItem("focusmate-study-goal", goal.value.trim());
      if (goalStatus) goalStatus.textContent = goal.value.trim() ? "Your study goal has been saved in this browser." : "Your goal is currently empty.";
    });
  }
  const saveSessions = document.getElementById("save-sessions");
  if (saveSessions) {
    const times = [...document.querySelectorAll(".session-time")];
    const topics = [...document.querySelectorAll(".session-topic")];
    const key = "focusmate-study-sessions";
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (Array.isArray(saved)) saved.forEach((item, i) => {
        if(times[i]) times[i].value = item.time || "";
        if(topics[i]) topics[i].value = item.topic || "";
      });
    } catch {}
    saveSessions.addEventListener("click", () => {
      localStorage.setItem(key, JSON.stringify(times.map((input, i) => ({time:input.value, topic:topics[i] ? topics[i].value.trim() : ""}))));
      const message = document.getElementById("sessions-status");
      if(message) message.textContent = "Your study sessions have been saved in this browser.";
    });
  }
});
