let tasks = JSON.parse(localStorage.getItem("studentTasks"));

function today() {
    let d = new Date();

    return d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0") + "-" +
        String(d.getDate()).padStart(2, "0");
}

// SAMPLE TASKS

if (tasks === null) {
    tasks = [
        {
            id: 1,
            name: "Complete HTML Basics",
            category: "Project Study",
            priority: "Urgent",
            date: today(),
            time: "09:00",
            notes: "Learn HTML tags and create a webpage.",
            done: true
        },
        {
            id: 2,
            name: "Practice JavaScript Programs",
            category: "Project Study",
            priority: "Normal",
            date: today(),
            time: "11:00",
            notes: "Practice variables, functions and loops.",
            done: false
        },
        {
            id: 3,
            name: "Complete College Assignment",
            category: "College Work",
            priority: "Urgent",
            date: today(),
            time: "14:00",
            notes: "Finish and review the assignment.",
            done: false
        },
        {
            id: 4,
            name: "Read Programming Notes",
            category: "Personal",
            priority: "Normal",
            date: today(),
            time: "16:00",
            notes: "Revise the topics studied today.",
            done: false
        }
    ];

    saveTasks();
}

let editId = null;

// LOGIN

document.getElementById("loginForm").addEventListener("submit", function(e) {

    e.preventDefault();

    let name = document.getElementById("username").value.trim();
    let password = document.getElementById("password").value;

    if (name === "" || password === "") {
        alert("Please enter username and password");
        return;
    }

    document.getElementById("studentName").innerText = name;

    document.getElementById("loginPage").classList.add("hidden");

    document.getElementById("dashboard").classList.remove("hidden");

    updateDashboard();
    displayTasks();
    showSchedule();

});

// LOGOUT

function logout() {

    document.getElementById("dashboard").classList.add("hidden");

    document.getElementById("loginPage").classList.remove("hidden");

    document.getElementById("loginForm").reset();
}

// PAGE NAVIGATION

function showPage(page) {

    document.querySelectorAll(".page").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    let titles = {
        overview: "My Overview",
        tasks: "My Tasks",
        schedule: "Daily Schedule",
        learning: "Learning Hub"
    };

    document.getElementById("pageTitle").innerText = titles[page];

    if (page === "schedule") {
        showSchedule();
    }

    if (page === "overview") {
        updateDashboard();
    }

    if (page === "tasks") {
        displayTasks();
    }
}

// SAVE TASKS

function saveTasks() {

    localStorage.setItem("studentTasks", JSON.stringify(tasks));

}

// ADD TASK

document.getElementById("taskForm").addEventListener("submit", function(e) {

    e.preventDefault();

    let task = {

        id: editId || Date.now(),

        name: document.getElementById("taskName").value,

        category: document.getElementById("category").value,

        priority: document.getElementById("priority").value,

        date: document.getElementById("taskDate").value,

        time: document.getElementById("taskTime").value,

        notes: document.getElementById("notes").value,

        done: editId
            ? tasks.find(t => t.id === editId).done
            : false

    };

    if (editId) {

        tasks = tasks.map(t => t.id === editId ? task : t);

    } else {

        tasks.push(task);

    }

    saveTasks();

    resetForm();

    displayTasks();

    updateDashboard();

    showSchedule();

});

// RESET FORM

function resetForm() {

    editId = null;

    document.getElementById("taskForm").reset();

    document.getElementById("saveButton").innerText = "Add Task";

    document.getElementById("cancelEdit").classList.add("hidden");

}

// DISPLAY TASKS

function displayTasks() {

    let list = document.getElementById("taskList");

    list.innerHTML = "";

    if (tasks.length === 0) {

        list.innerHTML = "<p>No tasks added yet.</p>";

        return;

    }

    let sortedTasks = [...tasks].sort((a, b) =>
        (a.date + a.time).localeCompare(b.date + b.time)
    );

    sortedTasks.forEach(task => {

        let div = document.createElement("div");

        div.className = "task-item";

        let checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => toggleTask(task.id));

        let info = document.createElement("div");

        let name = document.createElement("strong");

        name.textContent = task.name;

        if (task.done) {
            name.classList.add("completed");
        }

        let details = document.createElement("small");

        details.textContent =
            task.category + " | " +
            task.date + " | " +
            task.time + " | " +
            task.priority;

        info.append(name, document.createElement("br"), details);

        let edit = document.createElement("button");

        edit.textContent = "Edit";

        edit.onclick = () => editTask(task.id);

        let del = document.createElement("button");

        del.textContent = "Delete";

        del.onclick = () => deleteTask(task.id);

        div.append(checkbox, info, edit, del);

        list.appendChild(div);

    });

}

// EDIT TASK

