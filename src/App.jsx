import { useState, useEffect } from "react";
import "./App.css";

const STORAGE_KEY = "todo_tasks_v1";

const fallbackInitialTasks = [
  {
    id: 1,
    title: "User research",
    description: "",
    completed: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 4,
  },
  {
    id: 2,
    title: "Create a database of clients",
    description: "Collect and organize client information.",
    completed: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
  },
  {
    id: 3,
    title: "Review documents",
    description: "",
    completed: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
  },
  {
    id: 4,
    title: "Print business card",
    description: "",
    completed: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 1,
  },
];

const loadTasksFromStorage = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : fallbackInitialTasks;
  } catch {
    return fallbackInitialTasks;
  }
};

function App() {
  const [tasks, setTasks] = useState(() => loadTasksFromStorage());
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [detailForm, setDetailForm] = useState({ title: "", description: "" });
  const [addError, setAddError] = useState("");
  const [detailError, setDetailError] = useState("");

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.log("err :>> ", err);
    }
  }, [tasks]);

  const addTask = () => {
    const title = newTitle.trim();
    if (!title) {
      setAddError("Please enter a task title.");
      return;
    }
    setAddError("");
    const now = Date.now();
    const newTask = {
      id: now,
      title,
      description: "",
      completed: false,
      createdAt: now,
    };
    setTasks((prev) => [...prev, newTask]);
    setNewTitle("");
    setSelectedTaskId(newTask.id);
    setDetailForm({ title: newTask.title, description: "" });
  };

  const toggleTaskCompletion = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDetailChange = (e) => {
    const { name, value } = e.target;
    setDetailForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveChanges = () => {
    if (!selectedTask) return;
    const title = detailForm.title.trim();
    if (!title) {
      setDetailError("Title cannot be empty.");
      return;
    }
    setDetailError("");
    setTasks((prev) =>
      prev.map((t) =>
        t.id === selectedTask.id
          ? { ...t, title, description: detailForm.description }
          : t
      )
    );
  };

  const handleDelete = () => {
    if (!selectedTask) return;
    setTasks((prev) => prev.filter((t) => t.id !== selectedTask.id));
    setSelectedTaskId(null);
    setDetailForm({ title: "", description: "" });
    setDetailError("");
  };

  const handleSelectTask = (task) => {
    setSelectedTaskId(task.id);
    setDetailForm({ title: task.title, description: task.description || "" });
    setDetailError("");
  };

  const orderedTasks = [...tasks].sort(
    (a, b) => (b.createdAt || b.id) - (a.createdAt || a.id)
  );

  return (
    <div className="custom-container">
      <section
        className="task-panel"
        aria-labelledby="today-heading"
        role="region"
      >
        <h1 id="today-heading">Today</h1>

        <div className="task-row add-task">
          <button className="add-btn" onClick={addTask} aria-label="Add task">
            +
          </button>
          <input
            type="text"
            placeholder="Add a new task"
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              if (addError) setAddError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTask();
              }
            }}
            className="add-input"
            aria-label="New task title"
          />
        </div>
        {addError && (
          <p className="error" role="alert" aria-live="polite">
            {addError}
          </p>
        )}

        <ul aria-label="Task list" role="list">
          {orderedTasks.map((task) => (
            <li key={task.id}>
              <div
                className={`task-row ${
                  selectedTaskId === task.id ? "selected" : ""
                }`}
                role="button"
                tabIndex={0}
                aria-pressed={selectedTaskId === task.id}
                aria-label={`Select task: ${task.title}`}
                onClick={() => handleSelectTask(task)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectTask(task);
                  }
                }}
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={(e) => {
                    e.stopPropagation();
                    toggleTaskCompletion(task.id);
                  }}
                  aria-label={
                    task.completed
                      ? `Mark task "${task.title}" as not completed`
                      : `Mark task "${task.title}" as completed`
                  }
                />
                <span
                  className={`task-title ${task.completed ? "completed" : ""}`}
                >
                  {task.title}
                </span>
                <span className="arrow" aria-hidden="true">
                  ›
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="detail-panel" role="region" aria-label="Task details">
        {selectedTask ? (
          <>
            <h2 id="task-detail-heading">Task</h2>
            <input
              id="detail-title"
              className="detail-title"
              name="title"
              value={detailForm.title}
              onChange={handleDetailChange}
              aria-label="Task title"
            />
            <textarea
              id="detail-desc"
              className="detail-desc"
              name="description"
              placeholder="description"
              value={detailForm.description}
              onChange={handleDetailChange}
              aria-label="Task description"
            />
            {detailError && (
              <p className="error" role="alert" aria-live="polite">
                {detailError}
              </p>
            )}
            <div className="detail-footer">
              <button className="delete-btn" onClick={handleDelete}>
                Delete
              </button>
              <button className="save-btn" onClick={handleSaveChanges}>
                Save Changes
              </button>
            </div>
          </>
        ) : (
          <p className="empty-msg" aria-live="polite">
            Select a task or create a new one.
          </p>
        )}
      </section>
    </div>
  );
}

export default App;
