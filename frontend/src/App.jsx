import React, { useState, useEffect } from 'react';
import { db } from './db';
import Login from './components/Login';
import ServiceEntry from './components/ServiceEntry';
import AdminDashboard from './components/AdminDashboard';
import './index.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-dark-bg flex flex-col justify-center">
        <Login onLogin={(u) => setUser(u)} />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg text-gray-200">
      {user.role === 'admin' ? (
        <AdminDashboard />
      ) : (
        <ServiceEntry user={user} onLogout={handleLogout} />
      )}

      {user.role === 'admin' && (
        <div className="max-w-xl mx-auto px-6 pb-12">
          <button
            className="w-full py-4 bg-gray-900 border border-gray-800 text-gray-400 rounded-xl font-bold hover:bg-gray-800 transition-colors"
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
