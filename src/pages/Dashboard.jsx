import React, { useEffect, useState } from "react";
import axios from "axios";
import API_URL from "../config/api";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("To Do");
  const [priority, setPriority] = useState("Medium");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
    } else {
      fetchTasks();
    }
    // eslint-disable-next-line
  }, []);

  // ✅ Fetch tasks
  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tasks`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load tasks");
    }
  };

  // ✅ Add task
  const addTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${API_URL}/tasks`,
        { title, description, status, priority },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle("");
      setDescription("");
      setStatus("To Do");
      setPriority("Medium");
      fetchTasks();
    } catch (err) {
      console.error(err);
      setError("Failed to add task");
    }
  };

  // ✅ Delete task
  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchTasks();
    } catch (err) {
      console.error(err);
      setError("Failed to delete task");
    }
  };

  // ✅ Toggle status
  const toggleStatus = async (task) => {
    try {
      const currentStatus = typeof task.status === "string" ? task.status : "To Do";
      const newStatus = currentStatus.toLowerCase() === "completed" ? "To Do" : "Completed";

      await axios.put(
        `${API_URL}/tasks/${task._id}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTasks();
    } catch (err) {
      console.error(err);
      setError("Failed to update task");
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="card" style={{ width: "700px" }}>
          <h2>📋 Dashboard</h2>
          {error && <p style={{ color: "red" }}>{error}</p>}

          {/* Add Task Form */}
          <form onSubmit={addTask} style={{ marginBottom: "20px" }}>
            <input
              type="text"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option>To Do</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
            <button type="submit">➕ Add Task</button>
          </form>

          {/* Task List */}
          {tasks.length === 0 ? (
            <p>No tasks yet.</p>
          ) : (
            <ul>
              {tasks.map((task) => {
                const taskStatus = typeof task.status === "string" ? task.status : "To Do";
                const taskPriority = typeof task.priority === "string" ? task.priority : "Medium";

                return (
                  <li key={task._id}>
                    <strong>{task.title}</strong> - {task.description} |{" "}
                    <em>Status:</em> {taskStatus} | <em>Priority:</em> {taskPriority}
                    <div>
                      <button onClick={() => toggleStatus(task)}>✅ Toggle</button>
                      <button
                        onClick={() => deleteTask(task._id)}
                        style={{ color: "red", marginLeft: "8px" }}
                      >
                        ❌ Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  );
};

export default Dashboard;
