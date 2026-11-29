let homework = JSON.parse(localStorage.getItem("homework")) || [];
let todos = JSON.parse(localStorage.getItem("todos")) || [];

const $ = id => document.getElementById(id);

// เมนูเปลี่ยนหน้า
document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.goto);
    });
});

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );
    });

    const titles = {
        dashboard: "Dashboard 🏠",
        homework: "การบ้านของฉัน 📝",
        calendar: "ปฏิทิน 📅",
        subjects: "รายวิชา 📚",
        todo: "To-do List ✅",
        notes: "Notes 📖",
        timetable: "ตารางเรียน 🕒",
        exams: "ตารางสอบ 📝",
        statistics: "Statistics 📊",
        focus: "Focus Timer ⏱️",
        settings: "Settings ⚙️"
    };

    $("pageTitle").textContent = titles[pageId];
}

// แสดงวันที่
$("currentDate").textContent =
    new Date().toLocaleDateString("th-TH", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

// เพิ่มรายวิชาลงใน Dropdown
subjects.forEach(subject => {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    $("homeworkSubject").appendChild(option);

    const card = document.createElement("div");
    card.className = "subject-card";
    card.textContent = "📚 " + subject;
    $("subjectList").appendChild(card);
});

// บันทึกข้อมูล
function saveHomework() {
    localStorage.setItem("homework", JSON.stringify(homework));
}

// เพิ่มการบ้าน
$("homeworkForm").addEventListener("submit", event => {
    event.preventDefault();

    const task = {
        id: Date.now(),
        title: $("homeworkTitle").value,
        subject: $("homeworkSubject").value,
        deadline: $("homeworkDeadline").value,
        priority: $("homeworkPriority").value,
        completed: false
    };

    homework.push(task);

    saveHomework();
    renderHomework();

    $("homeworkForm").reset();
});

// แสดงการบ้าน
function renderHomework() {
    const list = $("homeworkList");
    const dashboard = $("dashboardHomework");

    list.innerHTML = "";
    dashboard.innerHTML = "";

    if (homework.length === 0) {
        list.innerHTML = '<p class="empty-message">ยังไม่มีการบ้าน 🌷</p>';
        dashboard.innerHTML = '<p class="empty-message">ยังไม่มีการบ้าน ลองเพิ่มงานแรกของคุณดูสิ 🌷</p>';
    }

    const sorted = [...homework].sort((a, b) =>
        a.deadline.localeCompare(b.deadline)
    );

    sorted.forEach(task => {
        const item = createTaskElement(task);
        list.appendChild(item);
    });

    sorted.slice(0, 5).forEach(task => {
        dashboard.appendChild(createTaskElement(task));
    });

    updateDashboard();
}

// สร้างรายการการบ้านอย่างปลอดภัย
function createTaskElement(task) {
    const item = document.createElement("div");
    item.className = "task-item";

    const info = document.createElement("div");
    info.className = "task-info";

    const title = document.createElement("strong");
    title.textContent = task.title;
    if (task.completed) title.classList.add("done");

    const detail = document.createElement("small");
    detail.textContent =
        `${task.subject} • ส่ง ${task.deadline} • ${task.priority}`;

    info.append(title, detail);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const complete = document.createElement("button");
    complete.className = "complete-button";
    complete.textContent = task.completed ? "↩️" : "✓";
    complete.addEventListener("click", () => toggleHomework(task.id));

    const remove = document.createElement("button");
    remove.className = "delete-button";
    remove.textContent = "🗑️";
    remove.addEventListener("click", () => deleteHomework(task.id));

    actions.append(complete, remove);
    item.append(info, actions);

    return item;
}

// ทำการบ้านเสร็จ
function toggleHomework(id) {
    homework = homework.map(task =>
        task.id === id
            ? { ...task, completed: !task.completed }
            : task
    );

    saveHomework();
    renderHomework();
}

// ลบการบ้าน
function deleteHomework(id) {
    if (confirm("ต้องการลบการบ้านนี้หรือไม่?")) {
        homework = homework.filter(task => task.id !== id);
        saveHomework();
        renderHomework();
    }
}

// Dashboard
function updateDashboard() {
    $("totalHomework").textContent = homework.length;

    $("pendingHomework").textContent =
        homework.filter(task => !task.completed).length;

    $("completedHomework").textContent =
        homework.filter(task => task.completed).length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    $("urgentHomework").textContent = homework.filter(task => {
        if (task.completed) return false;

        const deadline = new Date(task.deadline + "T00:00:00");
        const days = (deadline - today) / 86400000;

        return days >= 0 && days <= 2;
    }).length;

    $("statisticsContent").textContent =
        `ทำการบ้านเสร็จแล้ว ${homework.filter(t => t.completed).length} จากทั้งหมด ${homework.length} งาน`;
}

// TODO LIST
$("todoForm").addEventListener("submit", event => {
    event.preventDefault();

    todos.push({
        id: Date.now(),
        title: $("todoInput").value,
        completed: false
    });

    localStorage.setItem("todos", JSON.stringify(todos));

    $("todoInput").value = "";
    renderTodos();
});

function renderTodos() {
    const list = $("todoList");
    list.innerHTML = "";

    todos.forEach(todo => {
        const row = document.createElement("div");
        row.className = "task-item";

        const title = document.createElement("span");
        title.textContent = todo.title;
        if (todo.completed) title.classList.add("done");

        const button = document.createElement("button");
        button.className = "complete-button";
        button.textContent = todo.completed ? "↩️" : "✓";

        button.addEventListener("click", () => {
            todo.completed = !todo.completed;
            localStorage.setItem("todos", JSON.stringify(todos));
            renderTodos();
        });

        row.append(title, button);
        list.appendChild(row);
    });
}

// NOTES
$("noteInput").value = localStorage.getItem("notes") || "";

$("saveNote").addEventListener("click", () => {
    localStorage.setItem("notes", $("noteInput").value);
    $("noteStatus").textContent = "บันทึกเรียบร้อยแล้ว 💗";
});

// FOCUS TIMER
let timer = null;
let seconds = 25 * 60;

function updateTimer() {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    $("timerDisplay").textContent =
        `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

$("startTimer").addEventListener("click", () => {
    if (timer) return;

    timer = setInterval(() => {
        seconds--;

        updateTimer();

        if (seconds <= 0) {
            clearInterval(timer);
            timer = null;
            alert("หมดเวลาแล้ว! พักผ่อนสักหน่อยนะ 🌷");
        }
    }, 1000);
});

$("resetTimer").addEventListener("click", () => {
    clearInterval(timer);
    timer = null;
    seconds = 25 * 60;
    updateTimer();
});

// THEME
$("themeButton").addEventListener("click", () => {
    const current = document.documentElement.style.getPropertyValue("--background");

    if (current === "#fff0f5") {
        document.documentElement.style.setProperty("--background", "#fff9fc");
    } else {
        document.documentElement.style.setProperty("--background", "#fff0f5");
    }

    localStorage.setItem(
        "background",
        document.documentElement.style.getPropertyValue("--background")
    );
});

const savedBackground = localStorage.getItem("background");

if (savedBackground) {
    document.documentElement.style.setProperty("--background", savedBackground);
}

// ล้างข้อมูล
$("clearData").addEventListener("click", () => {
    if (confirm("คุณแน่ใจหรือไม่ว่าจะล้างข้อมูลทั้งหมด?")) {
        localStorage.clear();
        location.reload();
    }
});

// เริ่มต้น
renderHomework();
renderTodos();
updateTimer();