import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import TaskFormModal from '../components/TaskFormModal'; 

const TaskListPage = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState(null);

    const STATUS_OPTIONS = ['All', 'Belum Dimulai', 'Sedang Dikerjakan', 'Selesai'];

    const fetchTasks = async (status = 'All') => {
        setLoading(true);
        setError(null);
        try {
            // Filter hanya dikirim jika status bukan 'All'
            const endpoint = status === 'All' ? '/tasks' : `/tasks?status=${status}`; 
            const response = await api.get(endpoint);
            setTasks(response.data);
        } catch (err) {
            setError('Gagal memuat daftar tugas. Coba reload.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks(filterStatus);
    }, [filterStatus]);

    const handleTaskCreated = () => {
        setIsModalOpen(false);
        fetchTasks(filterStatus); // Refresh data setelah tugas baru dibuat
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Apakah Anda yakin ingin menghapus tugas ini secara permanen?")) return;
        try {
            await api.delete(`/tasks/${id}`);
            fetchTasks(filterStatus); // Refresh data
        } catch (err) {
            alert('Gagal menghapus tugas. Coba lagi.');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Selesai': return 'bg-green-100 text-green-800';
            case 'Sedang Dikerjakan': return 'bg-yellow-100 text-yellow-800';
            case 'Belum Dimulai': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) return <div className="text-center p-8">Memuat daftar tugas...</div>;
    if (error) return <div className="text-center p-8 text-red-600">{error}</div>;

    return (
        <div className="bg-white p-6 shadow-lg rounded-lg">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Team Task List</h2>
            
            {/* Filter dan Tombol Tambah */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 space-y-3 sm:space-y-0">
                <div className="flex items-center space-x-3">
                    <label className="text-gray-700 font-medium mr-2 hidden sm:block">Filter Status:</label>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500"
                    >
                        {STATUS_OPTIONS.map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition duration-150 shadow-md"
                >
                    + Add New Task
                </button>
            </div>

            {/* Tabel Tugas */}
            <div className="overflow-x-auto">
                {tasks.length === 0 ? (
                    <p className="text-center py-8 text-gray-500">Tidak ada tugas yang ditemukan untuk status "{filterStatus}".</p>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                                <th className="px-6 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {tasks.map((task) => (
                                <tr key={task.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {/* Link ke halaman detail */}
                                        <Link to={`/tasks/${task.id}`} className="text-blue-600 hover:text-blue-800 hover:underline">
                                            {task.title}
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.assigned_to}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(task.status)}`}>
                                            {task.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.due_date ? task.due_date.substring(0, 10) : 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button 
                                            onClick={() => handleDelete(task.id)}
                                            className="text-red-600 hover:text-red-900 ml-4 transition duration-150"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal Tambah Tugas (selalu mode CREATE karena initialData kosong) */}
            <TaskFormModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)}
                onSuccess={handleTaskCreated}
            />
        </div>
    );
};

export default TaskListPage;