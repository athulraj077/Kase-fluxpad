import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../Components/axiosInstance';
import Navbar from './Navbar';
import './Login.css';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [resetLink, setResetLink] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/auth/forgot-password', { email });
            setMessage(res.data.message);
            if (res.data.resetLink) {
                setResetLink(res.data.resetLink);
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Error sending reset link');
        }
    };

    return (
        <div className="auth-page">
            <Navbar />
            <div className="auth-container">
                <div className="auth-card">
                    <h2 className="auth-title">Forgot Password</h2>
                    <p style={{ textAlign: 'center', color: 'var(--subtle)', marginBottom: '20px' }}>
                        Enter your email to receive a reset link.
                    </p>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <input
                            className="input"
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <button type="submit" className="btn">
                            Send Reset Link
                        </button>
                    </form>

                    {message && (
                        <div style={{ marginTop: '20px', textAlign: 'center', color: 'var(--accent)' }}>
                            {message}
                        </div>
                    )}

                    {resetLink && (
                        <div style={{ marginTop: '10px', textAlign: 'center', wordBreak: 'break-all' }}>
                            <p style={{ color: 'var(--text)' }}>Simulated Link:</p>
                            <a href={resetLink} style={{ color: 'var(--primary)' }}>{resetLink}</a>
                        </div>
                    )}

                    <p className="switch-auth">
                        Remembered?{' '}
                        <span className="switch-link" onClick={() => navigate('/')}>
                            Login
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}
