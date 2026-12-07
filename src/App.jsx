
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "https://todo-backend-pi.vercel.app/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load tasks from backend
  useEffect(() => {
    async function loadTasks() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Could not load tasks");
        }

        const data = await response.json();
        setTasks(data);
      } catch (error) {
        setError("Cannot connect to backend. Make sure your server is running.");
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadTasks();
  }, []);

  // Add a task
  async function addTask(e) {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Could not add task");
      }

      const newTask = await response.json();

      setTasks((previousTasks) => [...previousTasks, newTask]);
      setTitle("");
      setError("");
    } catch (error) {
      setError("Could not add task. Check your backend.");
      console.error(error);
    }
  }

  // Delete a task
  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Could not delete task");
      }

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task.id !== id)
      );

      setError("");
    } catch (error) {
      setError("Could not delete task.");
      console.error(error);
    }
  }

  // Complete or uncomplete a task
  async function toggleTask(id) {
    const task = tasks.find((task) => task.id === id);

    if (!task) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !task.completed,
        }),
      });

      if (!response.ok) {
        throw new Error("Could not update task");
      }

      const updatedTask = await response.json();

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task.id === id ? updatedTask : task
        )
      );

      setError("");
    } catch (error) {
      setError("Could not update task.");
      console.error(error);
    }
  }

  // Start editing
  function startEditing(task) {
    setEditingId(task.id);
    setEditTitle(task.title);
  }

  // Save edited task
  async function saveEdit(id) {
    if (!editTitle.trim()) {
      cancelEdit();
      return;
    }

    const newTitle = editTitle.trim();

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newTitle,
        }),
      });

      if (!response.ok) {
        throw new Error("Could not edit task");
      }

      const updatedTask = await response.json();

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task.id === id ? updatedTask : task
        )
      );

      setError("");
    } catch (error) {
      setError("Could not save edited task.");
      console.error(error);
    }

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
          <p>Organize your day, one task at a time.</p>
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

        {error && <p className="error-message">{error}</p>}

        <div className="task-summary">
          <span>Total Tasks: {tasks.length}</span>
          <span>Pending: {pendingCount}</span>
        </div>

        <div className="filters">
          <button type="button" onClick={() => setFilter("all")}>
            All
          </button>

          <button type="button" onClick={() => setFilter("active")}>
            Active
          </button>

          <button type="button" onClick={() => setFilter("completed")}>
            Completed
          </button>
        </div>

        <ul className="task-list">
          {loading ? (
            <li className="empty-message">Loading tasks...</li>
          ) : filteredTasks.length === 0 ? (
            <li className="empty-message">
              No tasks to show.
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
                        if (e.key === "Enter") {
                          e.preventDefault();
                          e.currentTarget.blur();
                        }

                        if (e.key === "Escape") {
                          cancelEdit();
                        }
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
                  type="button"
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
