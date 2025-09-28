import React, { useState, useEffect } from 'react';
import '../styles/PollVoting.css';

const PollVoting = ({ poll, onSubmitAnswer }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (poll && poll.isActive) {
      const startTime = new Date(poll.createdAt).getTime();
      const endTime = startTime + (poll.timeLimit * 1000);
      
      const timer = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, Math.ceil((endTime - now) / 1000));
        setTimeRemaining(remaining);
        
        if (remaining === 0) {
          clearInterval(timer);
        }
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [poll]);

  const handleOptionSelect = (optionId) => {
    if (!isSubmitting && timeRemaining > 0) {
      setSelectedOption(optionId);
    }
  };

  const handleSubmit = async () => {
    if (selectedOption && !isSubmitting && timeRemaining > 0) {
      setIsSubmitting(true);
      
      // Add a small delay for better UX
      setTimeout(() => {
        onSubmitAnswer(selectedOption);
        setIsSubmitting(false);
      }, 300);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeWarning = () => {
    if (timeRemaining <= 10) return 'critical';
    if (timeRemaining <= 30) return 'warning';
    return 'normal';
  };

  if (!poll || !poll.isActive) {
    return (
      <div className="poll-voting">
        <div className="poll-ended-message">
          <div className="ended-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12,6 12,12 16,14"/>
            </svg>
          </div>
          <h3>Poll Ended</h3>
          <p>This poll is no longer accepting answers.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="poll-voting">
      <div className="voting-header">
        <div className="poll-info">
          <h2 className="poll-question">{poll.question}</h2>
          <div className="poll-instructions">
            Select one option and click submit to cast your vote
          </div>
        </div>
        
        <div className="timer-section">
          <div className={`timer-display ${getTimeWarning()}`}>
            <div className="timer-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
            </div>
            <div className="timer-text">
              <span className="timer-value">{formatTime(timeRemaining)}</span>
              <span className="timer-label">remaining</span>
            </div>
          </div>
          
          <div className="timer-bar">
            <div 
              className={`timer-fill ${getTimeWarning()}`}
              style={{ 
                width: `${(timeRemaining / poll.timeLimit) * 100}%`,
                transition: 'width 1s linear'
              }}
            ></div>
          </div>
        </div>
      </div>

      <div className="voting-options">
        {poll.options.map((option, index) => (
          <div
            key={option.id}
            className={`voting-option ${selectedOption === option.id ? 'selected' : ''} ${timeRemaining === 0 ? 'disabled' : ''}`}
            onClick={() => handleOptionSelect(option.id)}
          >
            <div className="option-radio">
              <div className="radio-outer">
                {selectedOption === option.id && (
                  <div className="radio-inner"></div>
                )}
              </div>
            </div>
            <div className="option-content">
              <div className="option-label">
                <span className="option-letter">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="option-text">{option.text}</span>
              </div>
            </div>
            <div className="option-select-indicator">
              {selectedOption === option.id && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20,6 9,17 4,12"/>
                </svg>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="voting-actions">
        {timeRemaining === 0 ? (
          <div className="time-up-message">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            Time's up! Poll has ended.
          </div>
        ) : (
          <>
            <div className="selection-summary">
              {selectedOption ? (
                <span className="selection-text">
                  Selected: Option {String.fromCharCode(65 + poll.options.findIndex(opt => opt.id === selectedOption))}
                </span>
              ) : (
                <span className="selection-hint">
                  Please select an option above
                </span>
              )}
            </div>
            
            <button
              onClick={handleSubmit}
              className={`btn btn-primary submit-btn ${!selectedOption || isSubmitting ? 'disabled' : ''}`}
              disabled={!selectedOption || isSubmitting || timeRemaining === 0}
            >
              {isSubmitting ? (
                <>
                  <span className="loading-spinner"></span>
                  Submitting...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                    <polyline points="22,4 12,14.01 9,11.01"/>
                  </svg>
                  Submit Answer
                </>
              )}
            </button>
          </>
        )}
      </div>

      {timeRemaining <= 10 && timeRemaining > 0 && (
        <div className="urgency-message">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          Hurry up! Only {timeRemaining} seconds left!
        </div>
      )}
    </div>
  );
};

export default PollVoting;