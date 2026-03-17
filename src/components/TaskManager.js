import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

function TaskManager() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || '/api/tasks';

  const fetchTasks = useCallback(async () => {
    try {
      const response = await axios.get(API_URL);
      const taskData = response.data.data || response.data;
      setTasks(Array.isArray(taskData) ? taskData : []);
      setError('');
      setLoading(false);
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Unknown error';
      console.error('Task fetch failed', err);
      setError(`Failed to fetch tasks: ${message}`);
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (title.trim() === '') {
      setError('Task title cannot be empty.');
      return;
    }

    try {
      setError('');
      setSuccess('');

      const response = await axios.post(API_URL, {
        title: title,
        description: description,
        completed: false
      });

      // Handle new API response structure
      const newTask = response.data.data || response.data.task;
      setTasks([newTask, ...tasks]);
      setTitle('');
      setDescription('');
      setSuccess('Task created successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add task.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      setTasks(tasks.filter(task => task.id !== id));
      setSuccess('Task deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task.');
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const response = await axios.patch(`${API_URL}/${task.id}`, {
        completed: !task.completed
      });

      const updatedTask = response.data.data;
      setTasks(tasks.map(t => t.id === task.id ? updatedTask : t));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.');
    }
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
  };

  const handleUpdate = async (id) => {
    if (editTitle.trim() === '') {
      setError('Task title cannot be empty.');
      return;
    }

    try {
      setError('');
      const response = await axios.put(`${API_URL}/${id}`, {
        title: editTitle,
        description: editDescription
      });

      const updatedTask = response.data.data;
      setTasks(tasks.map(t => t.id === id ? updatedTask : t));
      setEditingId(null);
      setSuccess('Task updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
  };

  return (
    <div className="task-container">
      <h1>📝 Task Manager</h1>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form onSubmit={handleSubmit} className="task-form">
        <input
          type="text"
          placeholder="Enter task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="task-input"
        />
        <textarea
          placeholder="Enter task description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="task-textarea"
        />
        <button type="submit" className="btn-add">Add Task</button>
      </form>

      {loading ? (
        <p className="loading">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p className="empty">No tasks yet. Create one!</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
              {editingId === task.id ? (
                <div className="edit-form">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="edit-input"
                  />
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="edit-textarea"
                  />
                  <div className="edit-actions">
                    <button onClick={() => handleUpdate(task.id)} className="btn-save">Save</button>
                    <button onClick={cancelEdit} className="btn-cancel">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="task-content">
                  <input
                    type="checkbox"
                    checked={task.completed || false}
                    onChange={() => handleToggleComplete(task)}
                    className="task-checkbox"
                  />
                  <div className="task-text">
                    <span className="task-title">{task.title}</span>
                    {task.description && <p className="task-description">{task.description}</p>}
                  </div>
                  <div className="task-actions">
                    <button onClick={() => startEdit(task)} className="btn-edit">Edit</button>
                    <button onClick={() => handleDelete(task.id)} className="btn-delete">Delete</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default TaskManager;