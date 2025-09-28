import React, { useState, useEffect } from 'react';
import '../styles/PollResults.css';

const PollResults = ({ poll, results, totalStudents, answeredStudents, isTeacher = false }) => {
  const [timeRemaining, setTimeRemaining] = useState(0);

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

  const getPercentage = (optionId) => {
    if (!answeredStudents || answeredStudents === 0) return 0;
    const count = results[optionId] || 0;
    return Math.round((count / answeredStudents) * 100);
  };

  const getMaxVotes = () => {
    return Math.max(...Object.values(results || {}), 0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!poll) {
    return (
      <div className="poll-results empty">
        <div className="empty-state">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 6v6l4 2"/>
            </svg>
          </div>
          <h3>No Active Poll</h3>
          <p>Create a poll to see results here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="poll-results">
      <div className="poll-header">
        <div className="poll-info">
          <h3 className="poll-question">{poll.question}</h3>
          <div className="poll-meta">
            <div className="poll-status">
              <span className={`status-badge ${poll.isActive ? 'active' : 'ended'}`}>
                {poll.isActive ? 'Active' : 'Ended'}
              </span>
              {poll.isActive && timeRemaining > 0 && (
                <span className={`timer ${timeRemaining <= 10 ? 'warning' : ''}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12,6 12,12 16,14"/>
                  </svg>
                  {formatTime(timeRemaining)}
                </span>
              )}
            </div>
            <div className="participation-info">
              <span className="participation-text">
                {answeredStudents} of {totalStudents} students answered
              </span>
              <div className="participation-bar">
                <div 
                  className="participation-fill"
                  style={{ 
                    width: totalStudents > 0 ? `${(answeredStudents / totalStudents) * 100}%` : '0%' 
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="poll-options">
        {poll.options.map((option, index) => {
          const votes = results[option.id] || 0;
          const percentage = getPercentage(option.id);
          const isWinning = votes > 0 && votes === getMaxVotes() && answeredStudents > 0;
          
          return (
            <div 
              key={option.id} 
              className={`option-result ${isWinning ? 'winning' : ''}`}
            >
              <div className="option-header">
                <div className="option-label">
                  <span className="option-letter">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="option-text">{option.text}</span>
                </div>
                <div className="option-stats">
                  <span className="vote-count">{votes} votes</span>
                  <span className="vote-percentage">{percentage}%</span>
                </div>
              </div>
              <div className="option-bar">
                <div 
                  className="option-fill"
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {answeredStudents === 0 && poll.isActive && (
        <div className="waiting-message">
          <div className="waiting-icon">
            <div className="pulse-dot"></div>
            <div className="pulse-dot"></div>
            <div className="pulse-dot"></div>
          </div>
          <p>Waiting for students to answer...</p>
        </div>
      )}

      {poll.isActive && answeredStudents === totalStudents && totalStudents > 0 && (
        <div className="completion-message">
          <div className="completion-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22,4 12,14.01 9,11.01"/>
            </svg>
          </div>
          <p>All students have answered! Poll will end when timer runs out.</p>
        </div>
      )}

      {!poll.isActive && (
        <div className="poll-summary">
          <div className="summary-header">
            <h4>Final Results</h4>
            <span className="total-responses">
              Total responses: {answeredStudents}
            </span>
          </div>
          {answeredStudents > 0 ? (
            <div className="winner-announcement">
              {(() => {
                const maxVotes = getMaxVotes();
                const winners = poll.options.filter(opt => (results[opt.id] || 0) === maxVotes);
                
                if (winners.length === 1) {
                  const winnerIndex = poll.options.findIndex(opt => opt.id === winners[0].id);
                  return (
                    <div className="winner">
                      <span className="winner-label">Winner:</span>
                      <span className="winner-option">
                        {String.fromCharCode(65 + winnerIndex)} - {winners[0].text}
                      </span>
                      <span className="winner-votes">
                        ({maxVotes} votes, {getPercentage(winners[0].id)}%)
                      </span>
                    </div>
                  );
                } else if (winners.length > 1) {
                  return (
                    <div className="tie">
                      <span className="tie-label">Tie between:</span>
                      <span className="tie-options">
                        {winners.map((winner, idx) => {
                          const winnerIndex = poll.options.findIndex(opt => opt.id === winner.id);
                          return `${String.fromCharCode(65 + winnerIndex)} - ${winner.text}`;
                        }).join(', ')}
                      </span>
                      <span className="tie-votes">
                        ({maxVotes} votes each)
                      </span>
                    </div>
                  );
                }
              })()}
            </div>
          ) : (
            <div className="no-responses">
              <p>No students responded to this poll.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PollResults;