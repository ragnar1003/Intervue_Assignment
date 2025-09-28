import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import socketService from '../services/socketService';
import apiService from '../services/apiService';
import {
  setCurrentPoll,
  updatePollResults,
  setPollHistory,
  setPollLoading,
  setPollError,
  endPoll,
} from '../store/pollSlice';
import {
  updateStudentsList,
} from '../store/studentSlice';
import {
  addMessage,
  setMessages,
  toggleChat,
} from '../store/chatSlice';
import PollCreator from './PollCreator';
import PollResults from './PollResults';
import StudentsList from './StudentsList';
import ChatPopup from './ChatPopup';
import PollHistory from './PollHistory';
import '../styles/TeacherDashboard.css';

const TeacherDashboard = () => {
  const dispatch = useDispatch();
  const { currentPoll, results, totalStudents, answeredStudents } = useSelector(state => state.poll);
  const { students } = useSelector(state => state.student);
  const { isOpen: isChatOpen, unreadCount } = useSelector(state => state.chat);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to socket and join as teacher
    socketService.connect();
    socketService.joinAsTeacher();

    // Set up event listeners
    socketService.on('teacherJoined', (data) => {
      setIsConnected(true);
      if (data.currentPoll) {
        dispatch(setCurrentPoll(data.currentPoll));
        dispatch(updatePollResults({
          results: data.results,
          totalStudents: data.students.length,
          answeredStudents: data.students.filter(s => s.hasAnswered).length,
        }));
      }
      dispatch(updateStudentsList(data.students));
      dispatch(setMessages(data.chatMessages || []));
    });

    socketService.on('newPoll', (data) => {
      dispatch(setCurrentPoll(data.poll));
      dispatch(updatePollResults({
        results: data.results,
        totalStudents: students.length,
        answeredStudents: 0,
      }));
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

    socketService.on('newChatMessage', (message) => {
      dispatch(addMessage(message));
    });

    socketService.on('socketError', (error) => {
      dispatch(setPollError(error.message));
    });

    // Load poll history
    loadPollHistory();

    return () => {
      socketService.disconnect();
    };
  }, [dispatch, students.length]);

  const loadPollHistory = async () => {
    try {
      const response = await apiService.getPollHistory();
      dispatch(setPollHistory(response.history));
    } catch (error) {
      console.error('Failed to load poll history:', error);
    }
  };

  const handleCreatePoll = async (pollData) => {
    dispatch(setPollLoading(true));
    dispatch(setPollError(null));
    
    try {
      await apiService.createPoll(pollData);
      // Poll will be updated via socket event
    } catch (error) {
      dispatch(setPollError(error.message));
    } finally {
      dispatch(setPollLoading(false));
    }
  };

  const handleRemoveStudent = (studentId) => {
    socketService.removeStudent(studentId);
  };

  const handleSendChatMessage = (message) => {
    socketService.sendChatMessage(message, 'Teacher', true);
  };

  const canCreateNewPoll = () => {
    return !currentPoll || (currentPoll && !currentPoll.isActive) || 
           (currentPoll && currentPoll.isActive && answeredStudents === totalStudents);
  };

  return (
    <div className="teacher-dashboard">
      <header className="dashboard-header">
        <div className="container">
          <div className="header-content">
            <div className="header-left">
              <Link to="/" className="back-link">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
                Back to Home
              </Link>
              <h1 className="dashboard-title">Teacher Dashboard</h1>
              <div className="connection-status">
                <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></span>
                {isConnected ? 'Connected' : 'Connecting...'}
              </div>
            </div>
            <div className="header-right">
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
            </div>
          </div>
        </div>
      </header>

      <div className="dashboard-nav">
        <div className="container">
          <nav className="nav-tabs">
            <button 
              className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
            <button 
              className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              Poll History
            </button>
          </nav>
        </div>
      </div>

      <main className="dashboard-main">
        <div className="container">
          {activeTab === 'dashboard' && (
            <div className="dashboard-grid">
              <div className="main-panel">
                <div className="poll-section">
                  <div className="section-header">
                    <h2>Current Poll</h2>
                    <div className="students-summary">
                      <span className="students-count">
                        {totalStudents} students connected
                      </span>
                      {currentPoll && currentPoll.isActive && (
                        <span className="answered-count">
                          {answeredStudents}/{totalStudents} answered
                        </span>
                      )}
                    </div>
                  </div>

                  {currentPoll ? (
                    <PollResults 
                      poll={currentPoll}
                      results={results}
                      totalStudents={totalStudents}
                      answeredStudents={answeredStudents}
                      isTeacher={true}
                    />
                  ) : (
                    <div className="no-poll-message">
                      <div className="no-poll-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"/>
                          <path d="M12 6v6l4 2"/>
                        </svg>
                      </div>
                      <h3>No Active Poll</h3>
                      <p>Create a new poll to get started with your students.</p>
                    </div>
                  )}
                </div>

                <div className="poll-creator-section">
                  <div className="section-header">
                    <h2>Create New Poll</h2>
                  </div>
                  <PollCreator 
                    onCreatePoll={handleCreatePoll}
                    canCreate={canCreateNewPoll()}
                    currentPoll={currentPoll}
                  />
                </div>
              </div>

              <div className="sidebar-panel">
                <StudentsList 
                  students={students}
                  onRemoveStudent={handleRemoveStudent}
                />
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <PollHistory />
          )}
        </div>
      </main>

      {isChatOpen && (
        <ChatPopup 
          onSendMessage={handleSendChatMessage}
          senderName="Teacher"
          isTeacher={true}
        />
      )}
    </div>
  );
};

export default TeacherDashboard;