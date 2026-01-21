import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { db } from '../db';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API_URL = 'http://localhost:5000/api';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('Overview');
    const [transactions, setTransactions] = useState([]);
    const [barbers, setBarbers] = useState([]);
    const [services, setServices] = useState([]);
    const [shops, setShops] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currency, setCurrency] = useState(localStorage.getItem('currency') || 'ETB');

    // Sidebar items
    const navItems = [
        { name: 'Overview', icon: 'dashboard' },
        { name: 'Service Log', icon: 'receipt_long' },
        { name: 'Reports', icon: 'bar_chart' },
        { name: 'Barbers', icon: 'person' },
        { name: 'Services', icon: 'design_services' },
        { name: 'Sync', icon: 'sync' },
        { name: 'Settings', icon: 'settings' },
    ];

    useEffect(() => {
        fetchAllData();
        const interval = setInterval(fetchAllData, 30000); // Auto-refresh every 30s
        return () => clearInterval(interval);
    }, []);

    const fetchAllData = async (isRefreshing = false) => {
        if (!isRefreshing) setLoading(true);
        try {
            const [transRes, barbersRes, servicesRes, shopsRes] = await Promise.all([
                axios.get(`${API_URL}/transactions/report`, {
                    params: {
                        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // Increased to 30 days
                        end: new Date().toISOString()
                    }
                }),
                axios.get(`${API_URL}/users`),
                axios.get(`${API_URL}/services`),
                axios.get(`${API_URL}/shops`)
            ]);
            setTransactions(transRes.data);
            setBarbers(barbersRes.data);
            setServices(servicesRes.data);
            setShops(shopsRes.data);
        } catch (err) {
            console.error('Data fetch failed', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await db.session.delete('current');
        window.location.reload();
    };

    // --- VIEW COMPONENTS ---

    const Overview = () => {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const weeklyTransactions = transactions.filter(t => new Date(t.timestamp) >= sevenDaysAgo);

        const weeklyIncome = weeklyTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
        const serviceCount = weeklyTransactions.length;

        const barberStats = barbers.filter(b => b.role === 'barber').map(barber => {
            const barberTrans = weeklyTransactions.filter(t => t.userId === barber.id);
            const revenue = barberTrans.reduce((sum, t) => sum + parseFloat(t.amount), 0);
            return {
                ...barber,
                revenue,
                services: barberTrans.length,
            };
        }).sort((a, b) => b.revenue - a.revenue);

        return (
            <div className="p-8 max-w-[1400px] mx-auto w-full">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-[#dbe3e6] dark:border-gray-800 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <p className="text-sm font-medium text-[#617f89]">Weekly Income</p>
                            <span className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs px-2 py-1 rounded font-bold">+12.5%</span>
                        </div>
                        <p className="text-3xl font-bold text-[#111618] dark:text-white">{currency} {weeklyIncome.toLocaleString()}</p>
                    </div>
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-[#dbe3e6] dark:border-gray-800 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <p className="text-sm font-medium text-[#617f89]">Service Count</p>
                            <span className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs px-2 py-1 rounded font-bold">+8.2%</span>
                        </div>
                        <p className="text-3xl font-bold text-[#111618] dark:text-white">{serviceCount}</p>
                    </div>
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-[#dbe3e6] dark:border-gray-800 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <p className="text-sm font-medium text-[#617f89]">Sync Status</p>
                            <span className="bg-primary/20 text-primary text-xs px-2 py-1 rounded font-bold">100%</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="size-3 rounded-full bg-green-500 animate-pulse"></div>
                            <p className="text-3xl font-bold text-[#111618] dark:text-white">Live</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <section>
                            <h3 className="text-lg font-bold text-[#111618] dark:text-white mb-4">Per-Barber Performance</h3>
                            <div className="bg-white dark:bg-gray-900 border border-[#dbe3e6] dark:border-gray-800 rounded-xl overflow-hidden">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-gray-50 dark:bg-gray-800 text-xs uppercase tracking-wider text-[#617f89]">
                                            <th className="px-6 py-3 font-semibold">Barber</th>
                                            <th className="px-6 py-3 font-semibold text-right">Revenue</th>
                                            <th className="px-6 py-3 font-semibold text-right">Services</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#dbe3e6] dark:divide-gray-800">
                                        {barberStats.map((b, i) => (
                                            <tr key={b.id}>
                                                <td className="px-6 py-4 flex items-center gap-3 text-sm">{b.name}</td>
                                                <td className="px-6 py-4 text-right text-sm font-medium">{currency} {b.revenue}</td>
                                                <td className="px-6 py-4 text-right text-sm text-[#617f89]">{b.services}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                        <section>
                            <h3 className="text-lg font-bold text-[#111618] dark:text-white mb-4">Recent Services</h3>
                            <div className="bg-white dark:bg-gray-900 border border-[#dbe3e6] dark:border-gray-800 rounded-xl overflow-hidden shadow-sm text-sm">
                                <table className="w-full text-left">
                                    <tbody className="divide-y divide-[#dbe3e6] dark:divide-gray-800">
                                        {transactions.slice(0, 5).map(t => (
                                            <tr key={t.id}>
                                                <td className="px-6 py-4">{new Date(t.timestamp).toLocaleString()}</td>
                                                <td className="px-6 py-4 font-medium">{barbers.find(b => b.id === t.userId)?.name}</td>
                                                <td className="px-6 py-4 text-right font-bold">{currency} {t.amount}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                    <div className="space-y-6">
                        <div className="card bg-white dark:bg-gray-900 p-6 border border-[#dbe3e6] dark:border-gray-800 rounded-xl">
                            <h3 className="font-bold mb-4">Quick Actions</h3>
                            <div className="space-y-2">
                                <button onClick={() => setActiveTab('Services')} className="w-full py-2 bg-primary text-white rounded-lg font-bold">Add Service</button>
                                <button onClick={() => setActiveTab('Barbers')} className="w-full py-2 bg-gray-100 dark:bg-gray-800 rounded-lg font-bold">Add Barber</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const ServiceLogView = () => (
        <div className="p-8">
            <h3 className="text-lg font-bold mb-6">Service Logs</h3>
            <div className="bg-white dark:bg-gray-900 border border-[#dbe3e6] dark:border-gray-800 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="bg-gray-50 dark:bg-gray-800 text-xs uppercase tracking-wider text-[#617f89]">
                            <th className="px-6 py-3">Date</th>
                            <th className="px-6 py-3">Barber</th>
                            <th className="px-6 py-3">Service</th>
                            <th className="px-6 py-3 text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#dbe3e6] dark:divide-gray-800">
                        {transactions.map(t => (
                            <tr key={t.id}>
                                <td className="px-6 py-4">{new Date(t.timestamp).toLocaleString()}</td>
                                <td className="px-6 py-4 font-medium">{barbers.find(b => b.id === t.userId)?.name}</td>
                                <td className="px-6 py-4">{services.find(s => s.id === t.serviceTypeId)?.name || 'Service'}</td>
                                <td className="px-6 py-4 text-right font-bold">{currency} {t.amount}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const ReportsView = () => {
        // Generate last 7 days
        const labels = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toLocaleDateString();
        });

        const dailyTotals = transactions.reduce((acc, t) => {
            const date = new Date(t.timestamp).toLocaleDateString();
            acc[date] = (acc[date] || 0) + parseFloat(t.amount);
            return acc;
        }, {});

        const chartData = {
            labels,
            datasets: [{
                label: 'Revenue',
                data: labels.map(l => dailyTotals[l] || 0),
                backgroundColor: '#13b6ec',
                borderRadius: 8,
                barThickness: 40,
            }],
        };

        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#111618',
                    padding: 12,
                    titleFont: { size: 14, weight: 'bold' },
                    bodyFont: { size: 13 },
                    displayColors: false,
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.05)' },
                    ticks: { callback: (val) => `${currency} ${val}` }
                },
                x: {
                    grid: { display: false }
                }
            }
        };

        return (
            <div className="p-8">
                <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-[#dbe3e6] dark:border-gray-800 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-black mb-1">Revenue Trend</h3>
                            <p className="text-sm text-[#617f89]">Daily income for the last 7 days</p>
                        </div>
                        <div className="bg-primary/10 text-primary px-4 py-2 rounded-xl font-bold text-sm">
                            Total: {currency} {labels.reduce((sum, l) => sum + (dailyTotals[l] || 0), 0).toLocaleString()}
                        </div>
                    </div>
                    <div className="h-[400px]">
                        <Bar data={chartData} options={chartOptions} />
                    </div>
                </div>
            </div>
        );
    };

    const BarbersManagement = () => {
        const [form, setForm] = useState({ username: '', name: '', pin: '', shopId: '' });
        const [editing, setEditing] = useState(null);
        const [searchTerm, setSearchTerm] = useState('');
        const [isModalOpen, setIsModalOpen] = useState(false);

        const handleSubmit = async (e) => {
            e.preventDefault();
            try {
                if (editing) await axios.put(`${API_URL}/users/${editing.id}`, form);
                else await axios.post(`${API_URL}/users`, { ...form, role: 'barber' });
                setForm({ username: '', name: '', pin: '', shopId: '' });
                setEditing(null);
                setIsModalOpen(false);
                fetchAllData();
            } catch (err) { alert('Action failed'); }
        };

        const filteredBarbers = barbers.filter(u =>
            u.role === 'barber' &&
            (u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.username.toLowerCase().includes(searchTerm.toLowerCase()))
        );

        return (
            <div className="p-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="relative w-full md:w-96">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
                        <input
                            type="text"
                            placeholder="Search barbers by name or username..."
                            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border border-[#dbe3e6] dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-primary/50 text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => { setEditing(null); setForm({ username: '', name: '', pin: '', shopId: '' }); setIsModalOpen(true); }}
                        className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 transition-all active:scale-95"
                    >
                        <span className="material-symbols-outlined">person_add</span>
                        <span>Add New Barber</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredBarbers.map(u => (
                        <div key={u.id} className="bg-white dark:bg-gray-900 p-6 border border-[#dbe3e6] dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="flex items-start justify-between mb-4">
                                <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-black text-lg">
                                    {u.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => { setEditing(u); setForm({ username: u.username, name: u.name, pin: u.pin, shopId: u.shopId || '' }); setIsModalOpen(true); }}
                                        className="p-2 text-[#617f89] hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-xl">edit</span>
                                    </button>
                                    <button
                                        onClick={async () => { if (window.confirm('Are you sure you want to remove this barber?')) { await axios.delete(`${API_URL}/users/${u.id}`); fetchAllData(); } }}
                                        className="p-2 text-[#617f89] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-xl">delete</span>
                                    </button>
                                </div>
                            </div>
                            <h4 className="font-bold text-lg mb-1">{u.name}</h4>
                            <p className="text-sm text-[#617f89] mb-4">@{u.username}</p>
                            <div className="pt-4 border-t border-[#dbe3e6] dark:border-gray-800 flex items-center gap-2 text-xs font-medium text-[#617f89]">
                                <span className="material-symbols-outlined text-sm">store</span>
                                <span>{shops.find(s => s.id === u.shopId)?.name || 'Unassigned'}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredBarbers.length === 0 && (
                    <div className="text-center py-20 bg-gray-50 dark:bg-gray-800/50 rounded-3xl border-2 border-dashed border-[#dbe3e6] dark:border-gray-800">
                        <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">person_search</span>
                        <p className="text-[#617f89] font-medium">No barbers found matching "{searchTerm}"</p>
                    </div>
                )}

                {/* Modal for Add/Edit */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#111618]/60 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white dark:bg-background-dark w-full max-w-md rounded-3xl shadow-2xl border border-[#dbe3e6] dark:border-gray-800 overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-6 border-b border-[#dbe3e6] dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
                                <h3 className="text-xl font-bold">{editing ? 'Edit Barber' : 'Add New Barber'}</h3>
                                <button onClick={() => setIsModalOpen(false)} className="size-8 flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>
                            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-[#617f89] uppercase tracking-wider mb-2">Username</label>
                                        <input type="text" placeholder="e.g. john_doe" required className="w-full bg-gray-100 dark:bg-gray-800 border-none rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary/50 transition-all" value={form.username} onChange={e => setForm({ ...form, username: e.target.value.toLowerCase() })} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-[#617f89] uppercase tracking-wider mb-2">Full Name</label>
                                        <input type="text" placeholder="e.g. John Doe" required className="w-full bg-gray-100 dark:bg-gray-800 border-none rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary/50 transition-all" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-[#617f89] uppercase tracking-wider mb-2">PIN (4 digits)</label>
                                        <input type="password" placeholder="••••" required maxLength="4" className="w-full bg-gray-100 dark:bg-gray-800 border-none rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary/50 tracking-widest transition-all" value={form.pin} onChange={e => setForm({ ...form, pin: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-[#617f89] uppercase tracking-wider mb-2">Assigned Shop</label>
                                        <select required className="w-full bg-gray-100 dark:bg-gray-800 border-none rounded-xl h-12 px-4 focus:ring-2 focus:ring-primary/50 transition-all" value={form.shopId} onChange={e => setForm({ ...form, shopId: e.target.value })}>
                                            <option value="">Select a location</option>
                                            {shops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <button type="submit" className="w-full bg-primary text-white h-14 rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20 hover:brightness-110 active:scale-[0.98] transition-all mt-4">
                                    {editing ? 'Update Account' : 'Create Account'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const ServicesManagement = () => {
        const [form, setForm] = useState({ name: '', price: '' });
        const [editing, setEditing] = useState(null);

        const handleSubmit = async (e) => {
            e.preventDefault();
            try {
                if (editing) await axios.put(`${API_URL}/services/${editing.id}`, form);
                else await axios.post(`${API_URL}/services`, form);
                setForm({ name: '', price: '' });
                setEditing(null);
                fetchAllData();
            } catch (err) { alert('Action failed'); }
        };

        return (
            <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <div className="card bg-white dark:bg-gray-900 p-6 border border-[#dbe3e6] dark:border-gray-800 rounded-xl">
                        <h3 className="text-lg font-bold mb-6">Manage Services</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input type="text" placeholder="Service name" required className="w-full bg-gray-50 dark:bg-gray-800 rounded-lg h-10 px-4 border-none" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                            <input type="number" placeholder="Price" required className="w-full bg-gray-50 dark:bg-gray-800 rounded-lg h-10 px-4 border-none" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                            <button type="submit" className="w-full bg-primary text-white h-12 rounded-lg font-bold">Save Service</button>
                        </form>
                    </div>
                </div>
                <div className="lg:col-span-2 grid grid-cols-2 gap-4">
                    {services.map(s => (
                        <div key={s.id} className="bg-white dark:bg-gray-900 p-4 border border-[#dbe3e6] dark:border-gray-800 rounded-xl flex justify-between">
                            <div><h4 className="font-bold">{s.name}</h4><p className="text-primary">{currency} {s.price}</p></div>
                            <div className="flex gap-2">
                                <button onClick={() => { setEditing(s); setForm({ name: s.name, price: s.price }); }} className="text-primary"><span className="material-symbols-outlined text-sm">edit</span></button>
                                <button onClick={async () => { if (window.confirm('Delete?')) { await axios.delete(`${API_URL}/services/${s.id}`); fetchAllData(); } }} className="text-red-500"><span className="material-symbols-outlined text-sm">delete</span></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const SyncView = () => {
        const [count, setCount] = useState(0);
        useEffect(() => {
            db.transactions.where('synced').equals(0).count().then(setCount);
        }, []);

        const startSync = async () => {
            const items = await db.transactions.where('synced').equals(0).toArray();
            if (items.length > 0) {
                await axios.post(`${API_URL}/transactions/sync`, { transactions: items });
                await db.transactions.where('localId').anyOf(items.map(i => i.localId)).modify({ synced: 1 });
                setCount(0);
                alert('Synced!');
            }
        };

        return (
            <div className="p-8 text-center max-w-md mx-auto">
                <div className="bg-white dark:bg-gray-900 p-12 border border-[#dbe3e6] dark:border-gray-800 rounded-3xl">
                    <span className="material-symbols-outlined text-6xl text-primary mb-4">sync</span>
                    <h3 className="text-2xl font-bold mb-4">{count} Unsynced Records</h3>
                    <button onClick={startSync} className="w-full py-4 bg-primary text-white rounded-xl font-bold shadow-xl">Start Sync</button>
                </div>
            </div>
        );
    };

    const SettingsView = () => (
        <div className="p-8 max-w-md">
            <h3 className="text-lg font-bold mb-6">General Settings</h3>
            <div className="bg-white dark:bg-gray-900 p-6 border border-[#dbe3e6] dark:border-gray-800 rounded-xl space-y-6">
                <div>
                    <label className="block text-xs font-bold text-[#617f89] uppercase mb-2">Currency</label>
                    <div className="grid grid-cols-2 gap-2">
                        {['ETB', 'USD', 'EUR', 'GBP'].map(curr => (
                            <button key={curr} onClick={() => { setCurrency(curr); localStorage.setItem('currency', curr); }} className={`py-2 rounded-lg font-bold border ${currency === curr ? 'bg-primary border-primary text-white' : 'border-[#dbe3e6] text-[#617f89]'}`}>{curr}</button>
                        ))}
                    </div>
                </div>
                <button onClick={handleLogout} className="w-full py-3 text-red-500 font-bold border border-red-500/20 rounded-lg hover:bg-red-500/5 transition-colors">Sign Out</button>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen overflow-hidden bg-background-light dark:bg-background-dark text-[#111618] dark:text-white">
            <aside className="w-64 flex-shrink-0 border-r border-[#dbe3e6] dark:border-gray-800 bg-white dark:bg-background-dark flex flex-col">
                <div className="p-6 flex items-center gap-3">
                    <div className="bg-primary size-10 rounded-lg flex items-center justify-center text-white"><span className="material-symbols-outlined">content_cut</span></div>
                    <div><h1 className="text-base font-bold">Barber Admin</h1><p className="text-[#617f89] text-xs">Management Suite</p></div>
                </div>
                <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                    {navItems.map(item => (
                        <div key={item.name} onClick={() => setActiveTab(item.name)} className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${activeTab === item.name ? 'bg-primary/10 text-primary' : 'text-[#617f89] hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                            <span className="material-symbols-outlined">{item.icon}</span><p className="text-sm font-medium">{item.name}</p>
                        </div>
                    ))}
                </nav>
                <div className="p-4 border-t border-[#dbe3e6] dark:border-gray-800 flex items-center gap-3">
                    <div className="size-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-black">A</div>
                    <div><p className="text-sm font-medium">Admin User</p><p className="text-xs text-[#617f89]">Manager</p></div>
                </div>
            </aside>
            <main className="flex-1 flex flex-col overflow-y-auto">
                <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#dbe3e6] dark:border-gray-800 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md px-8 py-4">
                    <h2 className="text-xl font-bold">{activeTab}</h2>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => fetchAllData(true)}
                            disabled={loading}
                            className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all ${loading ? 'animate-spin text-primary' : 'text-gray-400'}`}
                        >
                            <span className="material-symbols-outlined">refresh</span>
                        </button>
                        <div className="relative"><span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">search</span><input className="pl-10 pr-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 border-none rounded-lg" placeholder="Search..." type="text" /></div>
                        <span className="material-symbols-outlined text-gray-400">notifications</span>
                    </div>
                </header>
                <div className="flex-1">
                    {activeTab === 'Overview' && <Overview />}
                    {activeTab === 'Service Log' && <ServiceLogView />}
                    {activeTab === 'Reports' && <ReportsView />}
                    {activeTab === 'Barbers' && <BarbersManagement />}
                    {activeTab === 'Services' && <ServicesManagement />}
                    {activeTab === 'Sync' && <SyncView />}
                    {activeTab === 'Settings' && <SettingsView />}
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
