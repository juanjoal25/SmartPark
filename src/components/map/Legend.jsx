import React from 'react';

const Legend = ({ className }) => {
  const items = [
    { color: '#8b5cf6', label: 'Regular', available: true },
    { color: '#3b82f6', label: 'PMR', available: true },
    { color: '#10b981', label: 'Eléctrico', available: true },
    { color: '#ef4444', label: 'Ocupado', available: false },
  ];

  return (
    <div className={`bg-white rounded-lg shadow-lg p-4 ${className}`}>
      <h3 className="font-bold text-gray-800 mb-3">Leyenda</h3>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <div
              className="w-6 h-6 rounded"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-gray-700">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Legend;