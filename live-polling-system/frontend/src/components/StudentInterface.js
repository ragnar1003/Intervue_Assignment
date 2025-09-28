import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import socketService from '../services/socketService';
import {
  setCurrentPoll,
  updatePollResults,
  endPoll,
  setPollError,
} from '../store/pollSlice';
import {
  setStudentJoined,
  setStudentError,
  setAnswerSubmitted,
  updateStudentsList,
  resetStudentState,
  clearStudent,
} from '../store/studentSlice';
import {
  addMessage,
  setMessages,
  toggleChat,
} from '../store/chatSlice';
import StudentNameForm from './StudentNameForm';
import PollVoting from './PollVoting';
import PollResults from './PollResults';
import ChatPopup from './ChatPopup';
import '../styles/StudentInterface.css';

const StudentInterface = () => {
  const dispatch = useDispatch();
  const { currentPoll, results, totalStudents, answeredStudents } = useSelector(state => state.poll);
  const { studentId, name, isJoined, hasAnswered } = useSelector(state => state.student);
  const { isOpen: isChatOpen, unreadCount } = useSelector(state => state.chat);
  
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [wasRemovedByTeacher, setWasRemovedByTeacher] = useState(false);

  useEffect(() => {
    // Connect to socket
    socketService.connect();

    // Set up event listeners
    socketService.on('studentJoined', (data) => {
      setIsConnected(true);
      dispatch(setStudentJoined({
        studentId: data.studentId,
        name: data.name,
      }));
      
      if (data.currentPoll) {
        dispatch(setCurrentPoll(data.currentPoll));
        dispatch(updatePollResults({
          results: data.currentPoll.results,
          totalStudents: 0, // Will be updated by studentListUpdated event
          answeredStudents: 0,
        }));
      }
    });

    socketService.on('newPoll', (data) => {
      dispatch(setCurrentPoll(data.poll));
      dispatch(updatePollResults({
        results: data.results,
        totalStudents: 0,
        answeredStudents: 0,
      }));
      dispatch(resetStudentState());
    });

    socketService.on('pollEnded', (data) => {
      dispatch(endPoll());
    });

    socketService.on('pollResultsUpdated', (data) => {
      dispatch(updatePollResults(data));
    });

    socketService.on('studentListUpdated', (data) => {
      dispatch(updateStudentsList(data.students));
    });

    socketService.on('answerSubmitted', (data) => {
      if (data.success) {
        // Answer submission will be handled by the component
      }
    });

    socketService.on('newChatMessage', (message) => {
      dispatch(addMessage(message));
    });

    socketService.on('removedByTeacher', () => {
      setWasRemovedByTeacher(true);
      dispatch(clearStudent());
      socketService.disconnect();
    });

    socketService.on('socketError', (error) => {
      setConnectionError(error.message);
      dispatch(setStudentError(error.message));
    });

    socketService.on('error', (error) => {
      dispatch(setStudentError(error.message));
    });

    return () => {
      socketService.disconnect();
    };
  }, [dispatch]);

  const handleJoinAsStudent = (studentName) => {
    if (!studentName.trim()) {
      dispatch(setStudentError('Name is required'));
      return;
    }

    dispatch(setStudentError(null));
    socketService.joinAsStudent(studentName.trim());
  };

  const handleSubmitAnswer = (optionId) => {
    if (!currentPoll || !currentPoll.isActive || hasAnswered) {
      return;
    }

    socketService.submitAnswer(optionId);
    dispatch(setAnswerSubmitted({ optionId }));
  };

  const handleSendChatMessage = (message) => {
    socketService.sendChatMessage(message, name, false);
  };

  const handleRetryConnection = () => {
    setConnectionError(null);
    setWasRemovedByTeacher(false);
    dispatch(clearStudent());
    socketService.connect();
  };

  // Show removal message
  if (wasRemovedByTeacher) {
    return (
      <div className="student-interface">
        <div className="removal-screen">
          <div className="removal-content">
            <div className="removal-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </div>
            <h2>Removed from Session</h2>
            <p>You have been removed from the polling session by the teacher.</p>
            <div className="removal-actions">
              <Link to="/" className="btn btn-primary">
                Go to Home
              </Link>
              <button onClick={handleRetryConnection} className="btn btn-secondary">
                Try to Rejoin
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show connection error
  if (connectionError && !isConnected) {
    return (
      <div className="student-interface">
        <div className="error-screen">
          <div className="error-content">
            <div className="error-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <h2>Connection Error</h2>
            <p>{connectionError}</p>
            <div className="error-actions">
              <button onClick={handleRetryConnection} className="btn btn-primary">
                Retry Connection
              </button>
              <Link to="/" className="btn btn-secondary">
                Go to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="student-interface">
      <header className="student-header">
        <div className="container">
          <div className="header-content">
            <div className="header-left">
              <Link to="/" className="back-link">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
                Back to Home
              </Link>
              <h1 className="student-title">Student Portal</h1>
              {isJoined && (
                <div className="student-info">
                  <span className="student-name-display">
                    👨‍🎓 {name}
                  </span>
                  <div className="connection-status">
                    <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></span>
                    {isConnected ? 'Connected' : 'Connecting...'}
                  </div>
                </div>
              )}
            </div>
            <div className="header-right">
              {isJoined && (
                <button 
                  className={`chat-toggle-btn ${unreadCount > 0 ? 'has-unread' : ''}`}
                  onClick={() => dispatch(toggleChat())}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                  Chat
                  {unreadCount > 0 && (
                    <span className="unread-badge">{unreadCount}</span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="student-main">
        <div className="container">
          {!isJoined ? (
            <div className="join-section">
              <div className="join-content">
                <div className="join-header">
                  <h2>Join the Polling Session</h2>
                  <p>Enter your name to participate in live polls</p>
                </div>
                <StudentNameForm onSubmit={handleJoinAsStudent} />
              </div>
            </div>
          ) : (
            <div className="poll-section">
              {currentPoll ? (
                <>
                  {currentPoll.isActive && !hasAnswered ? (
                    <PollVoting 
                      poll={currentPoll}
                      onSubmitAnswer={handleSubmitAnswer}
                    />
                  ) : (
                    <PollResults 
                      poll={currentPoll}
                      results={results}
                      totalStudents={totalStudents}
                      answeredStudents={answeredStudents}
                      isTeacher={false}
                      hasAnswered={hasAnswered}
                    />
                  )}
                </>
              ) : (
                <div className="waiting-for-poll">
                  <div className="waiting-content">
                    <div className="waiting-icon">
                      <div className="waiting-animation">
                        <div className="waiting-dot"></div>
                        <div className="waiting-dot"></div>
                        <div className="waiting-dot"></div>
                      </div>
                    </div>
                    <h3>Waiting for Poll</h3>
                    <p>The teacher hasn't started a poll yet. Please wait...</p>
                    <div className="waiting-stats">
                      <span>{totalStudents} students connected</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {isChatOpen && isJoined && (
        <ChatPopup 
          onSendMessage={handleSendChatMessage}
          senderName={name}
          isTeacher={false}
        />
      )}
    </div>
  );
};

export default StudentInterface;