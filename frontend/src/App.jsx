


import { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./App.css";
const API_URL = "/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const [filter, setFilter] = useState("All");
  const [adding, setAdding] = useState(false);

  const inputRef = useRef(null);

  // Fetch tasks from MongoDB
  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_URL);
      setTasks(response.data);
      setError("");
    } catch (err) {
      setError("Unable to connect to the backend. Please check your server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Focus the task input when My Tasks opens
  useEffect(() => {
    if (activePage === "My Tasks") {
      inputRef.current?.focus();
    }
  }, [activePage]);

  // Task statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const progress = totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100);

  // Add a task
  const addTask = async (e) => {
    e.preventDefault();

    if (!newTask.trim() || adding) return;

    setAdding(true);

    try {
      const response = await axios.post(API_URL, {
        title: newTask.trim()
      });

      setTasks((previous) => [...previous, response.data]);
      setNewTask("");
      setError("");
      inputRef.current?.focus();
    } catch (err) {
      setError("Unable to add task. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  // Complete or uncomplete a task
  const toggleTask = async (task) => {
    try {
      const response = await axios.put(
        `${API_URL}/${task._id}`,
        { completed: !task.completed }
      );

      setTasks((previous) =>
        previous.map((item) =>
          item._id === task._id ? response.data : item
        )
      );

      setError("");
    } catch (err) {
      setError("Unable to update task.");
    }
  };

  // Delete a task
  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);

      setTasks((previous) =>
        previous.filter((task) => task._id !== id)
      );

      setError("");
    } catch (err) {
      setError("Unable to delete task.");
    }
  };

  // Open My Tasks from the Dashboard
  const openAddTask = () => {
    setActivePage("My Tasks");
    setFilter("All");
  };

  const visibleTasks = tasks.filter((task) => {
    if (filter === "Pending") return !task.completed;
    if (filter === "Completed") return task.completed;
    return true;
  });

  const today = new Date();
  const dateText = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });

  const greeting = today.getHours() < 12
    ? "Good morning"
    : today.getHours() < 17
      ? "Good afternoon"
      : "Good evening";

  const navigation = [
    { name: "Dashboard", icon: "⌂" },
    { name: "My Tasks", icon: "▤" },
    { name: "Calendar", icon: "▦" },
    { name: "Settings", icon: "⚙" }
  ];

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">✦</span>
          <span>TaskFlow</span>
        </div>

        <p className="sidebar-label">MENU</p>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">U</div>
          <div className="profile-info">
            <strong>My Workspace</strong>
            <span>Personal account</span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">

        {/* Top bar */}
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-arrow">/</span>
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-right">
            <span className="today-label">{dateText}</span>
            <div className="top-avatar">U</div>
          </div>
        </header>

        <div className="page-content">

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* DASHBOARD */}
          {activePage === "Dashboard" && (
            <>
              <section className="welcome-section">
                <div>
                  <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
                  <h1>{greeting}! 👋</h1>
                  <p className="welcome-subtitle">
                    Let's make today productive.
                  </p>
                </div>

                <button className="primary-button" onClick={openAddTask}>
                  + Add Task
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total Tasks</span>
                    <span className="stat-icon purple">▤</span>
                  </div>
                  <h2>{totalTasks}</h2>
                  <p>Tasks in your workspace</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Completed</span>
                    <span className="stat-icon green">✓</span>
                  </div>
                  <h2>{completedTasks}</h2>
                  <p>Tasks successfully completed</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Pending</span>
                    <span className="stat-icon orange">◷</span>
                  </div>
                  <h2>{pendingTasks}</h2>
                  <p>Tasks waiting for you</p>
                </div>
              </section>

              <section className="progress-card">
                <div className="section-heading">
                  <div>
                    <h2>Today's Progress</h2>
                    <p>Keep going! Every task counts.</p>
                  </div>
                  <strong className="progress-number">{progress}%</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="progress-caption">
                  {completedTasks} of {totalTasks} tasks completed
                </p>
              </section>

              <section className="recent-section">
                <div className="section-heading">
                  <div>
                    <h2>My Tasks</h2>
                    <p>A quick look at your tasks</p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setActivePage("My Tasks")}
                  >
                    View all →
                  </button>
                </div>

                {loading ? (
                  <p className="empty-state">Loading tasks...</p>
                ) : tasks.length === 0 ? (
                  <div className="empty-state">
                    <span>📝</span>
                    <p>No tasks yet. Start by adding your first task!</p>
                    <button
                      className="primary-button"
                      onClick={openAddTask}
                    >
                      + Add your first task
                    </button>
                  </div>
                ) : (
                  <div className="task-list">
                    {tasks.slice(0, 4).map((task) => (
                      <TaskItem
                        key={task._id}
                        task={task}
                        onToggle={toggleTask}
                        onDelete={deleteTask}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* MY TASKS */}
          {activePage === "My Tasks" && (
            <>
              <section className="page-heading">
                <div>
                  <p className="eyebrow">STAY ORGANIZED</p>
                  <h1>My Tasks</h1>
                  <p className="welcome-subtitle">
                    Manage your tasks and get things done.
                  </p>
                </div>
              </section>

              <section className="task-manager-card">
                <form className="add-task-form" onSubmit={addTask}>
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Enter a new task..."
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                  />

                  <button
                    className="primary-button"
                    type="submit"
                    disabled={adding || !newTask.trim()}
                  >
                    {adding ? "Adding..." : "+ Add Task"}
                  </button>
                </form>

                <div className="task-toolbar">
                  <div>
                    <h2>All Tasks</h2>
                    <p>{totalTasks} tasks in total</p>
                  </div>

                  <div className="filter-buttons">
                    {["All", "Pending", "Completed"].map((item) => (
                      <button
                        key={item}
                        className={`filter-button ${
                          filter === item ? "selected" : ""
                        }`}
                        onClick={() => setFilter(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                {loading ? (
                  <p className="empty-state">Loading tasks...</p>
                ) : visibleTasks.length === 0 ? (
                  <div className="empty-state">
                    <span>✨</span>
                    <p>
                      {filter === "All"
                        ? "No tasks yet. Add your first task above!"
                        : `No ${filter.toLowerCase()} tasks found.`}
                    </p>
                  </div>
                ) : (
                  <div className="task-list">
                    {visibleTasks.map((task) => (
                      <TaskItem
                        key={task._id}
                        task={task}
                        onToggle={toggleTask}
                        onDelete={deleteTask}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* CALENDAR */}
          {activePage === "Calendar" && (
            <CalendarPage />
          )}

          {/* SETTINGS */}
          {activePage === "Settings" && (
            <>
              <section className="page-heading">
                <div>
                  <p className="eyebrow">PERSONALIZE</p>
                  <h1>Settings</h1>
                  <p className="welcome-subtitle">
                    Your TaskFlow workspace information.
                  </p>
                </div>
              </section>

              <section className="settings-card">
                <div className="settings-avatar">U</div>
                <div>
                  <h2>My Workspace</h2>
                  <p>Personal task management workspace</p>
                </div>
              </section>

              <section className="settings-card">
                <div>
                  <h3>Database connection</h3>
                  <p>MongoDB task storage</p>
                </div>
                <span className="connection-status">
                  ● Connected
                </span>
              </section>

              <section className="settings-card">
                <div>
                  <h3>Task summary</h3>
                  <p>{totalTasks} total tasks · {completedTasks} completed</p>
                </div>
              </section>
            </>
          )}

        </div>
      </main>
    </div>
  );
}

// Reusable task item
function TaskItem({ task, onToggle, onDelete }) {
  return (
    <div className="task-item">
      <label className="task-label">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task)}
        />

        <span className={task.completed ? "completed" : ""}>
          {task.title}
        </span>
      </label>

      <div className="task-actions">
        <span className={`task-status ${
          task.completed ? "done" : "pending"
        }`}>
          {task.completed ? "Completed" : "Pending"}
        </span>

        <button
          className="delete-button"
          onClick={() => onDelete(task._id)}
          title="Delete task"
          aria-label={`Delete ${task.title}`}
        >
          ×
        </button>
      </div>
    </div>
  );
}

// Simple current-month calendar
function CalendarPage() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">PLAN YOUR TIME</p>
          <h1>Calendar</h1>
          <p className="welcome-subtitle">
            Your monthly calendar.
          </p>
        </div>
      </section>

      <section className="calendar-card">
        <h2>
          {today.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
          })}
        </h2>

        <div className="calendar-grid">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
            (day) => (
              <div className="calendar-day-name" key={day}>
                {day}
              </div>
            )
          )}

          {days.map((day, index) => (
            <div
              key={index}
              className={`calendar-date ${
                day === today.getDate() ? "today" : ""
              }`}
            >
              {day || ""}
            </div>
          ))}
        </div>

        <p className="calendar-note">
          This is your monthly calendar view. Task scheduling by date
          can be added as a next feature.
        </p>
      </section>
    </>
  );
}

export default App;
