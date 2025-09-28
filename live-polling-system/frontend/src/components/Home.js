import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Home.css';

const Home = () => {
  return (
    <div className="home-container">
      <div className="home-content">
        <div className="hero-section">
          <h1 className="hero-title">Live Polling System</h1>
          <p className="hero-subtitle">
            Create interactive polls and engage with your audience in real-time
          </p>
        </div>

        <div className="role-selection">
          <div className="role-card teacher-card">
            <div className="role-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <h2 className="role-title">Teacher</h2>
            <p className="role-description">
              Create polls, ask questions, and view live results from your students
            </p>
            <ul className="role-features">
              <li>Create multiple choice polls</li>
              <li>View real-time results</li>
              <li>Manage student participation</li>
              <li>Access poll history</li>
            </ul>
            <Link to="/teacher" className="btn btn-primary role-btn">
              Join as Teacher
            </Link>
          </div>

          <div className="role-card student-card">
            <div className="role-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <h2 className="role-title">Student</h2>
            <p className="role-description">
              Join polls, submit your answers, and see live results with other participants
            </p>
            <ul className="role-features">
              <li>Join with your name</li>
              <li>Answer poll questions</li>
              <li>View live results</li>
              <li>60-second response timer</li>
            </ul>
            <Link to="/student" className="btn btn-success role-btn">
              Join as Student
            </Link>
          </div>
        </div>

        <div className="features-section">
          <h3>Key Features</h3>
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon">⚡</div>
              <h4>Real-time Updates</h4>
              <p>See results update instantly as votes come in</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">⏱️</div>
              <h4>Timed Polls</h4>
              <p>60-second countdown timer for each question</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">💬</div>
              <h4>Live Chat</h4>
              <p>Interactive communication between teachers and students</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📊</div>
              <h4>Poll History</h4>
              <p>Access and review past poll results</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;