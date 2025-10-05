// import React from 'react';
// import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import Leaderboard from './components/Leaderboard';
import LoadingSpinner from './components/LoadingSpinner';

// function ProtectedRoute({ children, adminOnly = false }) {
//     const { user, loading } = useAuth();

//     if (loading) return <LoadingSpinner />;
//     if (!user) return <Navigate to="/login" />;
//     if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" />;

//     return children;
// }

// function AppRoutes() {
//     const { user } = useAuth();

//     return (
//         <Routes>
//             <Route path="/login" element={<Login />} />
//             <Route 
//                 path="/dashboard" 
//                 element={
//                     <ProtectedRoute>
//                         <Dashboard />
//                     </ProtectedRoute>
//                 } 
//             />
//             <Route 
//                 path="/admin" 
//                 element={
//                     <ProtectedRoute adminOnly={true}>
//                         <AdminDashboard />
//                     </ProtectedRoute>
//                 } 
//             />
//             <Route 
//                 path="/leaderboard" 
//                 element={
//                     <ProtectedRoute>
//                         <Leaderboard />
//                     </ProtectedRoute>
//                 } 
//             />
//             <Route 
//                 path="/" 
//                 element={
//                     <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} />
//                 } 
//             />
//         </Routes>
//     );
// }

// function App() {
//     return (
//         <Router>
//             <AuthProvider>
//                 <div className="min-h-screen bg-gray-50">
//                     <AppRoutes />
//                 </div>
//             </AuthProvider>
//         </Router>
//     );
// }

// export default App;

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// import { AuthProvider, useAuth } from './contexts/AuthContext';
// import Login from './components/Login';
// import Dashboard from './components/Dashboard';
// import AdminDashboard from './components/AdminDashboard';
// import Leaderboard from './components/Leaderboard';
import LihatNilai from './components/LihatNilai';
// import LoadingSpinner from './components/LoadingSpinner';

function ProtectedRoute({ children, adminOnly = false, adminOrGuru = false }) {
    const { user, loading } = useAuth();

    if (loading) return <LoadingSpinner />;
    if (!user) return <Navigate to="/login" />;
    if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" />;
    if (adminOrGuru && user.role !== 'admin' && user.role !== 'guru') return <Navigate to="/dashboard" />;

    return children;
}

function AppRoutes() {
    const { user } = useAuth();

    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route 
                path="/dashboard" 
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/admin" 
                element={
                    <ProtectedRoute adminOnly={true}>
                        <AdminDashboard />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/leaderboard" 
                element={
                    <ProtectedRoute>
                        <Leaderboard />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/nilai" 
                element={
                    <ProtectedRoute adminOrGuru={true}>
                        <LihatNilai />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/" 
                element={
                    <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} />
                } 
            />
        </Routes>
    );
}

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="min-h-screen bg-gray-50">
                    <AppRoutes />
                </div>
            </AuthProvider>
        </Router>
    );
}

export default App;