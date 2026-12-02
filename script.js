
// ==========================================
// STUDYSPHERE - MAIN JAVASCRIPT
// ==========================================


// ===== 1. LOCAL STORAGE =====

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let schedules = JSON.parse(localStorage.getItem("schedules")) || [];
let subjects = JSON.parse(localStorage.getItem("subjects")) || [];
let notes = JSON.parse(localStorage.getItem("notes")) || [];
let focusSessions = Number(localStorage.getItem("focusSessions")) || 0;
let studyDays = JSON.parse(localStorage.getItem("studyDays")) || [];

function saveData() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("schedules", JSON.stringify(schedules));
    localStorage.setItem("subjects", JSON.stringify(subjects));
    localStorage.setItem("notes", JSON.stringify(notes));
    localStorage.setItem("focusSessions", focusSessions);
    localStorage.setItem("studyDays", JSON.stringify(studyDays));
}


// ===== 2. DATE =====

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });


// ===== 3. PAGE NAVIGATION =====

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");

navLinks.forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const pageName = this.dataset.page;

        navLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");

        pages.forEach(page => page.classList.remove("active"));

        document.getElementById(pageName).classList.add("active");

        pageTitle.textContent = this.textContent.trim().replace(/^[^\s]+\s/, "");

    });

});


// ===== 4. DASHBOARD STATISTICS =====

function updateDashboard() {

    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    document.getElementById("totalTasks").textContent = tasks.length;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("focusSessions").textContent = focusSessions;

    const recentTasks = document.getElementById("recentTasks");

    recentTasks.innerHTML = "";

    if (tasks.length === 0) {

        recentTasks.innerHTML =
            '<p class="empty-message">No tasks yet. Add your first task! ✨</p>';

        return;
    }

    tasks.slice(-4).reverse().forEach(task => {

        const item = document.createElement("div");
        item.className = "task-item";

        const name = document.createElement("span");
        name.className = "task-name";

        if (task.completed) {
            name.classList.add("completed");
        }

        name.textContent = task.title;

        const status = document.createElement("span");
        status.className = "priority";
        status.textContent = task.completed ? "Completed" : task.priority;

        item.append(name, status);

        recentTasks.appendChild(item);

    });

}


// ===== 5. STUDY STREAK =====

// Get today's date in YYYY-MM-DD format

function getTodayKey() {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// Record study activity

function recordStudyDay() {

    const today = getTodayKey();

    if (!studyDays.includes(today)) {

        studyDays.push(today);

        saveData();

    }

    updateStreak();

}


// Calculate consecutive study days

function calculateStreak() {

    const recordedDays = new Set(studyDays);

    const today = new Date();
    const todayKey = getTodayKey();

    // If no activity today, check from yesterday

    if (!recordedDays.has(todayKey)) {

        today.setDate(today.getDate() - 1);

    }

    let streak = 0;

    while (true) {

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        const dateKey = `${year}-${month}-${day}`;

        if (!recordedDays.has(dateKey)) {
            break;
        }

        streak++;

        today.setDate(today.getDate() - 1);

    }

    return streak;

}


// Display streak

function updateStreak() {

    const streak = calculateStreak();

    document.getElementById("studyStreak").textContent = streak;

    const message = document.getElementById("streakMessage");

    if (streak === 0) {

        message.textContent =
            "Complete a task or focus session to start your streak.";

    } else if (streak === 1) {

        message.textContent =
            "Great start! Come back tomorrow to keep it going. ✨";

    } else {

        message.textContent =
            "Amazing consistency! Keep your learning streak alive. 💜";

    }

}


// ===== 6. TASK MANAGER =====

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");
const taskFilter = document.getElementById("taskFilter");


// Add task

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    tasks.push({

        id: Date.now(),
        title: title,
        priority: taskPriority.value,
        date: taskDate.value,
        completed: false

    });

    saveData();

    renderTasks();
    updateDashboard();

    taskForm.reset();

});


// Display tasks

