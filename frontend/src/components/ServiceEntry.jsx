import React, { useState, useEffect } from 'react';
import { db, saveTransaction } from '../db';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const ServiceEntry = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('services');
    const [services, setServices] = useState([]);
    const [selectedService, setSelectedService] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [currency, setCurrency] = useState(localStorage.getItem('currency') || 'ETB');
    const [pinForm, setPinForm] = useState({ current: '', new: '', confirm: '' });

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        try {
            const response = await axios.get(`${API_URL}/services`);
            setServices(response.data);
            await db.serviceTypes.bulkPut(response.data);
        } catch (err) {
            const localServices = await db.serviceTypes.toArray();
            setServices(localServices);
        }
    };

    const handleConfirm = async () => {
        if (!selectedService) return;
        setLoading(true);
        const transaction = {
            userId: user.id,
            shopId: user.shopId,
            serviceTypeId: selectedService.id,
            amount: selectedService.price,
            notes: ''
        };

        try {
            await saveTransaction(transaction);
            setMessage('Service Recorded!');
            setSelectedService(null);
            setTimeout(() => setMessage(''), 3000);
            syncData();
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handlePinChange = async (e) => {
        e.preventDefault();
        if (pinForm.new !== pinForm.confirm) {
            alert('New pins do not match');
            return;
        }
        setLoading(true);
        try {
            await axios.put(`${API_URL}/users/profile/pin`, {
                id: user.id,
                currentPin: pinForm.current,
                newPin: pinForm.new
            });
            setMessage('PIN Updated Successfully!');
            setPinForm({ current: '', new: '', confirm: '' });
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update PIN');
        } finally {
            setLoading(false);
        }
    };

    const syncData = async () => {
        try {
            const unsynced = await db.transactions.where('synced').equals(0).toArray();
            if (unsynced.length === 0) return;
            const response = await axios.post(`${API_URL}/transactions/sync`, { transactions: unsynced });
            if (response.status === 201) {
                const localIds = unsynced.map(t => t.localId);
                await db.transactions.where('localId').anyOf(localIds).modify({ synced: 1 });
            }
        } catch (err) {
            console.log('Sync failed (offline)');
        }
    };

    const ProfileView = () => (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-[#dbe3e6] dark:border-gray-800 text-center shadow-sm">
                <div className="size-20 rounded-full bg-primary/10 text-primary flex items-center justify-center font-black text-2xl mx-auto mb-4 border-4 border-white dark:border-gray-800 shadow-lg">
                    {user.name.charAt(0).toUpperCase()}
                </div>
                <h3 className="text-2xl font-black text-[#111618] dark:text-white mb-1">{user.name}</h3>
                <p className="text-[#617f89] font-medium">@{user.username}</p>
            </div>

            <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-[#dbe3e6] dark:border-gray-800 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <span className="material-symbols-outlined text-primary">lock_reset</span>
                    <h4 className="text-lg font-bold">Change Your PIN</h4>
                </div>
                <form onSubmit={handlePinChange} className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-[#617f89] uppercase ml-1">Current PIN</label>
                        <input type="password" required maxLength="4" className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl h-14 px-5 focus:ring-2 focus:ring-primary/50 tracking-[1em] font-black text-center" value={pinForm.current} onChange={e => setPinForm({ ...pinForm, current: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-[#617f89] uppercase ml-1">New PIN</label>
                        <input type="password" required maxLength="4" className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl h-14 px-5 focus:ring-2 focus:ring-primary/50 tracking-[1em] font-black text-center" value={pinForm.new} onChange={e => setPinForm({ ...pinForm, new: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-[#617f89] uppercase ml-1">Confirm New PIN</label>
                        <input type="password" required maxLength="4" className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl h-14 px-5 focus:ring-2 focus:ring-primary/50 tracking-[1em] font-black text-center" value={pinForm.confirm} onChange={e => setPinForm({ ...pinForm, confirm: e.target.value })} />
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-primary text-white h-16 rounded-2xl font-bold uppercase tracking-widest shadow-xl shadow-primary/20 hover:brightness-110 active:scale-[0.98] transition-all mt-4">
                        {loading ? 'Updating...' : 'Update PIN'}
                    </button>
                </form>
            </div>
        </div>
    );

    return (
        <div className="max-w-xl mx-auto w-full p-4 md:p-6 pb-24">
            {/* Navigation Header */}
            <div className="bg-white dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-20 -mx-4 md:-mx-6 px-4 md:px-6 py-4 border-b border-[#dbe3e6] dark:border-gray-800 mb-8">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary size-10 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                            <span className="material-symbols-outlined font-bold">content_cut</span>
                        </div>
                        <h1 className="text-xl font-black text-[#111618] dark:text-white uppercase tracking-tighter">FadeHub</h1>
                    </div>
                    <button className="p-2 text-[#617f89] hover:text-red-500 transition-colors" onClick={onLogout}>
                        <span className="material-symbols-outlined text-2xl">logout</span>
                    </button>
                </div>

                <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-2xl">
                    <button
                        onClick={() => setActiveTab('services')}
                        className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${activeTab === 'services' ? 'bg-white dark:bg-gray-800 text-primary shadow-sm' : 'text-[#617f89] hover:bg-gray-200/50 dark:hover:bg-gray-800/50'}`}
                    >
                        <span className="material-symbols-outlined text-lg">grid_view</span>
                        Services
                    </button>
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${activeTab === 'profile' ? 'bg-white dark:bg-gray-800 text-primary shadow-sm' : 'text-[#617f89] hover:bg-gray-200/50 dark:hover:bg-gray-800/50'}`}
                    >
                        <span className="material-symbols-outlined text-lg">person</span>
                        Profile
                    </button>
                </div>
            </div>

            {message && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#111618] text-white px-8 py-4 rounded-3xl flex items-center gap-3 animate-in slide-in-from-top-4 duration-300 shadow-2xl border border-white/10">
                    <span className="material-symbols-outlined text-primary">check_circle</span>
                    <span className="font-bold text-sm uppercase tracking-wider">{message}</span>
                </div>
            )}

            {activeTab === 'services' ? (
                <div className="animate-in fade-in duration-300">
                    <div className="flex items-center justify-between mb-6 px-1">
                        <h3 className="text-lg font-black text-[#111618] dark:text-white uppercase tracking-tight">Select Transaction</h3>
                        <span className="text-[10px] font-black text-[#617f89] uppercase tracking-[0.2em]">{services.length} Options</span>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {services.map(s => (
                            <button
                                key={s.id}
                                className={`group relative p-5 rounded-3xl border-2 transition-all flex items-center gap-5 text-left overflow-hidden ${selectedService?.id === s.id
                                    ? 'bg-primary/5 border-primary shadow-lg shadow-primary/5 ring-4 ring-primary/5'
                                    : 'bg-white dark:bg-gray-900 border-[#f0f3f4] dark:border-gray-800 hover:border-primary/50'
                                    }`}
                                onClick={() => setSelectedService(s)}
                            >
                                <div className={`size-14 flex-shrink-0 rounded-2xl flex items-center justify-center transition-all ${selectedService?.id === s.id ? 'bg-primary text-white scale-110' : 'bg-primary/10 text-primary group-hover:bg-primary/20'}`}>
                                    <span className="material-symbols-outlined text-2xl font-bold">
                                        {s.name.toLowerCase().includes('shave') ? 'content_cut' : s.name.toLowerCase().includes('wash') ? 'water_drop' : 'face'}
                                    </span>
                                </div>
                                <div className="flex-1">
                                    <h4 className={`text-base font-black mb-0.5 uppercase tracking-tight ${selectedService?.id === s.id ? 'text-primary' : 'text-[#111618] dark:text-white'}`}>
                                        {s.name}
                                    </h4>
                                    <p className="text-xs font-bold text-[#617f89] uppercase tracking-widest opacity-60">Professional Care</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-black text-[#111618] dark:text-white">{currency} {s.price}</p>
                                    {selectedService?.id === s.id && (
                                        <div className="flex justify-end mt-1">
                                            <span className="material-symbols-outlined text-primary text-base font-bold animate-pulse">check_circle</span>
                                        </div>
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>

                    <div className="fixed bottom-6 left-4 right-4 max-w-xl mx-auto">
                        <button
                            className={`flex w-full items-center justify-center rounded-2xl h-20 px-8 bg-primary text-white text-lg font-black transition-all shadow-2xl shadow-primary/30 ${!selectedService || loading ? 'opacity-50 grayscale cursor-not-allowed translate-y-2' : 'hover:scale-[1.02] active:scale-[0.98]'}`}
                            disabled={!selectedService || loading}
                            onClick={handleConfirm}
                        >
                            <span className="material-symbols-outlined mr-3 text-2xl">receipt_long</span>
                            {loading ? 'Processing...' : 'Record Transaction'}
                        </button>
                    </div>
                </div>
            ) : (
                <ProfileView />
            )}
        </div>
    );
};

export default ServiceEntry;
