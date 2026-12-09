
document.addEventListener("DOMContentLoaded", function () {

    const timerDisplay = document.getElementById("timer-display");
    const startButton = document.getElementById("timer-start");
    const resetButton = document.getElementById("timer-reset");
    const timerMode = document.getElementById("timer-mode");
    const timerStatus = document.getElementById("timer-status");

    if (timerDisplay && startButton && resetButton) {
        const focusTime = 25 * 60;
        const breakTime = 5 * 60;

        let isBreak = false;
        let timeLeft = focusTime;
        let timer = null;

        function showTime() {
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;

            timerDisplay.textContent =
                String(minutes).padStart(2, "0") + ":" +
                String(seconds).padStart(2, "0");

            if (timerMode) {
                timerMode.textContent = isBreak ? "Break time" : "Focus time";
            }
        }

        function stopTimer() {
            clearInterval(timer);
            timer = null;
            startButton.textContent = "Start";
        }

        startButton.addEventListener("click", function () {
            if (timer !== null) {
                stopTimer();

                if (timerStatus) {
                    timerStatus.textContent = "Timer paused.";
                }
                return;
            }

            if (timeLeft <= 0) {
                timeLeft = isBreak ? breakTime : focusTime;
            }

            startButton.textContent = "Pause";

            if (timerStatus) {
                timerStatus.textContent = isBreak
                    ? "Take a short break."
                    : "You are in a focus session.";
            }

            timer = setInterval(function () {
                timeLeft--;
                showTime();

                if (timeLeft <= 0) {
                    stopTimer();

                    if (isBreak) {
                        isBreak = false;
                        timeLeft = focusTime;

                        if (timerStatus) {
                            timerStatus.textContent =
                                "Break complete. You are ready for another focus session.";
                        }
                    } else {
                        isBreak = true;
                        timeLeft = breakTime;

                        if (timerStatus) {
                            timerStatus.textContent =
                                "Focus session complete. Your 5-minute break is ready.";
                        }
                    }

                    showTime();
                }
            }, 1000);
        });

        resetButton.addEventListener("click", function () {
            stopTimer();
            isBreak = false;
            timeLeft = focusTime;
            showTime();

            if (timerStatus) {
                timerStatus.textContent =
                    "Timer reset: 25 minutes focus and 5 minutes break.";
            }
        });

        showTime();
    }


    // My Tasks
    const taskForm = document.getElementById("task-form");
    const taskInput = document.getElementById("task-input");
    const taskList = document.getElementById("task-list");
    const progressFill = document.getElementById("progress-fill");
    const progressText = document.getElementById("progress-text");
    const progressBar = document.getElementById("progress-bar");

    if (taskForm && taskInput && taskList) {
        const taskStorageKey = "focusmate-tasks";
        let tasks = [];

        try {
            const savedTasks = JSON.parse(
                localStorage.getItem(taskStorageKey) || "[]"
            );

            if (Array.isArray(savedTasks)) {
                tasks = savedTasks.filter(function (task) {
                    return task && typeof task.text === "string";
                });
            }
        } catch (error) {
            tasks = [];
        }

        function saveTasks() {
            localStorage.setItem(taskStorageKey, JSON.stringify(tasks));
        }

        function showTasks() {
            taskList.replaceChildren();

            tasks.forEach(function (task, index) {
                const listItem = document.createElement("li");
                const label = document.createElement("label");
                const checkbox = document.createElement("input");
                const taskName = document.createElement("span");
                const removeButton = document.createElement("button");

                label.className = task.done
                    ? "task-label done"
                    : "task-label";

                checkbox.type = "checkbox";
                checkbox.checked = Boolean(task.done);

                checkbox.addEventListener("change", function () {
                    tasks[index].done = checkbox.checked;
                    saveTasks();
                    showTasks();
                });

                taskName.textContent = task.text;
                label.append(checkbox, taskName);

                removeButton.type = "button";
                removeButton.className = "remove-task";
                removeButton.textContent = "Remove";

                removeButton.addEventListener("click", function () {
                    tasks.splice(index, 1);
                    saveTasks();
                    showTasks();
                });

                listItem.append(label, removeButton);
                taskList.append(listItem);
            });

            const completedTasks = tasks.filter(function (task) {
                return task.done;
            }).length;

            const progress = tasks.length
                ? Math.round((completedTasks / tasks.length) * 100)
                : 0;

            if (progressFill) {
                progressFill.style.width = progress + "%";
            }

            if (progressText) {
                progressText.textContent =
                    completedTasks + " of " + tasks.length + " tasks complete";
            }

            if (progressBar) {
                progressBar.setAttribute("aria-valuenow", String(progress));
            }
        }

        taskForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const newTask = taskInput.value.trim();

            if (newTask === "") {
                taskInput.focus();
                return;
            }

            tasks.push({
                text: newTask,
                done: false
            });

            saveTasks();
            taskInput.value = "";
            showTasks();
            taskInput.focus();
        });

        showTasks();
    }


    // Study Goal
    const studyGoal = document.getElementById("study-goal");
    const saveGoalButton = document.getElementById("save-goal");
    const goalStatus = document.getElementById("goal-status");

    if (studyGoal && saveGoalButton) {
        const goalStorageKey = "focusmate-study-goal";
        const savedGoal = localStorage.getItem(goalStorageKey);

        if (savedGoal !== null) {
            studyGoal.value = savedGoal;
        }

        saveGoalButton.addEventListener("click", function () {
            const goalText = studyGoal.value.trim();

            localStorage.setItem(goalStorageKey, goalText);

            if (goalStatus) {
                goalStatus.textContent = goalText
                    ? "Your study goal has been saved in this browser."
                    : "Your goal is currently empty.";
            }
        });
    }


    // Study Sessions
    const saveSessionsButton = document.getElementById("save-sessions");

    if (saveSessionsButton) {
        const sessionTimes = document.querySelectorAll(".session-time");
        const sessionTopics = document.querySelectorAll(".session-topic");
        const sessionStorageKey = "focusmate-study-sessions";
        const sessionsStatus = document.getElementById("sessions-status");

        try {
            const savedSessions = JSON.parse(
                localStorage.getItem(sessionStorageKey) || "null"
            );

            if (Array.isArray(savedSessions)) {
                savedSessions.forEach(function (session, index) {
                    if (sessionTimes[index]) {
                        sessionTimes[index].value = session.time || "";
                    }

                    if (sessionTopics[index]) {
                        sessionTopics[index].value = session.topic || "";
                    }
                });
            }
        } catch (error) {
            // Leave the fields empty if saved data cannot be read.
        }

        saveSessionsButton.addEventListener("click", function () {
            const sessions = [];

            sessionTimes.forEach(function (timeInput, index) {
                sessions.push({
                    time: timeInput.value,
                    topic: sessionTopics[index]
                        ? sessionTopics[index].value.trim()
                        : ""
                });
            });

            localStorage.setItem(
                sessionStorageKey,
                JSON.stringify(sessions)
            );

            if (sessionsStatus) {
                sessionsStatus.textContent =
                    "Your study sessions have been saved in this browser.";
            }
        });
    }

});

