import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import '../styles/StudentNameForm.css';

const StudentNameForm = ({ onSubmit }) => {
  const { error, isLoading } = useSelector(state => state.student);
  const [name, setName] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      return;
    }

    setIsValidating(true);
    
    // Add a small delay for better UX
    setTimeout(() => {
      onSubmit(name.trim());
      setIsValidating(false);
    }, 500);
  };

  const isFormValid = name.trim().length >= 2 && name.trim().length <= 30;

  return (
    <div className="student-name-form">
      <form onSubmit={handleSubmit} className="name-form">
        <div className="form-group">
          <label htmlFor="studentName" className="form-label">
            Enter your name to join
          </label>
          <div className="name-input-container">
            <div className="name-input-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <input
              type="text"
              id="studentName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name (2-30 characters)"
              className={`form-input name-input ${error ? 'error' : ''}`}
              maxLength="30"
              disabled={isValidating || isLoading}
              autoFocus
            />
          </div>
          <div className="input-help">
            <span className={`char-count ${name.length > 30 ? 'over-limit' : ''}`}>
              {name.length}/30 characters
            </span>
            {name.length > 0 && name.length < 2 && (
              <span className="validation-message warning">
                Name must be at least 2 characters
              </span>
            )}
          </div>
        </div>

        {error && (
          <div className="error-message">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        <button
          type="submit"
          className={`btn btn-success join-btn ${!isFormValid ? 'disabled' : ''}`}
          disabled={!isFormValid || isValidating || isLoading}
        >
          {isValidating || isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Joining...
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                <polyline points="10,17 15,12 10,7"/>
                <line x1="15" y1="12" x2="3" y2="12"/>
              </svg>
              Join Session
            </>
          )}
        </button>
      </form>

      <div className="join-info">
        <div className="info-item">
          <div className="info-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 12l2 2 4-4"/>
              <path d="M21 12c-1 0-3-1-3-3s2-3 3-3 3 1 3 3-2 3-3 3"/>
              <path d="M3 12c1 0 3-1 3-3s-2-3-3-3-3 1-3 3 2 3 3 3"/>
              <path d="M3 12h6m12 0h-6"/>
            </svg>
          </div>
          <div className="info-text">
            <strong>Unique Name Required</strong>
            <p>Choose a name that hasn't been taken by other students</p>
          </div>
        </div>

        <div className="info-item">
          <div className="info-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12,6 12,12 16,14"/>
            </svg>
          </div>
          <div className="info-text">
            <strong>60 Second Timer</strong>
            <p>You'll have 60 seconds to answer each poll question</p>
          </div>
        </div>

        <div className="info-item">
          <div className="info-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <div className="info-text">
            <strong>Live Chat Available</strong>
            <p>Communicate with your teacher and classmates</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentNameForm;