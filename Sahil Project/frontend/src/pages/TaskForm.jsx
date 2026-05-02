import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function TaskForm() {
  const { id } = useParams(); // if editing
  const [searchParams] = useSearchParams();
  const preselectedProject = searchParams.get('project') || '';
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: '',
    description: '',
    project: preselectedProject,
    status: 'To Do',
    priority: 'Medium',
    assignedTo: '',
    dueDate: '',
  });
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const projRes = await API.get('/projects');
        setProjects(projRes.data.projects);

        if (isEditing) {
          const taskRes = await API.get(`/tasks/${id}`);
          const t = taskRes.data.task;
          setForm({
            title: t.title,
            description: t.description || '',
            project: t.project._id,
            status: t.status,
            priority: t.priority,
            assignedTo: t.assignedTo?._id || '',
            dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '',
          });
          setMembers(
            projRes.data.projects.find((p) => p._id === t.project._id)?.members || []
          );
        } else if (preselectedProject) {
          const proj = projRes.data.projects.find((p) => p._id === preselectedProject);
          if (proj) setMembers(proj.members);
        }
      } catch {
        toast.error('Failed to load data');
        navigate('/tasks');
      } finally {
        setFetching(false);
      }
    };
    init();
  }, [id]);

  const handleProjectChange = (projectId) => {
    setForm((f) => ({ ...f, project: projectId, assignedTo: '' }));
    const proj = projects.find((p) => p._id === projectId);
    setMembers(proj?.members || []);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'project') {
      handleProjectChange(value);
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        assignedTo: form.assignedTo || undefined,
        dueDate: form.dueDate || undefined,
      };

      if (isEditing) {
        await API.put(`/tasks/${id}`, payload);
        toast.success('Task updated!');
      } else {
        await API.post('/tasks', payload);
        toast.success('Task created!');
      }
      navigate(preselectedProject ? `/projects/${form.project}` : '/tasks');
    } catch (err) {
      const msg = err.response?.data?.message
        || err.response?.data?.errors?.[0]?.msg
        || 'Failed to save task';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1 mb-2"
        >
          ← Back
        </button>
        <h2 className="text-2xl font-bold text-gray-800">
          {isEditing ? 'Edit Task' : 'Create New Task'}
        </h2>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="input"
              placeholder="Task title"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="input resize-none"
              rows={3}
              placeholder="Describe the task..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project *</label>
              <select
                name="project"
                value={form.project}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="">Select project</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assigned To</label>
              <select
                name="assignedTo"
                value={form.assignedTo}
                onChange={handleChange}
                className="input"
                disabled={!form.project}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="input">
                <option>To Do</option>
                <option>In Progress</option>
                <option>Done</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select name="priority" value={form.priority} onChange={handleChange} className="input">
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                className="input"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Saving...' : isEditing ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
