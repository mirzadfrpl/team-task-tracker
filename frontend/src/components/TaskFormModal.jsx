import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const TaskFormModal = ({ isOpen, onClose, onSuccess, initialData = {} }) => {
    // Tentukan apakah modal ini digunakan untuk editing (ID sudah ada)
    const isEditing = initialData.id != null;

    const [formData, setFormData] = useState({
        title: '',
        assigned_to: '',
        start_date: '',
        due_date: '',
        status: 'Belum Dimulai',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const STATUS_OPTIONS = ['Belum Dimulai', 'Sedang Dikerjakan', 'Selesai'];

    // Update form data ketika initialData berubah (saat modal dibuka untuk edit)
    useEffect(() => {
        if (isEditing) {
            setFormData({
                title: initialData.title || '',
                assigned_to: initialData.assigned_to || '',
                // Format tanggal untuk input type="date"
                start_date: initialData.start_date ? initialData.start_date.substring(0, 10) : '', 
                due_date: initialData.due_date ? initialData.due_date.substring(0, 10) : '',
                status: initialData.status || 'Belum Dimulai',
            });
        } else {
             // Reset form untuk mode Create
             setFormData({ title: '', assigned_to: '', start_date: '', due_date: '', status: 'Belum Dimulai' });
        }
    }, [initialData, isEditing]);


    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // API membutuhkan format tanggal penuh (misalnya: YYYY-MM-DD HH:MM:SS)
        const payload = {
            ...formData,
            // Jika tanggal ada, tambahkan waktu default agar backend PHP tidak error
            start_date: formData.start_date ? `${formData.start_date} 09:00:00` : null,
            due_date: formData.due_date ? `${formData.due_date} 17:00:00` : null,
        };

        try {
            if (isEditing) {
                // Gunakan PUT untuk update
                await api.put(`/tasks/${initialData.id}`, payload);
            } else {
                // Gunakan POST untuk create
                await api.post('/tasks', payload);
            }
            onSuccess(); // Panggil fungsi sukses (misalnya untuk refresh list)
        } catch (err) {
            setError(err.response?.data?.error || `Gagal ${isEditing ? 'mengupdate' : 'membuat'} tugas. Harap coba lagi.`);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 overflow-y-auto h-full w-full z-50 flex justify-center items-center">
            <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-md transform transition-all duration-300 scale-100">
                <h3 className="text-xl font-bold mb-4">{isEditing ? `Edit Task ID: ${initialData.id}` : 'Create New Task'}</h3>
                
                {error && <div className="p-2 mb-4 bg-red-100 text-red-700 rounded text-sm">{error}</div>}
                
                <form onSubmit={handleSubmit}>
                    {/* Form Fields */}
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-1">Title</label>
                        <input name="title" value={formData.title} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded focus:ring-blue-500" required />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-1">Assigned To</label>
                        <input name="assigned_to" value={formData.assigned_to} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded focus:ring-blue-500" required />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-1">Start Date</label>
                            <input type="date" name="start_date" value={formData.start_date} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded" />
                        </div>
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-1">Due Date</label>
                            <input type="date" name="due_date" value={formData.due_date} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded" />
                        </div>
                    </div>
                    
                    {isEditing && (
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-bold mb-1">Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded">
                                {STATUS_OPTIONS.map(status => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Buttons */}
                    <div className="flex justify-end space-x-3 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-100 transition duration-150">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 disabled:opacity-50 transition duration-150">
                            {loading ? 'Saving...' : (isEditing ? 'Save Changes' : 'Create Task')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskFormModal;