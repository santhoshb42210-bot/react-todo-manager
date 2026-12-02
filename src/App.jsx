
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState(() => {
  const savedTasks = localStorage.getItem("myTasks");

  return savedTasks ? JSON.parse(savedTasks) : [];
});
useEffect(() => {
  localStorage.setItem("myTasks", JSON.stringify(tasks));
}, [tasks]);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [filter, setFilter] = useState("all");
  // Add a new task
  function addTask(e) {
    e.preventDefault();

    if (!title.trim()) return;

    const newTask = {
      id: Date.now(),
      title: title.trim(),
      completed: false,
    };

    setTasks((previousTasks) => [...previousTasks, newTask]);
    setTitle("");
  }

  // Delete a task
  function deleteTask(id) {
    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== id)
    );
  }

  // Toggle task completion
  function toggleTask(id) {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }
function startEditing(task) {
  setEditingId(task.id);
  setEditTitle(task.title);
}

function saveEdit(id) {
  if (!editTitle.trim()) return;

  setTasks((previousTasks) =>
    previousTasks.map((task) =>
      task.id === id
        ? { ...task, title: editTitle.trim() }
        : task
    )
  );

  setEditingId(null);
  setEditTitle("");
}

function cancelEdit() {
  setEditingId(null);
  setEditTitle("");
}
  const pendingCount = tasks.filter(
    (task) => !task.completed
  ).length;
const filteredTasks = tasks.filter((task) => {
  if (filter === "active") return !task.completed;
  if (filter === "completed") return task.completed;

  return true;
});
  return (
    <main className="container">
      <section className="todo-card">
        <header className="header">
          <h1>My To-do Manager</h1>
          <p>Organize your day,one task at a time.</p>
        </header>

        <form className="task-form" onSubmit={addTask}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
          />

          <button type="submit" className="add-btn">
            + Add Task
          </button>
        </form>

        <div className="task-summary">
          <span>Total Tasks: {tasks.length}</span>
          <span>Pending: {pendingCount}</span>
        </div>
        <div className="filters">
  <button onClick={() => setFilter("all")}>
    All
  </button>

  <button onClick={() => setFilter("active")}>
    Active
  </button>

  <button onClick={() => setFilter("completed")}>
    Completed
  </button>
</div>

        <ul className="task-list">
          {tasks.length === 0 ? (
            <li className="empty-message">
              No tasks yet. Add your first task!
            </li>
          ) : (
            filteredTasks.map((task) => (
              
<li className="task-item" key={task.id}>
  <div className="task-content">
    <input
      type="checkbox"
      checked={task.completed}
      onChange={() => toggleTask(task.id)}
    />

    {editingId === task.id ? (
      <input
        autoFocus
        value={editTitle}
        onChange={(e) => setEditTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") saveEdit(task.id);
          if (e.key === "Escape") cancelEdit();
        }}
        onBlur={() => saveEdit(task.id)}
      />
    ) : (
      <span
        className={task.completed ? "completed" : ""}
        onDoubleClick={() => startEditing(task)}
        title="Double-click to edit"
      >
        {task.title}
      </span>
    )}
  </div>

  <button
    className="delete-btn"
    onClick={() => deleteTask(task.id)}
  >
    Delete
  </button>
</li>

            ))
          )}
        </ul>
      </section>
    </main>
  );
}

export default App;
