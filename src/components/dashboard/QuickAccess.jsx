import React from 'react';
import { useNavigate } from 'react-router-dom';

const QuickAccess = ({ actions }) => {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {actions.map((action, index) => (
        <button
          key={index}
          onClick={() => action.path ? navigate(action.path) : action.onClick()}
          className={`${action.color} text-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all transform hover:scale-105`}
        >
          <action.icon className="w-10 h-10 mb-4" />
          <h3 className="text-xl font-bold mb-2">{action.title}</h3>
          <p className="text-sm opacity-90">{action.description}</p>
        </button>
      ))}
    </div>
  );
};

export default QuickAccess;