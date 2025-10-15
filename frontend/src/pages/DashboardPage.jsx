import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import DashboardCard from '../components/DashboardCard';

const DashboardPage = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await api.get('/metrics');
        setMetrics(response.data);
      } catch (err) {
        setError("Gagal mengambil data metrik. Pastikan backend berjalan.");
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) return <div className="text-center p-8">Memuat Data Dashboard...</div>;
  if (error) return <div className="text-center p-8 text-red-600">{error}</div>;

  const { total_tasks, status_summary, team_activity } = metrics;
  
  // Konversi objek team_activity menjadi array dan urutkan
  const teamActivityArray = Object.entries(team_activity).map(([name, data]) => ({
    name,
    ...data,
  })).sort((a, b) => b.total - a.total); // Urutkan berdasarkan total task

  return (
    <div>
      <h2 className="text-3xl font-extrabold mb-6 text-gray-900">Team Performance Overview</h2>
      
      {/* Kartu Ringkasan Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <DashboardCard title="Total Tasks" value={total_tasks} color="bg-indigo-600" />
        <DashboardCard title="In Progress" value={status_summary.in_progress} color="bg-yellow-600" />
        <DashboardCard title="Completed" value={status_summary.completed} color="bg-green-600" />
      </div>

      {/* Tabel Aktivitas Tim */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Team Activity Snapshot</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">In Progress</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {teamActivityArray.map((member) => (
                <tr key={member.name}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{member.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{member.total}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-700">{member.in_progress}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-green-700">{member.completed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;