import React from 'react';

const DashboardCard = ({ title, value, color }) => {
  return (
    <div className={`p-6 rounded-lg shadow-lg text-white ${color} transition duration-300 hover:shadow-xl`}>
      <p className="text-sm font-medium opacity-80">{title}</p>
      <p className="text-4xl font-bold mt-2">{value}</p>
    </div>
  );
};

export default DashboardCard;