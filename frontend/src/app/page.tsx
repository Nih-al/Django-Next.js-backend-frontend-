'use client';

import { useState, useEffect, useMemo } from 'react';
import { Todo, fetchTodos, createTodo, updateTodo, deleteTodo } from '../lib/api';
import styles from './todos.module.css';

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Form input states
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  // Filter & Search states
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline edit states
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Initial load
  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTodos();
      setTodos(data);
    } catch (err) {
      console.error(err);
      setError('Could not connect to the Todo server. Please make sure the backend API is running.');
    } finally {
      setLoading(false);
    }
  };

  // Create Todo
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const addedTodo = await createTodo(newTitle.trim(), newDescription.trim());
      setTodos((prev) => [addedTodo, ...prev]);
      setNewTitle('');
      setNewDescription('');
    } catch (err) {
      console.error(err);
      alert('Error creating todo. Please try again.');
    }
  };

  // Toggle Todo Status
  const handleToggle = async (todo: Todo) => {
    try {
      const updated = await updateTodo(todo.id, { completed: !todo.completed });
      setTodos((prev) =>
        prev.map((t) => (t.id === todo.id ? updated : t))
      );
    } catch (err) {
      console.error(err);
      alert('Error toggling todo status.');
    }
  };

  // Delete Todo
  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
      alert('Error deleting todo.');
    }
  };

  // Edit Initiator
  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
    setEditDescription(todo.description);
  };

  // Cancel Edit
  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
  };

  // Save Edit
  const handleSaveEdit = async (id: number) => {
    if (!editTitle.trim()) return;
    try {
      const updated = await updateTodo(id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
      });
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? updated : t))
      );
      cancelEdit();
    } catch (err) {
      console.error(err);
      alert('Error saving todo edits.');
    }
  };

  // Progress metrics
  const progressMetrics = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percentage };
  }, [todos]);

  // Filters + Search calculation
  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      // 1. Filter status
      if (filter === 'active' && todo.completed) return false;
      if (filter === 'completed' && !todo.completed) return false;

      // 2. Filter search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          todo.title.toLowerCase().includes(query) ||
          todo.description.toLowerCase().includes(query)
        );
      }

      return true;
    });
  }, [todos, filter, searchQuery]);

  // Helper date formatting
  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return '';
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.logo}>ZenTodo</h1>
        <p className={styles.subtitle}>
          Strictly <span>JSON API</span> + <span>Next.js</span> Serverless Client
        </p>
      </header>

      <main className={`${styles.mainCard} glass-panel`}>
        {/* Progress Tracker */}
        <div className={styles.progressContainer}>
          <div className={styles.progressHeader}>
            <span>Task Completion</span>
            <span className={styles.progressCount}>
              {progressMetrics.completed} of {progressMetrics.total} ({progressMetrics.percentage}%)
            </span>
          </div>
          <div className={styles.progressBarTrack}>
            <div
              className={styles.progressBarFill}
              style={{ width: `${progressMetrics.percentage}%` }}
            ></div>
          </div>
        </div>

        {/* Create Todo Form */}
        <form onSubmit={handleCreate} className={styles.form}>
          <div className={styles.inputGroup}>
            <input
              type="text"
              className={styles.input}
              placeholder="Enter Task..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>
          <div className={styles.inputGroup}>
            <textarea
              className={`${styles.input} styles.textarea`}
              placeholder="Task description(optional)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />
          </div>
          <div className={styles.formActions}>
            <button type="submit" className={styles.submitBtn}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                style={{ width: '18px', height: '18px' }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add Task
            </button>
          </div>
        </form>

        {/* Controls: Filter Tabs + Search bar */}
        <div className={styles.controls}>
          <div className={styles.filters}>
            {(['all', 'active', 'completed'] as const).map((type) => {
              const count =
                type === 'all'
                  ? todos.length
                  : type === 'active'
                    ? todos.filter((t) => !t.completed).length
                    : todos.filter((t) => t.completed).length;

              return (
                <button
                  key={type}
                  className={`${styles.filterBtn} ${filter === type ? styles.activeFilter : ''}`}
                  onClick={() => setFilter(type)}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)} ({count})
                </button>
              );
            })}
          </div>

          <div className={styles.searchWrapper}>
            <svg
              className={styles.searchIcon}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.637z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search tasks..."
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Todo List Content */}
        {loading ? (
          <div className={styles.loaderWrapper}>
            <div className={styles.spinner}></div>
          </div>
        ) : error ? (
          <div className={styles.emptyState} style={{ borderColor: 'rgba(244, 63, 94, 0.2)' }}>
            <div className={styles.emptyIconWrapper} style={{ color: 'var(--accent-rose)', borderColor: 'rgba(244, 63, 94, 0.2)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={styles.emptyIcon}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
            <div className={styles.emptyText}>{error}</div>
            <button
              onClick={loadTodos}
              className={styles.cancelBtn}
              style={{ marginTop: '14px', borderColor: 'var(--accent-indigo)' }}
            >
              Try Reconnecting
            </button>
          </div>
        ) : filteredTodos.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIconWrapper}>
              <svg
                className={styles.emptyIcon}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"
                />
              </svg>
            </div>
            <div className={styles.emptyText}>All clear! Enjoy your Zen moment.</div>
            <div className={styles.emptySubtext}>
              {searchQuery ? 'No tasks matched your search query.' : 'Add your tasks above to get started.'}
            </div>
          </div>
        ) : (
          <div className={styles.todoList}>
            {filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className={`${styles.todoItem} ${todo.completed ? styles.todoItemCompleted : ''}`}
              >
                {editingId === todo.id ? (
                  // Inline Edit Layout
                  <div className={styles.editForm}>
                    <input
                      type="text"
                      className={styles.input}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                    />
                    <textarea
                      className={`${styles.input} styles.textarea`}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                    />
                    <div className={styles.editFormActions}>
                      <button
                        onClick={() => handleSaveEdit(todo.id)}
                        className={styles.saveBtn}
                      >
                        Save
                      </button>
                      <button onClick={cancelEdit} className={styles.cancelBtn}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // Display Layout
                  <>
                    {/* Custom animated checkbox */}
                    <label className={styles.checkboxWrapper}>
                      <input
                        type="checkbox"
                        className={styles.checkboxInput}
                        checked={todo.completed}
                        onChange={() => handleToggle(todo)}
                      />
                      <span className={styles.checkmark}>
                        <svg
                          className={styles.checkIcon}
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={3}
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      </span>
                    </label>

                    {/* Todo Text Content */}
                    <div className={styles.todoContent}>
                      <span
                        className={`${styles.todoTitle} ${todo.completed ? styles.todoTitleCompleted : ''
                          }`}
                      >
                        {todo.title}
                      </span>
                      {todo.description && (
                        <p
                          className={`${styles.todoDescription} ${todo.completed ? styles.todoDescriptionCompleted : ''
                            }`}
                        >
                          {todo.description}
                        </p>
                      )}
                      <div className={styles.todoMeta}>
                        <span>Created {formatDate(todo.created_at)}</span>
                        {todo.updated_at !== todo.created_at && (
                          <>
                            <span>•</span>
                            <span>Edited {formatDate(todo.updated_at)}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Todo Action Buttons */}
                    <div className={styles.todoActions}>
                      <button
                        onClick={() => startEdit(todo)}
                        className={`${styles.actionBtn} ${styles.editBtn}`}
                        title="Edit Task"
                      >
                        <svg
                          className={styles.actionIcon}
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.83 20.04a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(todo.id)}
                        className={`${styles.actionBtn} ${styles.deleteBtn}`}
                        title="Delete Task"
                      >
                        <svg
                          className={styles.actionIcon}
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                          />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
