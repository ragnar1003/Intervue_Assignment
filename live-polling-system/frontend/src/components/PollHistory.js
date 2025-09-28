import React from 'react';
import { useSelector } from 'react-redux';
import '../styles/PollHistory.css';

const PollHistory = () => {
  const { pollHistory } = useSelector(state => state.poll);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const calculateWinner = (poll) => {
    const maxVotes = Math.max(...Object.values(poll.results || {}), 0);
    const winners = poll.options.filter(opt => (poll.results[opt.id] || 0) === maxVotes);
    return { winners, maxVotes };
  };

  return (
    <div className="poll-history">
      <div className="history-header">
        <h2>Poll History</h2>
        <span className="history-count">
          {pollHistory.length} polls completed
        </span>
      </div>

      <div className="history-content">
        {pollHistory.length === 0 ? (
          <div className="empty-history">
            <div className="empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10,9 9,9 8,9"/>
              </svg>
            </div>
            <h3>No Poll History</h3>
            <p>Completed polls will appear here for review.</p>
          </div>
        ) : (
          <div className="history-list">
            {pollHistory.map((poll, index) => {
              const { winners, maxVotes } = calculateWinner(poll);
              const totalResponses = Object.values(poll.results || {}).reduce((sum, count) => sum + count, 0);
              
              return (
                <div key={poll.id} className="history-item">
                  <div className="history-item-header">
                    <h3 className="history-question">{poll.question}</h3>
                    <div className="history-meta">
                      <span className="history-date">
                        {formatDate(poll.completedAt)}
                      </span>
                      <span className="history-responses">
                        {totalResponses} responses
                      </span>
                    </div>
                  </div>

                  <div className="history-results">
                    {poll.options.map((option, optIndex) => {
                      const votes = poll.results[option.id] || 0;
                      const percentage = totalResponses > 0 ? Math.round((votes / totalResponses) * 100) : 0;
                      const isWinner = winners.some(w => w.id === option.id);
                      
                      return (
                        <div key={option.id} className={`history-option ${isWinner ? 'winner' : ''}`}>
                          <div className="option-info">
                            <span className="option-letter">
                              {String.fromCharCode(65 + optIndex)}
                            </span>
                            <span className="option-text">{option.text}</span>
                            <span className="option-stats">
                              {votes} votes ({percentage}%)
                            </span>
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

                  {winners.length > 0 && (
                    <div className="history-winner">
                      {winners.length === 1 ? (
                        <span className="winner-text">
                          Winner: {winners[0].text} ({maxVotes} votes)
                        </span>
                      ) : (
                        <span className="tie-text">
                          Tie: {winners.map(w => w.text).join(', ')} ({maxVotes} votes each)
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PollHistory;