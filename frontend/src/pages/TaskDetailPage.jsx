import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import TaskFormModal from '../components/TaskFormModal';

const TaskDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [task, setTask] = useState(null);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchTaskDetail = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get(`/tasks/${id}`);
            // Karena backend mengembalikan objek {task: ..., logs: ...}
            setTask(response.data.task); 
            setLogs(response.data.logs);
        } catch (err) {
            setError(err.response?.data?.error || "Gagal memuat detail tugas. ID mungkin tidak valid.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTaskDetail();
    }, [id]);

    const handleUpdateSuccess = () => {
        setIsModalOpen(false);
        fetchTaskDetail(); // Muat ulang data setelah update
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Selesai': return 'bg-green-600';
            case 'Sedang Dikerjakan': return 'bg-yellow-600';
            case 'Belum Dimulai': return 'bg-red-600';
            default: return 'bg-gray-600';
        }
    };
    
    if (loading) return <div className="text-center p-8">Memuat Detail Tugas...</div>;
    if (error) return <div className="text-center p-8 text-red-600">{error} <button onClick={() => navigate('/tasks')} className="text-blue-600 underline ml-2">Kembali ke Daftar</button></div>;
    if (!task) return null; 

    return (
        <div className="bg-white p-6 shadow-lg rounded-lg">
            {/* Header dan Tombol Edit */}
            <div className="flex justify-between items-center mb-6 border-b pb-4">
                <h2 className="text-3xl font-bold text-gray-900">{task.title}</h2>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded transition duration-150 shadow-md"
                >
                    Edit Status/Details
                </button>
            </div>

            {/* Detail Status dan Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-gray-700 mb-8">
                <p><strong>Assigned To:</strong> {task.assigned_to}</p>
                <p><strong>Date Created:</strong> {new Date(task.date_created).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p><strong>Start Date:</strong> {task.start_date ? new Date(task.start_date).toLocaleDateString() : 'N/A'}</p>
                <p><strong>Due Date:</strong> {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'N/A'}</p>
                
                <p className="col-span-full">
                    <strong>Current Status:</strong> 
                    <span className={`ml-2 inline-block px-3 py-1 text-sm font-semibold rounded-full text-white ${getStatusColor(task.status)}`}>
                        {task.status}
                    </span>
                </p>
            </div>

            <hr className="my-8" />

            {/* Task Log History */}
            <h3 className="text-2xl font-semibold mb-4 text-gray-800">Task Log History ({logs.length})</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto p-4 border rounded bg-gray-50">
                {logs.length === 0 ? (
                    <p className="text-gray-500">Belum ada riwayat tugas.</p>
                ) : (
                    logs.map((log) => (
                        <div key={log.log_id} className="p-3 bg-white rounded-md border-l-4 border-gray-300 shadow-sm">
                            <p className="text-xs text-gray-500 mb-1">{new Date(log.timestamp).toLocaleString()}</p>
                            <p className="text-gray-800 font-medium">{log.action}</p>
                            <p className="text-xs text-gray-600">by: {log.user}</p>
                        </div>
                    )).reverse() // Log terbaru di atas
                )}
            </div>

            {/* Modal Edit Task */}
            <TaskFormModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)}
                onSuccess={handleUpdateSuccess}
                initialData={task} // Mengirim data task saat ini untuk mengaktifkan mode EDIT
            />
        </div>
    );
};

export default TaskDetailPage;