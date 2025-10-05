/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Toast from './Toast';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('users');
    const [users, setUsers] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [availableAbsen, setAvailableAbsen] = useState([]);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    // Form states
    const [newUser, setNewUser] = useState({ nis: '', nama: '', absen: '', role: 'siswa', password: '' });
    const [newSession, setNewSession] = useState({ nama_sesi: '', absen_dinilai: [] });

    useEffect(() => {
        if (activeTab === 'users') fetchUsers();
        if (activeTab === 'sessions') {
            fetchSessions();
            fetchAvailableAbsen();
        }
    }, [activeTab]);

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
    };

    const fetchUsers = async () => {
        try {
            const response = await axios.get('http://localhost:8000/api/users');
            setUsers(response.data.data);
        } catch (error) {
            showToast('Gagal mengambil data users', 'error');
        }
    };

    const fetchSessions = async () => {
        try {
            const response = await axios.get('http://localhost:8000/api/sesi');
            setSessions(response.data.data);
        } catch (error) {
            showToast('Gagal mengambil data sesi', 'error');
        }
    };

    const fetchAvailableAbsen = async () => {
        try {
            const response = await axios.get('http://localhost:8000/api/sesi/available-absen');
            setAvailableAbsen(response.data.data.absen_tersedia);
        } catch (error) {
            console.error('Error fetching available absen:', error);
            showToast('Gagal mengambil data absen tersedia', 'error');
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await axios.post('http://localhost:8000/api/users', newUser);
            showToast('User berhasil dibuat');
            setNewUser({ nis: '', nama: '', absen: '', role: 'siswa', password: '' });
            fetchUsers();
            fetchAvailableAbsen(); // Refresh available absen
        } catch (error) {
            showToast(error.response?.data?.message || 'Gagal membuat user', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleResetLogin = async (userId) => {
        try {
            await axios.post(`http://localhost:8000/api/users/${userId}/reset-login`);
            showToast('Status login berhasil direset');
            fetchUsers();
        } catch (error) {
            showToast('Gagal reset login', 'error');
        }
    };

    const handleCreateSession = async (e) => {
        e.preventDefault();
        if (newSession.absen_dinilai.length === 0) {
            showToast('Pilih minimal satu absen', 'error');
            return;
        }

        setLoading(true);
        try {
            await axios.post('http://localhost:8000/api/sesi', newSession);
            showToast('Sesi berhasil dibuat');
            setNewSession({ nama_sesi: '', absen_dinilai: [] });
            fetchSessions();
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Gagal membuat sesi';
            const errorData = error.response?.data?.data;
            
            if (errorData?.absen_tidak_valid) {
                showToast(`${errorMessage}: Absen ${errorData.absen_tidak_valid.join(', ')} tidak ditemukan`, 'error');
            } else {
                showToast(errorMessage, 'error');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleEndSession = async (sessionId) => {
        try {
            await axios.post(`http://localhost:8000/api/sesi/${sessionId}/end`);
            showToast('Sesi berhasil diakhiri');
            fetchSessions();
        } catch (error) {
            showToast('Gagal mengakhiri sesi', 'error');
        }
    };

    const toggleAbsenSelection = (absen) => {
        setNewSession(prev => ({
            ...prev,
            absen_dinilai: prev.absen_dinilai.includes(absen)
                ? prev.absen_dinilai.filter(a => a !== absen)
                : [...prev.absen_dinilai, absen]
        }));
    };

    // Fungsi untuk select/deselect all absen
    const toggleSelectAllAbsen = () => {
        if (newSession.absen_dinilai.length === availableAbsen.length) {
            // Jika semua sudah terpilih, deselect semua
            setNewSession(prev => ({ ...prev, absen_dinilai: [] }));
        } else {
            // Jika belum semua terpilih, select semua yang available
            setNewSession(prev => ({ ...prev, absen_dinilai: [...availableAbsen] }));
        }
    };

    // Navigation handler
    const handleBackToDashboard = () => {
        navigate('/dashboard');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Panel {user.role === 'admin' ? 'Admin' : 'Guru'}</h1>
                        <p className="text-gray-600">Selamat datang, {user.nama}</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={handleBackToDashboard}
                            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md transition-colors"
                        >
                            Kembali ke Dashboard
                        </button>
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
                {/* Tabs */}
                <div className="border-b border-gray-200 mb-8">
                    <nav className="-mb-px flex space-x-8">
                        {['users', 'sessions', 'leaderboard'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                                    activeTab === tab
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                {tab === 'users' ? 'Manajemen User' : 
                                 tab === 'sessions' ? 'Sesi Penilaian' : 'Leaderboard'}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Users Management */}
                {activeTab === 'users' && (
                    <div className="space-y-8">
                        {/* Create User Form */}
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h2 className="text-xl font-semibold mb-4">Tambah User Baru</h2>
                            <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <input
                                    type="text"
                                    placeholder="NIS (6 digit)"
                                    value={newUser.nis}
                                    onChange={(e) => setNewUser({...newUser, nis: e.target.value.replace(/\D/g, '').slice(0, 6)})}
                                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Nama Lengkap"
                                    value={newUser.nama}
                                    onChange={(e) => setNewUser({...newUser, nama: e.target.value})}
                                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Absen (1-33)"
                                    min="1"
                                    max="33"
                                    value={newUser.absen}
                                    onChange={(e) => setNewUser({...newUser, absen: e.target.value})}
                                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                <select
                                    value={newUser.role}
                                    onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="siswa">Siswa</option>
                                    <option value="guru">Guru</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <input
                                    type="password"
                                    placeholder="Password"
                                    value={newUser.password}
                                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors disabled:opacity-50"
                                >
                                    {loading ? 'Membuat...' : 'Tambah User'}
                                </button>
                            </form>
                        </div>

                        {/* Users List */}
                        <div className="bg-white rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold">Daftar Users</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NIS</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Absen</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status Login</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {users.map(user => (
                                            <tr key={user.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">{user.nis}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">{user.nama}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">{user.absen || '-'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 py-1 text-xs rounded-full ${
                                                        user.role === 'admin' ? 'bg-red-100 text-red-800' :
                                                        user.role === 'guru' ? 'bg-purple-100 text-purple-800' :
                                                        'bg-green-100 text-green-800'
                                                    }`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 py-1 text-xs rounded-full ${
                                                        user.is_logged_in ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {user.is_logged_in ? 'Online' : 'Offline'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {user.is_logged_in && (
                                                        <button
                                                            onClick={() => handleResetLogin(user.id)}
                                                            className="text-red-600 hover:text-red-900 text-sm font-medium"
                                                        >
                                                            Reset Login
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* Sessions Management */}
                {activeTab === 'sessions' && (
                    <div className="space-y-8">
                        {/* Session Info */}
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h3 className="text-lg font-semibold text-blue-800 mb-2">Info Sesi Penilaian</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="font-medium">Total Siswa Tersedia:</span>{' '}
                                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                        {availableAbsen.length} siswa
                                    </span>
                                </div>
                                <div>
                                    <span className="font-medium">Absen Tersedia:</span>{' '}
                                    <span className="text-blue-600">
                                        {availableAbsen.length > 0 ? availableAbsen.join(', ') : 'Tidak ada data'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Create Session Form */}
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h2 className="text-xl font-semibold mb-4">Buat Sesi Penilaian Baru</h2>
                            <form onSubmit={handleCreateSession} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Nama Sesi</label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Sesi Penilaian Project 1"
                                        value={newSession.nama_sesi}
                                        onChange={(e) => setNewSession({...newSession, nama_sesi: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Pilih Absen yang Akan Dinilai
                                        </label>
                                        <button
                                            type="button"
                                            onClick={toggleSelectAllAbsen}
                                            className="text-sm bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1 rounded"
                                        >
                                            {newSession.absen_dinilai.length === availableAbsen.length 
                                                ? 'Batal Pilih Semua' 
                                                : 'Pilih Semua'
                                            }
                                        </button>
                                    </div>
                                    
                                    {availableAbsen.length === 0 ? (
                                        <div className="bg-yellow-50 border border-yellow-200 rounded p-4 text-center">
                                            <p className="text-yellow-700">
                                                Tidak ada siswa tersedia. Silakan tambah user siswa terlebih dahulu.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-6 md:grid-cols-8 lg:grid-cols-11 gap-2 border border-gray-200 rounded-lg p-4 bg-gray-50 max-h-60 overflow-y-auto">
                                            {availableAbsen.map(absen => (
                                                <label key={absen} className="flex items-center space-x-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={newSession.absen_dinilai.includes(absen)}
                                                        onChange={() => toggleAbsenSelection(absen)}
                                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                    />
                                                    <span className={`text-sm font-medium ${
                                                        newSession.absen_dinilai.includes(absen) 
                                                            ? 'text-blue-700' 
                                                            : 'text-gray-700'
                                                    }`}>
                                                        {absen}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                    
                                    <div className="mt-2 text-sm text-gray-500">
                                        Terpilih: {newSession.absen_dinilai.length} dari {availableAbsen.length} siswa
                                        {newSession.absen_dinilai.length > 0 && (
                                            <span className="ml-2 text-blue-600">
                                                ({newSession.absen_dinilai.sort((a, b) => a - b).join(', ')})
                                            </span>
                                        )}
                                    </div>
                                </div>
                                
                                <button
                                    type="submit"
                                    disabled={loading || availableAbsen.length === 0}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Membuat...' : 'Buat Sesi'}
                                </button>
                            </form>
                        </div>

                        {/* Sessions List */}
                        <div className="bg-white rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold">Daftar Sesi</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Sesi</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Absen Dinilai</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {sessions.map(session => (
                                            <tr key={session.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">{session.nama_sesi}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap gap-1">
                                                        {session.absen_dinilai.map(absen => (
                                                            <span 
                                                                key={absen} 
                                                                className={`px-2 py-1 rounded text-xs ${
                                                                    availableAbsen.includes(absen)
                                                                        ? 'bg-green-100 text-green-800'
                                                                        : 'bg-red-100 text-red-800'
                                                                }`}
                                                            >
                                                                {absen}
                                                                {!availableAbsen.includes(absen) && ' ⚠'}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 py-1 text-xs rounded-full ${
                                                        session.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {session.is_active ? 'Aktif' : 'Selesai'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {session.is_active && (
                                                        <button
                                                            onClick={() => handleEndSession(session.id)}
                                                            className="text-red-600 hover:text-red-900 text-sm font-medium"
                                                        >
                                                            Akhiri Sesi
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* Leaderboard */}
                {activeTab === 'leaderboard' && (
                    <div className="bg-white rounded-lg shadow">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="text-xl font-semibold">Leaderboard</h2>
                        </div>
                        <div className="p-6">
                            <p className="text-gray-600">
                                Fitur leaderboard akan menampilkan peringkat setelah sesi penilaian berakhir.
                                Silakan buka halaman Leaderboard dari menu navigasi.
                            </p>
                        </div>
                    </div>
                )}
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

export default AdminDashboard;  