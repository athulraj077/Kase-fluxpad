import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from '../Components/axiosInstance';
import Navbar from './Navbar';
import './Login.css';

export default function ResetPassword() {
    const [password, setPassword] = useState('');
    const { token } = useParams();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`/auth/reset-password/${token}`, { password });
            alert('Password reset successful! Please login.');
            navigate('/');
        } catch (err) {
            alert(err.response?.data?.message || 'Error resetting password');
        }
    };

    return (
        <div className="auth-page">
            <Navbar />
            <div className="auth-container">
                <div className="auth-card">
                    <h2 className="auth-title">Reset Password</h2>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <input
                            className="input"
                            type="password"
                            placeholder="New Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <button type="submit" className="btn">
                            Reset Password
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
