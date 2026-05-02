import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import TaskCard from '../components/TaskCard';
import toast from 'react-hot-toast';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addMemberModal, setAddMemberModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState('');

  const fetchData = async () => {
    try {
      const [projRes, taskRes] = await Promise.all([
        API.get(`/projects/${id}`),
        API.get(`/tasks?project=${id}&limit=50`),
      ]);
      setProject(projRes.data.project);
      setTasks(taskRes.data.tasks);

      if (isAdmin) {
        const usersRes = await API.get('/auth/users');
        setAllUsers(usersRes.data.users);
      }
    } catch {
      toast.error('Failed to load project');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleStatusChange = async (taskId, status) => {
    try {
      const { data } = await API.put(`/tasks/${taskId}`, { status });
      setTasks((t) => t.map((task) => (task._id === taskId ? data.task : task)));
      toast.success(`Moved to ${status}`);
    } catch {
      toast.error('Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await API.delete(`/tasks/${taskId}`);
      setTasks((t) => t.filter((task) => task._id !== taskId));
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post(`/projects/${id}/members`, { userId: selectedUser });
      setProject(data.project);
      setAddMemberModal(false);
      setSelectedUser('');
      toast.success('Member added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Remove this member from the project?')) return;
    try {
      const { data } = await API.delete(`/projects/${id}/members/${userId}`);
      setProject(data.project);
      toast.success('Member removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!project) return null;

  const nonMembers = allUsers.filter(
    (u) => !project.members.some((m) => m._id === u._id)
  );

  const tasksByStatus = {
    'To Do': tasks.filter((t) => t.status === 'To Do'),
    'In Progress': tasks.filter((t) => t.status === 'In Progress'),
    'Done': tasks.filter((t) => t.status === 'Done'),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/projects')}
            className="text-sm text-gray-400 hover:text-gray-600 mb-1 flex items-center gap-1"
          >
            ← Projects
          </button>
          <h2 className="text-2xl font-bold text-gray-800">{project.name}</h2>
          {project.description && (
            <p className="text-gray-500 text-sm mt-1">{project.description}</p>
          )}
        </div>
        {isAdmin && (
          <button
            onClick={() => navigate(`/tasks/new?project=${id}`)}
            className="btn-primary flex items-center gap-2 shrink-0"
          >
            + Add Task
          </button>
        )}
      </div>

      {/* Members */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-700">Team Members ({project.members.length})</h3>
          {isAdmin && (
            <button
              onClick={() => setAddMemberModal(true)}
              className="text-sm text-blue-600 hover:underline"
            >
              + Add Member
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          {project.members.map((member) => (
            <div
              key={member._id}
              className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full"
            >
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                {member.name[0].toUpperCase()}
              </div>
              <span className="text-sm text-gray-700">{member.name}</span>
              <span className="text-xs text-gray-400 capitalize">({member.role})</span>
              {isAdmin && project.createdBy._id !== member._id && (
                <button
                  onClick={() => handleRemoveMember(member._id)}
                  className="text-gray-300 hover:text-red-500 transition-colors ml-1"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Kanban-style task columns */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-4">Tasks ({tasks.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {Object.entries(tasksByStatus).map(([status, statusTasks]) => (
            <div key={status}>
              <div className="flex items-center gap-2 mb-3">
                <h4 className="text-sm font-semibold text-gray-600">{status}</h4>
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                  {statusTasks.length}
                </span>
              </div>
              <div className="space-y-3">
                {statusTasks.length === 0 ? (
                  <p className="text-sm text-gray-300 text-center py-8 border-2 border-dashed border-gray-100 rounded-xl">
                    No tasks
                  </p>
                ) : (
                  statusTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDeleteTask}
                      isAdmin={isAdmin}
                      currentUserId={user._id}
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Member Modal */}
      <Modal open={addMemberModal} onClose={() => setAddMemberModal(false)} title="Add Team Member">
        <form onSubmit={handleAddMember} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select User</label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="input"
              required
            >
              <option value="">-- Select a user --</option>
              {nonMembers.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email}) — {u.role}
                </option>
              ))}
            </select>
            {nonMembers.length === 0 && (
              <p className="text-sm text-gray-400 mt-2">All users are already members.</p>
            )}
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setAddMemberModal(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={!selectedUser} className="btn-primary flex-1">
              Add Member
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
