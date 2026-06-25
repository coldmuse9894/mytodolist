var todoInput = document.getElementById("todo-input");
var addBtn = document.getElementById("add-btn");
var todoList = document.getElementById("todo-list");

var todos = []; // [{ text: "할 일", done: false }]

window.addEventListener("DOMContentLoaded", function () {
    loadTodos();
    renderTodos();
});

todoInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") addBtn.click();
});

addBtn.addEventListener("click", function () {
    var todoText = todoInput.value.trim();
    if (todoText === "") {
        alert("Please enter a todo item.");
        return;
    }

    var todo = {
        id: generateTodoId(),
        text: todoText,
        done: false
    };

    todos.push(todo);
    todoInput.value = "";
    saveTodos();
    appendTodoItem(todo);
});

function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function loadTodos() {
    var saved = localStorage.getItem("todos");
    todos = saved ? JSON.parse(saved) : [];
}

function renderTodos() {
    todoList.innerHTML = "";

    todos.forEach(function (todo) {
        appendTodoItem(todo);
    });
}

function appendTodoItem(todo) {
    var listItem = createTodoItem(todo);
    todoList.appendChild(listItem);
}

function createTodoItem(todo) {
    var listItem = document.createElement("li");
    listItem.dataset.todoId = todo.id;

    var checkbox = createTodoCheckbox(todo);
    var textSpan = createTodoText(todo);
    var deleteBtn = createDeleteButton(todo);
    var editBtn = createEditButton(todo);

    listItem.appendChild(checkbox);
    listItem.appendChild(textSpan);
    listItem.appendChild(deleteBtn);
    listItem.appendChild(editBtn);

    return listItem;
}

function createTodoCheckbox(todo) {
    var checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.addEventListener("change", function () {
        todo.done = checkbox.checked;
        saveTodos();
        var listItem = checkbox.parentElement;
        var textSpan = listItem ? listItem.querySelector("span") : null;

        if (textSpan) {
            textSpan.style.textDecoration = todo.done ? "line-through" : "none";
        }
    });

    return checkbox;
}

function createTodoText(todo) {
    var textSpan = document.createElement("span");
    textSpan.textContent = " " + todo.text;
    textSpan.style.textDecoration = todo.done ? "line-through" : "none";

    return textSpan;
}

function createDeleteButton(todo) {
    var deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", function () {
        removeTodoById(todo.id);
    });

    return deleteBtn;
}

function createEditButton(todo) {
    var editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", function () {
        openEditModal(todo);
    });

    return editBtn;
}

function findTodoById(todoId) {
    return todos.find(function (todo) {
        return todo.id === todoId;
    });
}

function removeTodoById(todoId) {
    // 데이터에서 제거하고 즉시 저장
    todos = todos.filter(function (t) { return t.id !== todoId; });
    saveTodos();

    var listItem = todoList.querySelector('[data-todo-id="' + todoId + '"]');
    if (!listItem) return;

    // 현재 스타일값 고정
    var style = window.getComputedStyle(listItem);
    var height = listItem.offsetHeight;
    var marginTop = style.marginTop;
    var marginBottom = style.marginBottom;
    var paddingTop = style.paddingTop;
    var paddingBottom = style.paddingBottom;

    listItem.style.boxSizing = 'border-box';
    listItem.style.height = height + 'px';
    listItem.style.marginTop = marginTop;
    listItem.style.marginBottom = marginBottom;
    listItem.style.paddingTop = paddingTop;
    listItem.style.paddingBottom = paddingBottom;
    listItem.style.opacity = '1';

    // 강제 리플로우
    listItem.getBoundingClientRect();

    // 전환 설정
    var duration = 300;
    listItem.style.transition = 'height ' + duration + 'ms ease, margin ' + duration + 'ms ease, padding ' + duration + 'ms ease, opacity ' + duration + 'ms ease';

    // 접기 상태로 변경
    requestAnimationFrame(function () {
        listItem.style.height = '0';
        listItem.style.marginTop = '0';
        listItem.style.marginBottom = '0';
        listItem.style.paddingTop = '0';
        listItem.style.paddingBottom = '0';
        listItem.style.opacity = '0';
    });

    // 전환 끝나면 제거
    var removed = false;
    function cleanup(e) {
        if (removed) return;
        removed = true;
        listItem.removeEventListener('transitionend', cleanup);
        if (listItem.parentElement) listItem.parentElement.removeChild(listItem);
    }
    listItem.addEventListener('transitionend', cleanup);

    // 안전망
    setTimeout(function () {
        if (removed) return;
        removed = true;
        if (listItem.parentElement) listItem.parentElement.removeChild(listItem);
    }, duration + 200);
}

function generateTodoId() {
    return Date.now() + "-" + Math.random().toString(36).slice(2, 9);
}

// 모달 관련 전역 변수
var editModal = document.getElementById("edit-modal");
var editInput = document.getElementById("edit-input");
var editSaveBtn = document.getElementById("edit-save-btn");
var editCancelBtn = document.getElementById("edit-cancel-btn");
var currentEditingTodoId = null;

// 모달 열기
function openEditModal(todo) {
    currentEditingTodoId = todo.id;
    editInput.value = todo.text;
    editInput.focus();
    editModal.classList.remove("hidden");
}

// 모달 닫기
function closeEditModal() {
    editModal.classList.add("hidden");
    currentEditingTodoId = null;
    editInput.value = "";
}

// 저장 버튼
editSaveBtn.addEventListener("click", function () {
    if (!currentEditingTodoId) return;
    
    var newText = editInput.value.trim();
    if (newText === "") {
        alert("할 일을 입력하세요.");
        return;
    }

    var todo = findTodoById(currentEditingTodoId);
    if (todo) {
        todo.text = newText;
        saveTodos();
        
        // 화면 업데이트
        var listItem = todoList.querySelector('[data-todo-id="' + currentEditingTodoId + '"]');
        var textSpan = listItem ? listItem.querySelector("span") : null;
        if (textSpan) {
            textSpan.textContent = " " + newText;
        }
    }

    closeEditModal();
});

// 취소 버튼
editCancelBtn.addEventListener("click", function () {
    closeEditModal();
});

// 모달 외부 클릭 시 닫기
editModal.addEventListener("click", function (e) {
    if (e.target === editModal) {
        closeEditModal();
    }
});

// Enter 키로 저장
editInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        editSaveBtn.click();
    }
});