import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <div className="home-page">
        <section className="home-hero">

          <div className="hero-card">
            <h1 className="home-title">
              Welcome to <span className="brand">Fluxpad</span>
            </h1>

            <h2 className="home-tagline">Where ideas flow at the speed of thought</h2>

            <p className="home-description">
              Type once, see everywhere. Collaborate instantly, stay connected, and watch your thoughts grow with every keystroke.
            </p>


            <div className="cta-buttons">
              <button className="btn-hover" onClick={() => navigate('/login')}>Login</button>
              <button className="btn-hover" onClick={() => navigate('/register')}>Register</button>



            </div>
          </div>

        </section>
      </div>
    </>
  );
}
