import React, { useState, useEffect } from 'react';
import { db, saveTransaction } from '../db';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const ServiceEntry = ({ user, onLogout }) => {
    const [services, setServices] = useState([]);
    const [selectedService, setSelectedService] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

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

    return (
        <div className="max-w-xl mx-auto w-full p-6">
            <div className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-4">
                    <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary border-2 border-primary/20">
                        <span className="material-symbols-outlined text-2xl">person</span>
                    </div>
                    <div>
                        <p className="text-[#617f89] dark:text-gray-400 text-xs uppercase font-bold tracking-widest">Active Barber</p>
                        <h2 className="text-xl font-black text-[#111618] dark:text-white uppercase tracking-tight">{user.name}</h2>
                    </div>
                </div>
                <button className="flex min-w-[100px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-6 bg-[#f6f8f8] dark:bg-white/5 text-[#111618] dark:text-white text-sm font-bold border border-[#f0f3f4] dark:border-white/10 hover:border-primary transition-all" onClick={onLogout}>
                    Logout
                </button>
            </div>

            {message && (
                <div className="bg-primary/10 border border-primary text-primary px-6 py-4 rounded-xl mb-8 flex items-center gap-3 animate-bounce shadow-sm">
                    <span className="material-symbols-outlined">check_circle</span>
                    <span className="font-bold">{message}</span>
                </div>
            )}

            <h3 className="text-lg font-black text-[#111618] dark:text-white mb-6 uppercase tracking-tight">Select Service</h3>
            <div className="grid grid-cols-2 gap-6 mb-10">
                {services.map(s => (
                    <div
                        key={s.id}
                        className={`cursor-pointer group relative p-6 rounded-2xl border-2 transition-all flex flex-col items-center justify-center text-center overflow-hidden ${selectedService?.id === s.id
                            ? 'bg-primary/5 border-primary shadow-lg scale-[1.02]'
                            : 'bg-white dark:bg-background-dark border-[#f0f3f4] dark:border-white/10 hover:border-primary'
                            }`}
                        onClick={() => setSelectedService(s)}
                    >
                        <div className={`size-10 rounded-xl mb-3 flex items-center justify-center transition-colors ${selectedService?.id === s.id ? 'bg-primary text-white' : 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white'}`}>
                            <span className="material-symbols-outlined">
                                {s.name.toLowerCase().includes('shave') ? 'content_cut' : 'face'}
                            </span>
                        </div>
                        <h3 className={`text-sm font-black mb-1 uppercase tracking-tight ${selectedService?.id === s.id ? 'text-primary' : 'text-[#111618] dark:text-white'}`}>
                            {s.name}
                        </h3>
                        <p className="text-2xl font-black text-[#111618] dark:text-white">${s.price}</p>
                        {selectedService?.id === s.id && (
                            <div className="absolute top-2 right-2">
                                <span className="material-symbols-outlined text-primary text-sm">check_circle</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="sticky bottom-6">
                <button
                    className={`flex w-full cursor-pointer items-center justify-center rounded-xl h-16 px-8 bg-primary text-white text-lg font-black transition-all shadow-xl shadow-primary/20 ${!selectedService || loading ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:scale-[1.02] active:scale-[0.98]'}`}
                    disabled={!selectedService || loading}
                    onClick={handleConfirm}
                >
                    <span className="material-symbols-outlined mr-2">send</span>
                    {loading ? 'Recording...' : 'Confirm & Payment'}
                </button>
            </div>
        </div>
    );
};

export default ServiceEntry;
