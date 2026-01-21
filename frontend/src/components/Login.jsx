import React, { useState } from 'react';
import { db } from '../db';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const Login = ({ onLogin, onBack }) => {
    const [username, setUsername] = useState('');
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');

    const handleKeyPress = (num) => {
        if (pin.length < 4) {
            const newPin = pin + num;
            setPin(newPin);
            if (newPin.length === 4) {
                verifyLogin(username, newPin);
            }
        }
    };

    const verifyLogin = async (finalUsername, finalPin) => {
        if (!finalUsername) {
            setError('Please enter username first');
            setPin('');
            return;
        }
        try {
            const response = await axios.post(`${API_URL}/auth/login`, {
                username: finalUsername.toLowerCase().trim(),
                pin: finalPin
            });
            const user = response.data;
            await db.session.put({ id: 'current', ...user });
            onLogin(user);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials');
            setPin('');
        }
    };

    return (
        <div className="max-w-md mx-auto w-full p-6">
            <div className="flex flex-col items-center mb-8">
                <div className="size-12 text-primary mb-4">
                    <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                        <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd"></path>
                    </svg>
                </div>
                <h1 className="text-2xl font-black text-[#111618] dark:text-white uppercase tracking-tight">Barbershop Tracker</h1>
            </div>

            <div className="card text-center">
                <h2 className="text-xl font-bold text-[#111618] dark:text-white mb-6">Staff Login</h2>

                <div className="mb-6 text-left">
                    <label className="block text-xs font-bold text-[#617f89] dark:text-gray-400 uppercase tracking-widest mb-2">Username</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. admin, john"
                        className="w-full bg-[#f6f8f8] dark:bg-white/5 border border-[#f0f3f4] dark:border-white/10 rounded-lg h-12 px-4 text-[#111618] dark:text-white focus:outline-none focus:border-primary transition-colors"
                    />
                </div>

                <div className="flex justify-center gap-4 mb-8">
                    {[...Array(4)].map((_, i) => (
                        <div
                            key={i}
                            className={`w-4 h-4 rounded-full transition-all duration-300 ${pin.length > i ? 'bg-primary scale-110' : 'bg-[#e2e8f0] dark:bg-white/10'}`}
                        />
                    ))}
                </div>

                {error && <p className="text-red-500 text-sm text-center mb-4 font-medium">{error}</p>}

                <div className="grid grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '←'].map((btn) => (
                        <button
                            key={btn}
                            className="w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-full bg-[#f6f8f8] dark:bg-white/5 border border-[#f0f3f4] dark:border-white/10 text-[#111618] dark:text-white text-xl font-bold flex items-center justify-center transition-all hover:border-primary active:scale-90"
                            onClick={() => {
                                if (btn === 'C') setPin('');
                                else if (btn === '←') setPin(pin.slice(0, -1));
                                else handleKeyPress(btn);
                            }}
                        >
                            {btn === '←' ? <span className="material-symbols-outlined">backspace</span> : btn}
                        </button>
                    ))}
                </div>

                <button
                    onClick={onBack}
                    className="mt-8 text-sm font-bold text-primary hover:underline transition-all"
                >
                    Back to Landing Page
                </button>
            </div>
        </div>
    );
};

export default Login;
