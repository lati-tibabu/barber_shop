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
            <div className="flex justify-between items-center mb-8">
                <div>
                    <p className="text-gray-400 text-sm uppercase tracking-wider">Active Barber</p>
                    <h2 className="text-2xl font-bold text-gold">{user.name}</h2>
                </div>
                <button className="px-4 py-2 bg-gray-800 text-white rounded-lg font-semibold text-sm hover:bg-gray-700 transition-colors" onClick={onLogout}>
                    Logout
                </button>
            </div>

            {message && (
                <div className="bg-green-500/20 border border-green-500 text-green-200 p-4 rounded-xl mb-6 text-center font-bold">
                    {message}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-8">
                {services.map(s => (
                    <div
                        key={s.id}
                        className={`cursor-pointer p-6 rounded-2xl border-2 transition-all flex flex-col items-center justify-center text-center ${selectedService?.id === s.id
                                ? 'bg-gold/10 border-gold shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                                : 'bg-card-bg border-gray-800 hover:border-gray-600'
                            }`}
                        onClick={() => setSelectedService(s)}
                    >
                        <h3 className={`text-lg font-bold mb-1 ${selectedService?.id === s.id ? 'text-gold' : 'text-gray-200'}`}>
                            {s.name}
                        </h3>
                        <p className="text-xl font-black">${s.price}</p>
                    </div>
                ))}
            </div>

            <div className="sticky bottom-6">
                <button
                    className={`btn btn-primary shadow-xl ${!selectedService || loading ? 'opacity-50 grayscale' : 'hover:scale-[1.02] active:scale-[0.98]'}`}
                    disabled={!selectedService || loading}
                    onClick={handleConfirm}
                >
                    {loading ? 'Recording...' : 'Confirm & Payment'}
                </button>
            </div>
        </div>
    );
};

export default ServiceEntry;
