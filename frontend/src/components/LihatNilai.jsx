import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from './LoadingSpinner';

const LihatNilai = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [nilaiData, setNilaiData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterAbsen, setFilterAbsen] = useState('');
    const [filterPenilai, setFilterPenilai] = useState('');

    useEffect(() => {
        fetchNilaiData();
    }, []);

    const fetchNilaiData = async () => {
        try {
            const response = await axios.get('http://localhost:8000/api/nilai');
            setNilaiData(response.data.data);
        } catch (error) {
            setError(error.response?.data?.message || 'Gagal mengambil data nilai');
        } finally {
            setLoading(false);
        }
    };

    const handleBackToDashboard = () => {
        navigate('/dashboard');
    };

    // Filter data berdasarkan absen dan penilai
    const filteredData = nilaiData.filter(nilai => {
        const matchAbsen = filterAbsen ? 
            nilai.siswa.absen.toString().includes(filterAbsen) : true;
        const matchPenilai = filterPenilai ? 
            nilai.penilai.nama.toLowerCase().includes(filterPenilai.toLowerCase()) : true;
        
        return matchAbsen && matchPenilai;
    });

    // Hitung statistik
    const statistik = {
        totalNilai: filteredData.length,
        rataRata: filteredData.length > 0 ? 
            (filteredData.reduce((sum, item) => sum + parseFloat(item.nilai), 0) / filteredData.length).toFixed(2) : 0,
        nilaiTertinggi: filteredData.length > 0 ? 
            Math.max(...filteredData.map(item => parseFloat(item.nilai))) : 0,
        nilaiTerendah: filteredData.length > 0 ? 
            Math.min(...filteredData.map(item => parseFloat(item.nilai))) : 0
    };

    const getGradeColor = (grade) => {
        switch (grade) {
            case 'S': return 'bg-yellow-100 text-yellow-800';
            case 'A': return 'bg-green-100 text-green-800';
            case 'B': return 'bg-blue-100 text-blue-800';
            case 'C': return 'bg-orange-100 text-orange-800';
            default: return 'bg-red-100 text-red-800';
        }
    };

    const getNilaiColor = (nilai) => {
        if (nilai >= 90) return 'text-green-600 font-bold';
        if (nilai >= 80) return 'text-blue-600 font-bold';
        if (nilai >= 70) return 'text-yellow-600 font-bold';
        if (nilai >= 60) return 'text-orange-600 font-bold';
        return 'text-red-600 font-bold';
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Data Nilai Siswa</h1>
                        <p className="text-gray-600">Detail nilai semua siswa - {user.role === 'admin' ? 'Admin' : 'Guru'}</p>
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
                {error ? (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                        <p className="text-red-700">{error}</p>
                    </div>
                ) : (
                    <>
                        {/* Statistik */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-white p-4 rounded-lg shadow">
                                <div className="text-sm font-medium text-gray-500">Total Nilai</div>
                                <div className="text-2xl font-bold text-blue-600">{statistik.totalNilai}</div>
                            </div>
                            <div className="bg-white p-4 rounded-lg shadow">
                                <div className="text-sm font-medium text-gray-500">Rata-rata</div>
                                <div className="text-2xl font-bold text-green-600">{statistik.rataRata}</div>
                            </div>
                            <div className="bg-white p-4 rounded-lg shadow">
                                <div className="text-sm font-medium text-gray-500">Nilai Tertinggi</div>
                                <div className="text-2xl font-bold text-yellow-600">{statistik.nilaiTertinggi}</div>
                            </div>
                            <div className="bg-white p-4 rounded-lg shadow">
                                <div className="text-sm font-medium text-gray-500">Nilai Terendah</div>
                                <div className="text-2xl font-bold text-red-600">{statistik.nilaiTerendah}</div>
                            </div>
                        </div>

                        {/* Filter */}
                        <div className="bg-white p-4 rounded-lg shadow mb-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Filter Data</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Filter berdasarkan Absen Siswa
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Masukkan nomor absen..."
                                        value={filterAbsen}
                                        onChange={(e) => setFilterAbsen(e.target.value.replace(/\D/g, ''))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Filter berdasarkan Nama Penilai
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Masukkan nama penilai..."
                                        value={filterPenilai}
                                        onChange={(e) => setFilterPenilai(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Tabel Nilai */}
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        Daftar Nilai ({filteredData.length} data)
                                    </h2>
                                    <button
                                        onClick={fetchNilaiData}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors text-sm"
                                    >
                                        Refresh Data
                                    </button>
                                </div>
                            </div>
                            
                            {filteredData.length === 0 ? (
                                <div className="p-8 text-center">
                                    <p className="text-gray-500">
                                        {nilaiData.length === 0 
                                            ? 'Belum ada data nilai' 
                                            : 'Tidak ada data yang sesuai dengan filter'
                                        }
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Siswa
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Penilai
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Nilai
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Grade
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Tanggal Input
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {filteredData.map((nilai) => (
                                                <tr key={nilai.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {nilai.siswa.nama}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                Absen: {nilai.siswa.absen} | NIS: {nilai.siswa.nis}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {nilai.penilai.nama}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                                                    nilai.penilai.role === 'admin' ? 'bg-red-100 text-red-800' :
                                                                    nilai.penilai.role === 'guru' ? 'bg-purple-100 text-purple-800' :
                                                                    'bg-green-100 text-green-800'
                                                                }`}>
                                                                    {nilai.penilai.role}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className={`text-sm font-medium ${getNilaiColor(nilai.nilai)}`}>
                                                            {nilai.nilai}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getGradeColor(nilai.grade)}`}>
                                                            {nilai.grade}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {new Date(nilai.created_at).toLocaleDateString('id-ID', {
                                                            weekday: 'long',
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Pagination atau info filter */}
                            {filteredData.length > 0 && (filterAbsen || filterPenilai) && (
                                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                                    <p className="text-sm text-gray-600">
                                        Menampilkan {filteredData.length} dari {nilaiData.length} data 
                                        {filterAbsen && ` • Filter absen: ${filterAbsen}`}
                                        {filterPenilai && ` • Filter penilai: ${filterPenilai}`}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Summary per Siswa */}
                        {filteredData.length > 0 && (
                            <div className="mt-8 bg-white rounded-lg shadow overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        Rangkuman per Siswa
                                    </h2>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Siswa
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Jumlah Penilai
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Rata-rata Nilai
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Grade
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {Array.from(new Set(filteredData.map(n => n.siswa.id))).map(siswaId => {
                                                const nilaiSiswa = filteredData.filter(n => n.siswa.id === siswaId);
                                                const siswa = nilaiSiswa[0].siswa;
                                                const rataRata = nilaiSiswa.reduce((sum, item) => sum + parseFloat(item.nilai), 0) / nilaiSiswa.length;
                                                const grade = (() => {
                                                    if (rataRata >= 90) return 'S';
                                                    if (rataRata >= 80) return 'A';
                                                    if (rataRata >= 70) return 'B';
                                                    if (rataRata >= 60) return 'C';
                                                    return 'D';
                                                })();

                                                return (
                                                    <tr key={siswaId} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {siswa.nama}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                Absen: {siswa.absen}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                            {nilaiSiswa.length} penilai
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className={`text-sm font-medium ${getNilaiColor(rataRata)}`}>
                                                                {rataRata.toFixed(2)}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getGradeColor(grade)}`}>
                                                                {grade}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
};

export default LihatNilai;