import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API_URL = 'http://localhost:5000/api';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('analytics');
    const [reportData, setReportData] = useState([]);
    const [shops, setShops] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    // Form states
    const [shopForm, setShopForm] = useState({ name: '', address: '' });
    const [userForm, setUserForm] = useState({ username: '', name: '', pin: '', role: 'barber', shopId: '' });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        if (activeTab === 'analytics') fetchReport();
        if (activeTab === 'shops') fetchShops();
        if (activeTab === 'users') {
            fetchUsers();
            fetchShops();
        }
    }, [activeTab]);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const today = new Date();
            const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            const response = await axios.get(`${API_URL}/transactions/report`, {
                params: { start: lastWeek.toISOString(), end: today.toISOString() }
            });
            setReportData(response.data);
        } catch (err) {
            console.error('Failed to fetch report');
        } finally {
            setLoading(false);
        }
    };

    const fetchShops = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_URL}/shops`);
            setShops(response.data);
        } catch (err) {
            console.error('Failed to fetch shops');
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_URL}/users`);
            setUsers(response.data);
        } catch (err) {
            console.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const handleShopSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await axios.put(`${API_URL}/shops/${editingId}`, shopForm);
            } else {
                await axios.post(`${API_URL}/shops`, shopForm);
            }
            setShopForm({ name: '', address: '' });
            setEditingId(null);
            fetchShops();
        } catch (err) {
            alert('Failed to save shop');
        }
    };

    const handleUserSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await axios.put(`${API_URL}/users/${editingId}`, userForm);
            } else {
                await axios.post(`${API_URL}/users`, userForm);
            }
            setUserForm({ username: '', name: '', pin: '', role: 'barber', shopId: '' });
            setEditingId(null);
            fetchUsers();
        } catch (err) {
            alert('Failed to save user');
        }
    };

    const deleteItem = async (type, id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await axios.delete(`${API_URL}/${type}/${id}`);
            if (type === 'shops') fetchShops();
            if (type === 'users') fetchUsers();
        } catch (err) {
            alert('Delete failed');
        }
    };

    const chartOptions = {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
            y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { color: '#617f89' } },
            x: { grid: { display: false }, ticks: { color: '#617f89' } },
        }
    };

    const labels = [...new Set(reportData.map(t => new Date(t.timestamp).toLocaleDateString()))];
    const dailyTotals = reportData.reduce((acc, t) => {
        const date = new Date(t.timestamp).toLocaleDateString();
        acc[date] = (acc[date] || 0) + parseFloat(t.amount);
        return acc;
    }, {});

    const chartData = {
        labels,
        datasets: [{
            label: 'Revenue',
            data: labels.map(l => dailyTotals[l]),
            backgroundColor: '#13b6ec',
            borderRadius: 4,
        }],
    };

    const totalRevenue = reportData.reduce((sum, t) => sum + parseFloat(t.amount), 0);

    return (
        <div className="max-w-4xl mx-auto w-full p-6">
            <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-black text-[#111618] dark:text-white uppercase tracking-tight">Admin Dashboard</h1>
                    <p className="text-[#617f89] dark:text-gray-400 font-medium text-sm">System Management & Analytics</p>
                </div>
                <div className="flex bg-[#f6f8f8] dark:bg-white/5 p-1 rounded-xl border border-[#f0f3f4] dark:border-white/10">
                    {['analytics', 'shops', 'users'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => { setActiveTab(tab); setEditingId(null); }}
                            className={`px-6 py-2 rounded-lg text-sm font-bold uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-primary text-white shadow-lg' : 'text-[#617f89] hover:text-primary'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </header>

            {activeTab === 'analytics' && (
                <div className="max-w-xl mx-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                        <div className="card text-center py-8">
                            <p className="text-[#617f89] dark:text-gray-400 text-xs uppercase font-bold tracking-widest mb-2">Total Revenue</p>
                            <h2 className="text-4xl font-black text-[#111618] dark:text-white">${totalRevenue.toFixed(2)}</h2>
                        </div>
                        <div className="card text-center py-8">
                            <p className="text-[#617f89] dark:text-gray-400 text-xs uppercase font-bold tracking-widest mb-2">Transactions</p>
                            <h2 className="text-4xl font-black text-[#111618] dark:text-white">{reportData.length}</h2>
                        </div>
                    </div>

                    <div className="card mb-8">
                        <h3 className="text-lg font-bold mb-6 text-[#111618] dark:text-white">Revenue Trends</h3>
                        <div className="h-64">
                            {loading ? (
                                <div className="h-full flex items-center justify-center text-[#617f89] italic">Loading analytics...</div>
                            ) : (
                                <Bar data={chartData} options={chartOptions} />
                            )}
                        </div>
                    </div>

                    <div className="card">
                        <h3 className="text-lg font-bold mb-6 text-[#111618] dark:text-white">Recent Transactions</h3>
                        <div className="space-y-4">
                            {reportData.slice(0, 10).map(t => (
                                <div key={t.id} className="flex justify-between items-center py-3 border-b border-[#f0f3f4] dark:border-white/5 last:border-0">
                                    <div className="flex items-center gap-3">
                                        <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                            <span className="material-symbols-outlined text-sm">payments</span>
                                        </div>
                                        <div>
                                            <p className="text-[#111618] dark:text-white font-bold">${t.amount}</p>
                                            <p className="text-[10px] text-[#617f89] dark:text-gray-400">{new Date(t.timestamp).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <span className="px-2 py-1 bg-[#f6f8f8] dark:bg-white/5 text-[9px] uppercase font-black rounded tracking-widest text-[#617f89] dark:text-gray-400 border border-[#f0f3f4] dark:border-white/5">Verified</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'shops' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <div className="card sticky top-24">
                            <h3 className="text-lg font-bold mb-6 text-[#111618] dark:text-white">{editingId ? 'Edit Shop' : 'Add New Shop'}</h3>
                            <form onSubmit={handleShopSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-[#617f89] uppercase mb-2">Shop Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-[#f6f8f8] dark:bg-white/5 border border-[#f0f3f4] dark:border-white/10 rounded-lg h-12 px-4 focus:border-primary transition-colors"
                                        value={shopForm.name}
                                        onChange={e => setShopForm({ ...shopForm, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[#617f89] uppercase mb-2">Address</label>
                                    <input
                                        type="text"
                                        className="w-full bg-[#f6f8f8] dark:bg-white/5 border border-[#f0f3f4] dark:border-white/10 rounded-lg h-12 px-4 focus:border-primary transition-colors"
                                        value={shopForm.address}
                                        onChange={e => setShopForm({ ...shopForm, address: e.target.value })}
                                    />
                                </div>
                                <div className="flex gap-2 pt-2">
                                    <button type="submit" className="flex-1 bg-primary text-white h-12 rounded-lg font-bold hover:opacity-90">{editingId ? 'Update' : 'Create'}</button>
                                    {editingId && <button type="button" onClick={() => { setEditingId(null); setShopForm({ name: '', address: '' }); }} className="px-4 bg-gray-200 dark:bg-white/10 rounded-lg font-bold">Cancel</button>}
                                </div>
                            </form>
                        </div>
                    </div>
                    <div className="lg:col-span-2 space-y-4">
                        {shops.map(shop => (
                            <div key={shop.id} className="card flex justify-between items-center">
                                <div>
                                    <h4 className="font-bold text-[#111618] dark:text-white">{shop.name}</h4>
                                    <p className="text-sm text-[#617f89]">{shop.address}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => { setEditingId(shop.id); setShopForm({ name: shop.name, address: shop.address }); }} className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors">
                                        <span className="material-symbols-outlined">edit</span>
                                    </button>
                                    <button onClick={() => deleteItem('shops', shop.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                                        <span className="material-symbols-outlined">delete</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <div className="card sticky top-24">
                            <h3 className="text-lg font-bold mb-6 text-[#111618] dark:text-white">{editingId ? 'Edit User' : 'Add New User'}</h3>
                            <form onSubmit={handleUserSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-[#617f89] uppercase mb-2">Username</label>
                                    <input
                                        type="text" required
                                        className="w-full bg-[#f6f8f8] dark:bg-white/5 border border-[#f0f3f4] dark:border-white/10 rounded-lg h-12 px-4 focus:border-primary transition-colors"
                                        value={userForm.username}
                                        onChange={e => setUserForm({ ...userForm, username: e.target.value.toLowerCase() })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[#617f89] uppercase mb-2">Display Name</label>
                                    <input
                                        type="text" required
                                        className="w-full bg-[#f6f8f8] dark:bg-white/5 border border-[#f0f3f4] dark:border-white/10 rounded-lg h-12 px-4 focus:border-primary transition-colors"
                                        value={userForm.name}
                                        onChange={e => setUserForm({ ...userForm, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[#617f89] uppercase mb-2">PIN (4 digits)</label>
                                    <input
                                        type="password" required maxLength="4"
                                        className="w-full bg-[#f6f8f8] dark:bg-white/5 border border-[#f0f3f4] dark:border-white/10 rounded-lg h-12 px-4 focus:border-primary transition-colors"
                                        value={userForm.pin}
                                        onChange={e => setUserForm({ ...userForm, pin: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[#617f89] uppercase mb-2">Assigned Shop</label>
                                    <select
                                        className="w-full bg-[#f6f8f8] dark:bg-white/5 border border-[#f0f3f4] dark:border-white/10 rounded-lg h-12 px-4 focus:border-primary transition-colors"
                                        value={userForm.shopId}
                                        onChange={e => setUserForm({ ...userForm, shopId: e.target.value })}
                                    >
                                        <option value="">No Shop (Admin Only)</option>
                                        {shops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                                <div className="flex gap-2 pt-2">
                                    <button type="submit" className="flex-1 bg-primary text-white h-12 rounded-lg font-bold hover:opacity-90">{editingId ? 'Update' : 'Create'}</button>
                                    {editingId && <button type="button" onClick={() => { setEditingId(null); setUserForm({ username: '', name: '', pin: '', role: 'barber', shopId: '' }); }} className="px-4 bg-gray-200 dark:bg-white/10 rounded-lg font-bold">Cancel</button>}
                                </div>
                            </form>
                        </div>
                    </div>
                    <div className="lg:col-span-2 space-y-4">
                        {users.map(u => (
                            <div key={u.id} className="card flex justify-between items-center">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-bold text-[#111618] dark:text-white">{u.name}</h4>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${u.role === 'admin' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600 dark:bg-white/10 dark:text-gray-400'}`}>{u.role}</span>
                                    </div>
                                    <p className="text-sm text-[#617f89]">@{u.username} • {u.Shop?.name || 'Global'}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => {
                                        setEditingId(u.id);
                                        setUserForm({ username: u.username, name: u.name, pin: u.pin, role: u.role, shopId: u.shopId || '' });
                                    }} className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors">
                                        <span className="material-symbols-outlined">edit</span>
                                    </button>
                                    {u.role !== 'admin' && (
                                        <button onClick={() => deleteItem('users', u.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                                            <span className="material-symbols-outlined">delete</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
