import React from 'react';
import './AboutUs.css';

const AboutUs = () => {
  return (
    <div className="about-us-container">
      <div className="hero-section">
        <h1 className="hero-title">Bridging the Rural-Urban Employment Divide</h1>
        <p className="hero-subtitle">Empowering Rural Communities Through Technology</p>
      </div>

      <div className="challenges-section">
        <h2 className="section-title">Challenges We Address</h2>
        <div className="challenges-grid">
          <div className="challenge-card">
            <div className="icon-container">
              <i className="fas fa-wifi-slash"></i>
            </div>
            <h3>Digital Connectivity</h3>
            <p>Overcoming poor internet access and digital literacy barriers in rural areas</p>
          </div>

          <div className="challenge-card">
            <div className="icon-container">
              <i className="fas fa-info-circle"></i>
            </div>
            <h3>Information Gap</h3>
            <p>Bridging the information divide between rural job seekers and employers</p>
          </div>

          <div className="challenge-card">
            <div className="icon-container">
              <i className="fas fa-search"></i>
            </div>
            <h3>Job Search Efficiency</h3>
            <p>Eliminating time-consuming manual job searches with smart technology</p>
          </div>

          <div className="challenge-card">
            <div className="icon-container">
              <i className="fas fa-language"></i>
            </div>
            <h3>Language Accessibility</h3>
            <p>Breaking language barriers with multilingual support</p>
          </div>
        </div>
      </div>

      <div className="solutions-section">
        <h2 className="section-title">Our Solutions</h2>
        <div className="solutions-grid">
          <div className="solution-card">
            <div className="icon-container">
              <i className="fas fa-mobile-alt"></i>
            </div>
            <h3>Mobile-First Approach</h3>
            <p>Accessible platform optimized for low-bandwidth connections</p>
          </div>

          <div className="solution-card">
            <div className="icon-container">
              <i className="fas fa-bell"></i>
            </div>
            <h3>Smart Notifications</h3>
            <p>Personalized job alerts based on skills and preferences</p>
          </div>

          <div className="solution-card">
            <div className="icon-container">
              <i className="fas fa-chart-line"></i>
            </div>
            <h3>Skill Development</h3>
            <p>Resources and training to enhance employability</p>
          </div>

          <div className="solution-card">
            <div className="icon-container">
              <i className="fas fa-handshake"></i>
            </div>
            <h3>Employer Connect</h3>
            <p>Direct bridge between rural talent and potential employers</p>
          </div>
        </div>
      </div>

      <div className="impact-section">
        <h2 className="section-title">Our Impact</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>10,000+</h3>
            <p>Rural Job Seekers Connected</p>
          </div>
          <div className="stat-card">
            <h3>500+</h3>
            <p>Employers Reached</p>
          </div>
          <div className="stat-card">
            <h3>50+</h3>
            <p>Villages Covered</p>
          </div>
          <div className="stat-card">
            <h3>1000+</h3>
            <p>Successful Placements</p>
          </div>
        </div>
      </div>

      <div className="mission-section">
        <h2 className="section-title">Our Mission</h2>
        <p className="mission-text">
          We are committed to creating equal employment opportunities for rural communities by leveraging technology to bridge the urban-rural divide. Our platform serves as a catalyst for economic empowerment, connecting rural talent with meaningful employment opportunities while addressing the unique challenges faced by rural job seekers.
        </p>
      </div>
    </div>
  );
};

export default AboutUs; 