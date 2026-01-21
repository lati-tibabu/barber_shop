import React, { useState, useEffect } from 'react';
import { db } from './db';
import Login from './components/Login';
import ServiceEntry from './components/ServiceEntry';
import AdminDashboard from './components/AdminDashboard';
import LandingPage from './components/LandingPage';
import './index.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    const session = await db.session.get('current');
    if (session) {
      setUser(session);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await db.session.delete('current');
    setUser(null);
    setShowLogin(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    if (showLogin) {
      return (
        <main className="min-h-screen bg-background-light dark:bg-background-dark flex flex-col justify-center">
          <Login onLogin={(u) => setUser(u)} onBack={() => setShowLogin(false)} />
        </main>
      );
    }
    return <LandingPage onLoginClick={() => setShowLogin(true)} />;
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-[#111618] dark:text-white">
      {user.role === 'admin' ? (
        <AdminDashboard />
      ) : (
        <ServiceEntry user={user} onLogout={handleLogout} />
      )}

      {user.role === 'admin' && (
        <div className="max-w-xl mx-auto px-6 pb-12">
          <button
            className="w-full py-4 bg-white dark:bg-background-dark border border-[#f0f3f4] dark:border-white/10 text-[#111618] dark:text-gray-400 rounded-xl font-bold hover:bg-[#f0f3f4] dark:hover:bg-white/5 transition-colors shadow-sm"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
