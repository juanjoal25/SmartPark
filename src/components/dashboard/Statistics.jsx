import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const Statistics = ({ data }) => {
  const getTrendIcon = (trend) => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (trend < 0) return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-600" />;
  };

  const getTrendColor = (trend) => {
    if (trend > 0) return 'text-green-600';
    if (trend < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {data.map((stat, index) => (
        <div key={index} className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
              <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
            </div>
            {stat.trend !== undefined && (
              <div className="flex items-center gap-1">
                {getTrendIcon(stat.trend)}
                <span className={`text-sm font-medium ${getTrendColor(stat.trend)}`}>
                  {Math.abs(stat.trend)}%
                </span>
              </div>
            )}
          </div>
          
          <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.label}</h3>
          <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
          
          {stat.subtitle && (
            <p className="text-xs text-gray-500 mt-2">{stat.subtitle}</p>
          )}
        </div>
      ))}
    </div>
  );
};

export default Statistics;