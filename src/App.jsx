
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "https://todo-backend-pi.vercel.app/api/tasks";

// Create a unique ID for this browser
let USER_ID = localStorage.getItem("todoUserId");

if (!USER_ID) {
  USER_ID = crypto.randomUUID();
  localStorage.setItem("todoUserId", USER_ID);
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Common headers for every API request
  const getHeaders = () => ({
    "Content-Type": "application/json",
    "X-User-ID": USER_ID,
  });

  // Load tasks
  useEffect(() => {
    async function loadTasks() {
      try {
        const response = await fetch(API_URL, {
          headers: getHeaders(),
        });

        if (!response.ok) {
          throw new Error("Could not load tasks");
        }

        const data = await response.json();
        setTasks(data);
      } catch (error) {
        setError("Cannot connect to backend.");
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadTasks();
  }, []);

  // Add task
  async function addTask(e) {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          title: title.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Could not add task");
      }

      const newTask = await response.json();

      setTasks((previous) => [...previous, newTask]);
      setTitle("");
      setError("");
    } catch (error) {
      setError("Could not add task.");
      console.error(error);
    }
  }

  // Delete task
  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error("Could not delete task");
      }

      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      );

      setError("");
    } catch (error) {
      setError("Could not delete task.");
      console.error(error);
    }
  }

  // Complete or uncomplete task
  async function toggleTask(id) {
    const task = tasks.find((task) => task.id === id);

    if (!task) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({
          completed: !task.completed,
        }),
      });

      if (!response.ok) {
        throw new Error("Could not update task");
      }

      const updatedTask = await response.json();

      setTasks((previous) =>
        previous.map((task) =>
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

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({
          title: editTitle.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Could not edit task");
      }

      const updatedTask = await response.json();

      setTasks((previous) =>
        previous.map((task) =>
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

  // Task counts
  const pendingCount = tasks.filter(
    (task) => !task.completed
  ).length;

  // Filter tasks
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

        {error && (
          <p className="error-message">{error}</p>
        )}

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
            <li className="empty-message">
              Loading tasks...
            </li>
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
                      onChange={(e) =>
                        setEditTitle(e.target.value)
                      }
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
                      className={
                        task.completed ? "completed" : ""
                      }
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