function renderTasks() {

    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (taskFilter.value === "pending") {

        filteredTasks = tasks.filter(task => !task.completed);

    }

    if (taskFilter.value === "completed") {

        filteredTasks = tasks.filter(task => task.completed);

    }

    if (filteredTasks.length === 0) {

        taskList.innerHTML =
            '<p class="empty-message">No tasks found! 🌸</p>';

        return;

    }

    filteredTasks.forEach(task => {

        const item = document.createElement("div");
        item.className = "task-item";

        const left = document.createElement("div");
        left.className = "task-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        // Complete task

        checkbox.addEventListener("change", function() {

            task.completed = this.checked;

            if (task.completed) {
                recordStudyDay();
            }

            saveData();

            renderTasks();
            updateDashboard();

        });


        const details = document.createElement("div");

        const name = document.createElement("div");
        name.className = "task-name";

        if (task.completed) {
            name.classList.add("completed");
        }

        name.textContent = task.title;

        const extra = document.createElement("div");
        extra.className = "task-details";

        const priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority + " Priority";

        extra.appendChild(priority);

        if (task.date) {

            const date = document.createElement("span");
            date.textContent = task.date;

            extra.appendChild(date);

        }

        details.append(name, extra);

        left.append(checkbox, details);


        // Delete task

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "🗑";

        deleteButton.addEventListener("click", function() {

            tasks = tasks.filter(item => item.id !== task.id);

            saveData();

            renderTasks();
            updateDashboard();

        });

        item.append(left, deleteButton);

        taskList.appendChild(item);

    });

}

taskFilter.addEventListener("change", renderTasks);


// ===== 7. TIMETABLE =====

const scheduleForm = document.getElementById("scheduleForm");
const scheduleList = document.getElementById("scheduleList");


// Add schedule

scheduleForm.addEventListener("submit", function(event) {

    event.preventDefault();

    schedules.push({

        id: Date.now(),
        subject: document.getElementById("subjectInput").value.trim(),
        day: document.getElementById("dayInput").value,
        time: document.getElementById("timeInput").value

    });

    saveData();

    renderSchedules();

    scheduleForm.reset();

});


// Display schedule

function renderSchedules() {

    scheduleList.innerHTML = "";

    if (schedules.length === 0) {

        scheduleList.innerHTML =
            '<p class="empty-message">Your timetable is waiting! 🌷</p>';

        return;

    }

    const days = [
        "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday", "Sunday"
    ];

    const sortedSchedules = [...schedules].sort((a, b) => {

        const dayDifference = days.indexOf(a.day) - days.indexOf(b.day);

        return dayDifference || a.time.localeCompare(b.time);

    });


    sortedSchedules.forEach(schedule => {

        const item = document.createElement("div");
        item.className = "schedule-item";

        const details = document.createElement("div");

        const subject = document.createElement("strong");
        subject.textContent = schedule.subject;

        const day = document.createElement("div");
        day.className = "schedule-day";
        day.textContent = schedule.day;

        details.append(subject, day);

        const time = document.createElement("span");
        time.className = "schedule-time";
        time.textContent = schedule.time;


        // Delete schedule

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "🗑";

        deleteButton.addEventListener("click", function() {

            schedules = schedules.filter(item => item.id !== schedule.id);

            saveData();

            renderSchedules();

        });

        item.append(details, time, deleteButton);

        scheduleList.appendChild(item);

    });

}


// ===== 8. POMODORO TIMER =====

let selectedMinutes = 25;
let remainingSeconds = selectedMinutes * 60;
let timerInterval = null;
let timerRunning = false;

const timerDisplay = document.getElementById("timerDisplay");
const timerMode = document.getElementById("timerMode");
const sessionCount = document.getElementById("sessionCount");


// Update timer display

function updateTimerDisplay() {

    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

}


// Stop timer

function stopTimer() {

    clearInterval(timerInterval);

    timerInterval = null;
    timerRunning = false;

}


// Start timer

function startTimer() {

    if (timerRunning || remainingSeconds <= 0) {
        return;
    }

    timerRunning = true;

    timerInterval = setInterval(function() {

        remainingSeconds--;

        updateTimerDisplay();

        if (remainingSeconds <= 0) {

            stopTimer();

            if (timerMode.textContent === "Focus Time") {

                focusSessions++;

                recordStudyDay();

                saveData();

                updateDashboard();

                sessionCount.textContent = focusSessions;

                alert("Amazing! Focus session completed. Take a little break! 🍅");

            } else {

                alert("Break completed! Ready to focus again? ✨");

            }

        }

    }, 1000);

}


// Timer buttons

document.getElementById("startTimer").addEventListener("click", startTimer);

document.getElementById("pauseTimer").addEventListener("click", stopTimer);


