import React from 'react';

const statusConfig = {
  'To Do':      { bg: 'bg-gray-100',   text: 'text-gray-700'  },
  'In Progress':{ bg: 'bg-blue-100',   text: 'text-blue-700'  },
  'Done':       { bg: 'bg-green-100',  text: 'text-green-700' },
};

const priorityConfig = {
  Low:    { bg: 'bg-slate-100',  text: 'text-slate-600' },
  Medium: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  High:   { bg: 'bg-red-100',    text: 'text-red-700'   },
};

export function StatusBadge({ status }) {
  const cfg = statusConfig[status] || statusConfig['To Do'];
  return (
    <span className={`badge ${cfg.bg} ${cfg.text}`}>{status}</span>
  );
}

export function PriorityBadge({ priority }) {
  const cfg = priorityConfig[priority] || priorityConfig.Medium;
  return (
    <span className={`badge ${cfg.bg} ${cfg.text}`}>{priority}</span>
  );
}
