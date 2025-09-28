import React, { useState } from 'react';
import '../styles/StudentsList.css';

const StudentsList = ({ students, onRemoveStudent }) => {
  const [showConfirmRemove, setShowConfirmRemove] = useState(null);

  const handleRemoveClick = (studentId) => {
    setShowConfirmRemove(studentId);
  };

  const confirmRemove = (studentId) => {
    onRemoveStudent(studentId);
    setShowConfirmRemove(null);
  };

  const cancelRemove = () => {
    setShowConfirmRemove(null);
  };

  const getStudentStats = () => {
    const total = students.length;
    const answered = students.filter(s => s.hasAnswered).length;
    const pending = total - answered;
    
    return { total, answered, pending };
  };

  const { total, answered, pending } = getStudentStats();

  return (
    <div className="students-list">
      <div className="students-header">
        <h3>Connected Students</h3>
        <div className="students-stats">
          <div className="stat-item">
            <span className="stat-value">{total}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-item answered">
            <span className="stat-value">{answered}</span>
            <span className="stat-label">Answered</span>
          </div>
          <div className="stat-item pending">
            <span className="stat-value">{pending}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>
      </div>

      <div className="students-container">
        {students.length === 0 ? (
          <div className="empty-students">
            <div className="empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <p>No students connected yet</p>
            <small>Students will appear here when they join</small>
          </div>
        ) : (
          <div className="students-grid">
            {students.map((student) => (
              <div 
                key={student.id} 
                className={`student-card ${student.hasAnswered ? 'answered' : 'pending'}`}
              >
                <div className="student-info">
                  <div className="student-avatar">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="student-details">
                    <span className="student-name">{student.name}</span>
                    <span className={`student-status ${student.hasAnswered ? 'answered' : 'pending'}`}>
                      {student.hasAnswered ? (
                        <>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                            <polyline points="22,4 12,14.01 9,11.01"/>
                          </svg>
                          Answered
                        </>
                      ) : (
                        <>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10"/>
                            <polyline points="12,6 12,12 16,14"/>
                          </svg>
                          Pending
                        </>
                      )}
                    </span>
                  </div>
                </div>
                
                <div className="student-actions">
                  {showConfirmRemove === student.id ? (
                    <div className="confirm-remove">
                      <span className="confirm-text">Remove?</span>
                      <button 
                        onClick={() => confirmRemove(student.id)}
                        className="confirm-btn danger"
                        title="Confirm remove"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="20,6 9,17 4,12"/>
                        </svg>
                      </button>
                      <button 
                        onClick={cancelRemove}
                        className="confirm-btn cancel"
                        title="Cancel"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="18" y1="6" x2="6" y2="18"/>
                          <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleRemoveClick(student.id)}
                      className="remove-btn" 
                      title={`Remove ${student.name}`}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"/>
                        <line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {students.length > 0 && (
        <div className="students-footer">
          <div className="progress-summary">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ 
                  width: total > 0 ? `${(answered / total) * 100}%` : '0%' 
                }}
              ></div>
            </div>
            <span className="progress-text">
              {answered} of {total} students have answered
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentsList;