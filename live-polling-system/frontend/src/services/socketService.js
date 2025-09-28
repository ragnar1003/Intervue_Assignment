import io from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.callbacks = {};
  }

  connect(serverUrl = process.env.REACT_APP_SERVER_URL || 'http://localhost:5000') {
    this.socket = io(serverUrl);
    
    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
      this.emit('socketError', error);
    });

    // Register all event listeners
    this.socket.on('newPoll', (data) => this.emit('newPoll', data));
    this.socket.on('pollEnded', (data) => this.emit('pollEnded', data));
    this.socket.on('pollResultsUpdated', (data) => this.emit('pollResultsUpdated', data));
    this.socket.on('studentJoined', (data) => this.emit('studentJoined', data));
    this.socket.on('teacherJoined', (data) => this.emit('teacherJoined', data));
    this.socket.on('studentListUpdated', (data) => this.emit('studentListUpdated', data));
    this.socket.on('answerSubmitted', (data) => this.emit('answerSubmitted', data));
    this.socket.on('newChatMessage', (data) => this.emit('newChatMessage', data));
    this.socket.on('removedByTeacher', () => this.emit('removedByTeacher'));

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Event emitter pattern
  on(event, callback) {
    if (!this.callbacks[event]) {
      this.callbacks[event] = [];
    }
    this.callbacks[event].push(callback);
  }

  off(event, callback) {
    if (this.callbacks[event]) {
      this.callbacks[event] = this.callbacks[event].filter(cb => cb !== callback);
    }
  }

  emit(event, data) {
    if (this.callbacks[event]) {
      this.callbacks[event].forEach(callback => callback(data));
    }
  }

  // Socket.io methods
  joinAsStudent(name) {
    if (this.socket) {
      this.socket.emit('joinAsStudent', { name });
    }
  }

  joinAsTeacher() {
    if (this.socket) {
      this.socket.emit('joinAsTeacher');
    }
  }

  submitAnswer(optionId) {
    if (this.socket) {
      this.socket.emit('submitAnswer', { optionId });
    }
  }

  sendChatMessage(message, senderName, isTeacher = false) {
    if (this.socket) {
      this.socket.emit('sendChatMessage', { message, senderName, isTeacher });
    }
  }

  removeStudent(studentId) {
    if (this.socket) {
      this.socket.emit('removeStudent', { studentId });
    }
  }

  isConnected() {
    return this.socket && this.socket.connected;
  }
}

const socketService = new SocketService();
export default socketService;