function editTask(id) {

    let task = tasks.find(t => t.id === id);

    if (!task) return;

    editId = id;

    document.getElementById("taskName").value = task.name;

    document.getElementById("category").value = task.category;

    document.getElementById("priority").value = task.priority;

    document.getElementById("taskDate").value = task.date;

    document.getElementById("taskTime").value = task.time;

    document.getElementById("notes").value = task.notes;

    document.getElementById("saveButton").innerText = "Save Changes";

    document.getElementById("cancelEdit").classList.remove("hidden");

    showPage("tasks");

}

// DELETE TASK

function deleteTask(id) {

    if (!confirm("Are you sure you want to delete this task?")) return;

    tasks = tasks.filter(t => t.id !== id);

    saveTasks();

    displayTasks();

    updateDashboard();

    showSchedule();

}

// COMPLETE TASK

function toggleTask(id) {

    tasks = tasks.map(t => {

        if (t.id === id) {
            t.done = !t.done;
        }

        return t;

    });

    saveTasks();

    displayTasks();

    updateDashboard();

    showSchedule();

}

// OVERVIEW DASHBOARD

function updateDashboard() {

    document.getElementById("total").innerText = tasks.length;

    document.getElementById("urgent").innerText =
        tasks.filter(t => t.priority === "Urgent" && !t.done).length;

    document.getElementById("project").innerText =
        tasks.filter(t => t.category === "Project Study").length;

    document.getElementById("personal").innerText =
        tasks.filter(t => t.category === "Personal").length;

    document.getElementById("college").innerText =
        tasks.filter(t => t.category === "College Work").length;

    // TODAY PROGRESS

    let todayTasks = tasks.filter(t => t.date === today());

    let completed = todayTasks.filter(t => t.done).length;

    let percentage = todayTasks.length
        ? Math.round(completed / todayTasks.length * 100)
        : 0;

    document.getElementById("todayPercent").innerText =
        percentage + "%";

    document.getElementById("todayCount").innerText =
        completed + " out of " + todayTasks.length;

    document.getElementById("todayCircle").style.background =
        `conic-gradient(#8c76d2 ${percentage * 3.6}deg, #eeeaf5 0deg)`;

    // WEEKLY PRODUCTIVITY

    let now = new Date();

    let start = new Date(now);

    start.setDate(now.getDate() - ((now.getDay() + 6) % 7));

    start.setHours(0, 0, 0, 0);

    let end = new Date(start);

    end.setDate(start.getDate() + 7);

    let weekly = tasks.filter(t => {

        let d = new Date(t.date + "T00:00:00");

        return d >= start && d < end;

    });

    let weeklyDone = weekly.filter(t => t.done).length;

    let weeklyPercent = weekly.length
        ? Math.round(weeklyDone / weekly.length * 100)
        : 0;

    document.getElementById("weeklyPercent").innerText =
        weeklyPercent + "%";

    document.getElementById("weeklyBar").style.width =
        weeklyPercent + "%";

    document.getElementById("weeklyCount").innerText =
        weeklyDone + " completed out of " + weekly.length + " tasks";

}

// DAILY SCHEDULE

function showSchedule() {

    let date = document.getElementById("scheduleDate").value || today();

    let list = document.getElementById("scheduleList");

    list.innerHTML = "";

    let daily = tasks.filter(t => t.date === date);

    daily.sort((a, b) => a.time.localeCompare(b.time));

    if (daily.length === 0) {

        list.innerHTML = "<p>No tasks scheduled for this date.</p>";

        return;

    }

    daily.forEach(task => {

        let div = document.createElement("div");

        div.className = "schedule-item";

        let title = document.createElement("h3");

        title.textContent = task.name;

        let time = document.createElement("p");

        time.textContent = "Time: " + task.time;

        let category = document.createElement("p");

        category.textContent = "Category: " + task.category;

        let priority = document.createElement("p");

        priority.textContent = "Priority: " + task.priority;

        let status = document.createElement("p");

        status.textContent = task.done ? "Status: Completed" : "Status: Pending";

        div.append(title, time, category, priority, status);

        div.onclick = () => {

            alert(
                "Task: " + task.name +
                "\nDate: " + task.date +
                "\nTime: " + task.time +
                "\nCategory: " + task.category +
                "\nPriority: " + task.priority +
                "\nDescription: " + task.notes +
                "\nStatus: " + (task.done ? "Completed" : "Pending")
            );

        };

        list.appendChild(div);

    });

}

// SCHEDULE DATE CHANGE

document.getElementById("scheduleDate").value = today();

document.getElementById("scheduleDate").addEventListener("change", showSchedule);

// INITIAL LOAD

document.getElementById("taskDate").value = today();

displayTasks();

updateDashboard();

showSchedule();