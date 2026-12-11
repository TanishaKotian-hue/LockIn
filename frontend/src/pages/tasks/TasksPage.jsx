import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Plus,
  Calendar,
  Filter,
  Trash2,
  Edit3,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getTasks, createTask, updateTask, deleteTask } from '../../api/tasks';
import { getMyGroups } from '../../api/groups';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

export function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Create / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    deadline: '',
    priority: 'Medium',
    status: 'Pending',
    group: '',
    isGroupTask: false,
  });
  const [groups, setGroups] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (priorityFilter !== 'All') params.priority = priorityFilter;

      const res = await getTasks(params);
      const data = res.data?.tasks || res.data || [];
      setTasks(data);
    } catch (err) {
      console.error('Failed to load tasks', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [statusFilter, priorityFilter]);

  useEffect(() => {
    getMyGroups()
      .then((res) => setGroups(res.data?.groups || res.data || []))
      .catch(() => {});
  }, []);

  const openCreateModal = () => {
    setEditingTask(null);
    setForm({
      title: '',
      description: '',
      deadline: '',
      priority: 'Medium',
      status: 'Pending',
      group: '',
      isGroupTask: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title || '',
      description: task.description || '',
      deadline: task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
      priority: task.priority || 'Medium',
      status: task.status || 'Pending',
      group: task.group?._id || task.group || '',
      isGroupTask: Boolean(task.isGroupTask),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Task title is required');
      return;
    }

    try {
      setSubmitting(true);
      if (editingTask) {
        await updateTask(editingTask._id, form);
        toast.success('Task updated');
      } else {
        await createTask(form);
        toast.success('Task created');
      }
      setIsModalOpen(false);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
      await updateTask(task._id, { status: nextStatus });
      toast.success(nextStatus === 'Completed' ? 'Task completed!' : 'Task reopened');
      fetchTasks();
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(taskId);
      toast.success('Task deleted');
      fetchTasks();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-text">Study Planner & Tasks</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Organize coursework deadlines, track progress & manage study tasks.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/tasks/calendar">
            <Button variant="secondary">
              <Calendar className="h-4 w-4 mr-1.5" />
              Calendar View
            </Button>
          </Link>
          <Button variant="primary" onClick={openCreateModal}>
            <Plus className="h-4 w-4 mr-1.5" />
            New Task
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-surface p-3 rounded-2xl border border-border">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-text-muted">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-border bg-input px-3 py-1.5 text-xs font-semibold text-text focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-text-muted">Priority:</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-border bg-input px-3 py-1.5 text-xs font-semibold text-text focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : tasks.length > 0 ? (
        <div className="space-y-3">
          {tasks.map((task) => {
            const isCompleted = task.status === 'Completed';
            const isOverdue =
              task.deadline &&
              new Date(task.deadline) < new Date() &&
              !isCompleted;

            return (
              <div
                key={task._id}
                className={`rounded-2xl border bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                  isOverdue
                    ? 'border-l-4 border-l-danger border-border'
                    : 'border-border'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(task)}
                    className="mt-0.5 text-text-muted hover:text-accent transition-colors cursor-pointer shrink-0"
                  >
                    <CheckCircle2
                      className={`h-5 w-5 ${
                        isCompleted ? 'text-accent fill-accent/20' : ''
                      }`}
                    />
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-sm font-semibold text-text truncate ${
                          isCompleted ? 'line-through text-text-muted' : ''
                        }`}
                      >
                        {task.title}
                      </h3>
                      {isOverdue && (
                        <Badge variant="danger" className="text-[10px]">
                          Overdue
                        </Badge>
                      )}
                      {task.group?.name && (
                        <span className="text-[10px] text-text-muted bg-surface-2 px-2 py-0.5 rounded-full border border-border">
                          {task.group.name}
                        </span>
                      )}
                    </div>

                    {task.description && (
                      <p className="text-xs text-text-muted mt-1 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex items-center gap-3 mt-2 text-[11px] text-text-muted">
                      {task.deadline && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />

                  <button
                    type="button"
                    onClick={() => openEditModal(task)}
                    className="p-1.5 text-text-muted hover:text-text rounded-lg hover:bg-surface-2 cursor-pointer"
                    title="Edit task"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(task._id)}
                    className="p-1.5 text-text-muted hover:text-danger rounded-lg hover:bg-surface-2 cursor-pointer"
                    title="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description="You're all caught up! Create study tasks or assignment reminders to stay organized."
          action={{ label: 'Create Task', onClick: openCreateModal }}
        />
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Create Study Task'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Task Title"
            placeholder="e.g. Complete Week 4 Calculus Problem Set"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />

          <Textarea
            label="Description (Optional)"
            placeholder="Add notes, problem numbers, or reference links..."
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Deadline Date"
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />

            <Select
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              options={[
                { value: 'Low', label: 'Low Priority' },
                { value: 'Medium', label: 'Medium Priority' },
                { value: 'High', label: 'High Priority' },
              ]}
            />

            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: 'Pending', label: 'Pending' },
                { value: 'In Progress', label: 'In Progress' },
                { value: 'Completed', label: 'Completed' },
              ]}
            />
          </div>

          <Select
            label="Associate with Study Group (Optional)"
            value={form.group}
            onChange={(e) => setForm({ ...form, group: e.target.value })}
            options={[
              { value: '', label: 'Personal Task' },
              ...groups.map((g) => ({ value: g._id, label: g.name })),
            ]}
          />

          {form.group && (
            <label className="flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
              <input
                type="checkbox"
                checked={form.isGroupTask}
                onChange={(e) => setForm({ ...form, isGroupTask: e.target.checked })}
                className="rounded border-border bg-input text-primary focus:ring-primary"
              />
              <span>Assign as group task to all group members</span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {editingTask ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default TasksPage;
