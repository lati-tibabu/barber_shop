import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API_URL = 'http://localhost:5000/api';

const AdminDashboard = () => {
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchReport();
    }, []);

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

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
        },
        scales: {
            y: { grid: { color: '#333' }, ticks: { color: '#888' } },
            x: { grid: { display: false }, ticks: { color: '#888' } },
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
        datasets: [
            {
                label: 'Revenue',
                data: labels.map(l => dailyTotals[l]),
                backgroundColor: '#d4af37',
                borderRadius: 8,
            },
        ],
    };

    const totalRevenue = reportData.reduce((sum, t) => sum + parseFloat(t.amount), 0);

    return (
        <div className="max-w-xl mx-auto w-full p-6">
            <header className="mb-8 text-center sm:text-left">
                <h1 className="text-3xl font-black text-gold uppercase tracking-tighter">Admin Overview</h1>
                <p className="text-gray-500 font-medium">Weekly Performance Tracking</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="card !mb-0 flex flex-col items-center justify-center py-8">
                    <p className="text-gray-400 text-sm uppercase font-bold tracking-widest mb-2">Total Revenue</p>
                    <h2 className="text-4xl font-black text-white">${totalRevenue.toFixed(2)}</h2>
                </div>
                <div className="card !mb-0 flex flex-col items-center justify-center py-8">
                    <p className="text-gray-400 text-sm uppercase font-bold tracking-widest mb-2">Transactions</p>
                    <h2 className="text-4xl font-black text-white">{reportData.length}</h2>
                </div>
            </div>

            <div className="card">
                <h3 className="text-xl font-bold mb-6 text-gray-200">Revenue Trends</h3>
                <div className="h-64">
                    {loading ? (
                        <div className="h-full flex items-center justify-center text-gray-500 italic">Loading analytics...</div>
                    ) : (
                        <Bar data={chartData} options={chartOptions} />
                    )}
                </div>
            </div>

            <div className="card">
                <h3 className="text-xl font-bold mb-4 text-gray-200">Recent Transactions</h3>
                <div className="space-y-3">
                    {reportData.slice(0, 10).map(t => (
                        <div key={t.id} className="flex justify-between items-center py-3 border-b border-gray-800 last:border-0">
                            <div>
                                <p className="text-white font-bold">${t.amount}</p>
                                <p className="text-xs text-gray-500">{new Date(t.timestamp).toLocaleString()}</p>
                            </div>
                            <span className="px-2 py-1 bg-gray-800 text-[10px] uppercase font-bold rounded text-gray-400">Verified</span>
                        </div>
                    ))}
                    {reportData.length === 0 && <p className="text-gray-500 italic py-4 text-center">No transactions recorded this week.</p>}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