document.getElementById("resetTimer").addEventListener("click", function() {

    stopTimer();

    remainingSeconds = selectedMinutes * 60;

    updateTimerDisplay();

});


// Change timer mode

document.querySelectorAll(".mode-btn").forEach(button => {

    button.addEventListener("click", function() {

        stopTimer();

        document.querySelectorAll(".mode-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        selectedMinutes = Number(this.dataset.minutes);

        remainingSeconds = selectedMinutes * 60;

        timerMode.textContent =
            this.dataset.mode === "Focus"
                ? "Focus Time"
                : this.dataset.mode;

        updateTimerDisplay();

    });

});


// ===== 9. SUBJECT PROGRESS =====

const progressForm = document.getElementById("progressForm");
const progressList = document.getElementById("progressList");


// Add subject progress

progressForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const subject = document.getElementById("progressSubject").value.trim();

    const value = Number(document.getElementById("progressValue").value);

    if (!subject || value < 0 || value > 100) {

        alert("Please enter a valid subject and progress between 0 and 100.");

        return;

    }

    subjects.push({

        id: Date.now(),
        subject: subject,
        value: value

    });

    saveData();

    renderProgress();

    progressForm.reset();

});


// Display progress

function renderProgress() {

    progressList.innerHTML = "";

    if (subjects.length === 0) {

        progressList.innerHTML =
            '<p class="empty-message">Your learning journey starts here! 🌸</p>';

    }

    subjects.forEach(subject => {

        const item = document.createElement("div");
        item.className = "progress-item";

        const top = document.createElement("div");
        top.className = "progress-item-top";

        const name = document.createElement("strong");
        name.textContent = subject.subject;

        const percentage = document.createElement("span");
        percentage.textContent = subject.value + "%";

        top.append(name, percentage);

        const track = document.createElement("div");
        track.className = "progress-track";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = subject.value + "%";

        track.appendChild(fill);


        // Remove progress

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Remove";
        deleteButton.style.marginTop = "12px";

        deleteButton.addEventListener("click", function() {

            subjects = subjects.filter(item => item.id !== subject.id);

            saveData();

            renderProgress();

        });

        item.append(top, track, deleteButton);

        progressList.appendChild(item);

    });


    // Calculate overall progress

    const total = subjects.length
        ? subjects.reduce((sum, subject) => sum + subject.value, 0) / subjects.length
        : 0;

    document.getElementById("overallPercentage").textContent =
        Math.round(total) + "%";

    document.getElementById("overallBar").style.width =
        total + "%";

}


// ===== 10. NOTES =====

const noteForm = document.getElementById("noteForm");
const notesList = document.getElementById("notesList");


// Add note

noteForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = document.getElementById("noteTitle").value.trim();

    const content = document.getElementById("noteContent").value.trim();

    if (!title || !content) {
        return;
    }

    notes.push({

        id: Date.now(),
        title: title,
        content: content

    });

    saveData();

    renderNotes();

    noteForm.reset();

});


// Display notes

function renderNotes() {

    notesList.innerHTML = "";

    if (notes.length === 0) {

        notesList.innerHTML =
            '<p class="empty-message">Your ideas deserve a place! 💜</p>';

        return;

    }

    notes.forEach(note => {

        const card = document.createElement("div");
        card.className = "note-card";

        const title = document.createElement("h4");
        title.textContent = note.title;

        const content = document.createElement("p");
        content.textContent = note.content;


        // Delete note

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete Note";

        deleteButton.addEventListener("click", function() {

            notes = notes.filter(item => item.id !== note.id);

            saveData();

            renderNotes();

        });

        card.append(title, content, deleteButton);

        notesList.appendChild(card);

    });

}


// ===== 11. DARK AND LIGHT MODE =====

const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("theme") === "dark") {

    document.body.classList.add("dark");

    themeToggle.textContent = "☀️";

}


themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeToggle.textContent = isDark ? "☀️" : "🌙";

    localStorage.setItem("theme", isDark ? "dark" : "light");

});


// ===== 12. INITIALIZE APPLICATION =====

function initializeApp() {

    renderTasks();

    renderSchedules();

    renderProgress();

    renderNotes();

    updateDashboard();

    updateTimerDisplay();

    updateStreak();

    sessionCount.textContent = focusSessions;

}


// Start application

initializeApp();
