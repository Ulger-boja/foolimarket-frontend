import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import useAuthStore from './store/authStore';
import { getMe } from './api';

const Home = lazy(() => import('./pages/Home'));
const Market = lazy(() => import('./pages/Market'));
const CreateMarket = lazy(() => import('./pages/CreateMarket'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Profile = lazy(() => import('./pages/Profile'));

function Loader() {
  return <div className="min-h-[60vh] flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;
}

export default function App() {
  const { isAuthenticated, updateUser } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    getMe().then(updateUser).catch(() => {});
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <Navbar />
      <main className="pb-20 md:pb-0">
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/market/:id" element={<Market />} />
            <Route path="/create" element={<CreateMarket />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<div className="text-center py-20 text-gray-500">404 — Not found</div>} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
