import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';

const StatCard = ({ label, value, color, icon }) => (
  <div className="card flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </div>
);

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Good {getGreeting()}, {user?.name?.split(' ')[0]}!
        </h2>
        <p className="text-gray-500 text-sm mt-1">Here's what's happening with your projects.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Projects" value={data.totalProjects} color="bg-blue-500" icon="📁" />
        <StatCard label="Total Tasks" value={data.totalTasks} color="bg-indigo-500" icon="✅" />
        <StatCard label="My Tasks" value={data.myTasks} color="bg-purple-500" icon="👤" />
        <StatCard label="Overdue Tasks" value={data.overdueTasks} color="bg-red-500" icon="⚠️" />
        {isAdmin && (
          <StatCard label="Total Users" value={data.totalUsers} color="bg-green-500" icon="👥" />
        )}
      </div>

      {/* Task status breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">Tasks by Status</h3>
          <div className="space-y-3">
            {Object.entries(data.tasksByStatus).map(([status, count]) => {
              const pct = data.totalTasks ? Math.round((count / data.totalTasks) * 100) : 0;
              const colors = {
                'To Do': 'bg-gray-300',
                'In Progress': 'bg-blue-400',
                'Done': 'bg-green-400',
              };
              return (
                <div key={status}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{status}</span>
                    <span className="font-medium text-gray-800">{count} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors[status]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent tasks */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-700">My Recent Tasks</h3>
            <Link to="/tasks" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          {data.recentTasks.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No tasks assigned to you yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentTasks.map((task) => (
                <div key={task._id} className="flex items-start justify-between gap-2 py-2 border-b border-gray-50 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{task.title}</p>
                    <p className="text-xs text-gray-400">{task.project?.name}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={task.status} />
                    {task.dueDate && (
                      <span className="text-xs text-gray-400">
                        {format(parseISO(task.dueDate), 'MMM d')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
