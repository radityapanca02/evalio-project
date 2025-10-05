import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Toast from './Toast';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeSession, setActiveSession] = useState(null);
    const [nilai, setNilai] = useState('');
    const [selectedAbsen, setSelectedAbsen] = useState('');
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    useEffect(() => {
        fetchActiveSession();
    }, []);

    const fetchActiveSession = async () => {
        try {
            const response = await axios.get('http://localhost:8000/api/sesi/active');
            setActiveSession(response.data.data);
        } catch (error) {
            console.error('Error fetching session:', error);
        }
    };

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
    };

    const handleSubmitNilai = async (e) => {
        e.preventDefault();
        if (!selectedAbsen || !nilai) {
            showToast('Harap pilih absen dan isi nilai', 'error');
            return;
        }

        setLoading(true);
        try {
            await axios.post('http://localhost:8000/api/nilai/input', {
                absen_siswa: parseInt(selectedAbsen),
                nilai: parseFloat(nilai)
            });

            showToast('Nilai berhasil disimpan!');
            setNilai('');
            setSelectedAbsen('');
        } catch (error) {
            showToast(error.response?.data?.message || 'Terjadi kesalahan', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Filter absen yang bisa dinilai
    const getAvailableAbsen = () => {
        if (!activeSession?.absen_dinilai) return [];

        // Jika user adalah siswa, filter dirinya sendiri
        if (user.role === 'siswa') {
            return activeSession.absen_dinilai.filter(absen => absen !== user.absen);
        }

        // Jika user adalah guru, bisa nilai semua absen
        return activeSession.absen_dinilai;
    };

    const availableAbsen = getAvailableAbsen();

    // Navigation handlers
    const handleLeaderboardClick = () => {
        navigate('/leaderboard');
    };

    const handleAdminClick = () => {
        navigate('/admin');
    };

    const handleLihatNilaiClick = () => {
        navigate('/nilai');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {user.role === 'admin' ? 'Dashboard Admin' :
                                user.role === 'guru' ? 'Dashboard Guru' : 'Dashboard Siswa'}
                        </h1>
                        <p className="text-gray-600">Selamat datang, {user.nama}</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        {user.role === 'siswa' && (
                            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                                Absen: {user.absen}
                            </span>
                        )}
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${user.role === 'admin' ? 'bg-red-100 text-red-800' :
                                user.role === 'guru' ? 'bg-purple-100 text-purple-800' :
                                    'bg-green-100 text-green-800'
                            }`}>
                            {user.role}
                        </span>
                        <button
                            onClick={logout}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Session Status */}
                <div className="mb-8">
                    <div className={`p-6 rounded-lg shadow ${activeSession ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'
                        }`}>
                        <h2 className="text-lg font-semibold mb-2">
                            Status Sesi Penilaian
                        </h2>
                        <p>
                            {activeSession
                                ? `Sesi aktif: ${activeSession.nama_sesi} - Menilai absen: ${activeSession.absen_dinilai.join(', ')}`
                                : 'Tidak ada sesi penilaian aktif'
                            }
                        </p>
                    </div>
                </div>

                {/* Input Nilai Form - Tampilkan untuk siswa dan guru */}
                {(user.role === 'siswa' || user.role === 'guru') && activeSession && availableAbsen.length > 0 && (
                    <div className="bg-white p-6 rounded-lg shadow mb-8">
                        <h2 className="text-xl font-semibold mb-4">Input Nilai</h2>
                        <form onSubmit={handleSubmitNilai} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Pilih Absen yang Dinilai
                                    </label>
                                    <select
                                        value={selectedAbsen}
                                        onChange={(e) => setSelectedAbsen(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    >
                                        <option value="">Pilih Absen</option>
                                        {availableAbsen.map(absen => (
                                            <option key={absen} value={absen}>
                                                Absen {absen}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Nilai (0-100)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.1"
                                        value={nilai}
                                        onChange={(e) => setNilai(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Contoh: 85.5"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md transition-colors disabled:opacity-50"
                            >
                                {loading ? 'Menyimpan...' : 'Simpan Nilai'}
                            </button>
                        </form>
                    </div>
                )}

                {/* Navigation */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div
                        onClick={handleLeaderboardClick}
                        className="bg-white p-6 rounded-lg shadow cursor-pointer hover:shadow-md transition-shadow"
                    >
                        <h3 className="text-lg font-semibold mb-2">Lihat Leaderboard</h3>
                        <p className="text-gray-600">Lihat peringkat dan nilai siswa</p>
                    </div>

                    {/* Tampilkan untuk guru dan admin */}
                    {(user.role === 'guru' || user.role === 'admin') && (
                        <div
                            onClick={handleLihatNilaiClick}
                            className="bg-white p-6 rounded-lg shadow cursor-pointer hover:shadow-md transition-shadow"
                        >
                            <h3 className="text-lg font-semibold mb-2">Lihat Semua Nilai</h3>
                            <p className="text-gray-600">Lihat detail nilai semua siswa</p>
                        </div>
                    )}

                    {user.role === 'admin' && (
                        <div
                            onClick={handleAdminClick}
                            className="bg-white p-6 rounded-lg shadow cursor-pointer hover:shadow-md transition-shadow"
                        >
                            <h3 className="text-lg font-semibold mb-2">Panel Admin</h3>
                            <p className="text-gray-600">Kelola sistem penilaian</p>
                        </div>
                    )}
                </div>
            </main>

            {toast.show && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ show: false, message: '', type: '' })}
                />
            )}
        </div>
    );
};

export default Dashboard;