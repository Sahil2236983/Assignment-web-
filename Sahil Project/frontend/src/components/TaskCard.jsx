import React from 'react';
import { format, isPast, parseISO } from 'date-fns';
import { StatusBadge, PriorityBadge } from './StatusBadge';

export default function TaskCard({ task, onStatusChange, onDelete, isAdmin, currentUserId }) {
  const isOverdue = task.dueDate && isPast(parseISO(task.dueDate)) && task.status !== 'Done';
  const canUpdateStatus = isAdmin || task.assignedTo?._id === currentUserId;

  const nextStatus = {
    'To Do': 'In Progress',
    'In Progress': 'Done',
    'Done': 'To Do',
  };

  return (
    <div className={`card hover:shadow-md transition-shadow ${isOverdue ? 'border-red-200' : ''}`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="font-semibold text-gray-800 leading-snug">{task.title}</h3>
        <div className="flex gap-2 shrink-0">
          <PriorityBadge priority={task.priority} />
          <StatusBadge status={task.status} />
        </div>
      </div>

      {task.description && (
        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{task.description}</p>
      )}

      <div className="text-xs text-gray-400 space-y-1 mb-4">
        {task.project?.name && (
          <div className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            {task.project.name}
          </div>
        )}
        {task.assignedTo && (
          <div className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {task.assignedTo.name}
          </div>
        )}
        {task.dueDate && (
          <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-500 font-medium' : ''}`}>
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {isOverdue ? 'Overdue · ' : ''}
            {format(parseISO(task.dueDate), 'MMM d, yyyy')}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {canUpdateStatus && task.status !== 'Done' && (
          <button
            onClick={() => onStatusChange(task._id, nextStatus[task.status])}
            className="text-xs btn-primary py-1.5"
          >
            Move to {nextStatus[task.status]}
          </button>
        )}
        {canUpdateStatus && task.status === 'Done' && (
          <button
            onClick={() => onStatusChange(task._id, 'To Do')}
            className="text-xs btn-secondary py-1.5"
          >
            Reopen
          </button>
        )}
        {isAdmin && (
          <button
            onClick={() => onDelete(task._id)}
            className="text-xs text-red-500 hover:text-red-700 ml-auto"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
