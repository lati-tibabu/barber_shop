import React, { useState } from 'react';
import { db } from '../db';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const Login = ({ onLogin }) => {
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');

    const handleKeyPress = (num) => {
        if (pin.length < 4) {
            const newPin = pin + num;
            setPin(newPin);
            if (newPin.length === 4) {
                verifyPin(newPin);
            }
        }
    };

    const verifyPin = async (finalPin) => {
        try {
            const response = await axios.post(`${API_URL}/auth/login`, { pin: finalPin });
            const user = response.data;
            await db.session.put({ id: 'current', ...user });
            onLogin(user);
        } catch (err) {
            setError('Invalid PIN');
            setPin('');
        }
    };

    return (
        <div className="max-w-md mx-auto w-full p-6">
            <h1 className="text-4xl font-extrabold text-gold text-center mb-8 uppercase tracking-widest">Barber Shop</h1>
            <div className="card">
                <h2 className="text-2xl font-semibold text-white text-center mb-6">Enter PIN</h2>
                <div className="flex justify-center gap-4 mb-8">
                    {[...Array(4)].map((_, i) => (
                        <div
                            key={i}
                            className={`w-4 h-4 rounded-full transition-colors duration-200 ${pin.length > i ? 'bg-gold' : 'bg-gray-700'}`}
                        />
                    ))}
                </div>

                {error && <p className="text-red-500 text-center mb-4 font-medium">{error}</p>}

                <div className="grid grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '←'].map((btn) => (
                        <button
                            key={btn}
                            className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-gray-800/50 border border-gray-700 text-2xl font-bold flex items-center justify-center transition-all hover:bg-gray-700 active:scale-90"
                            onClick={() => {
                                if (btn === 'C') setPin('');
                                else if (btn === '←') setPin(pin.slice(0, -1));
                                else handleKeyPress(btn);
                            }}
                        >
                            {btn}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Login;
