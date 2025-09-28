const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage (in production, use a database)
let currentPoll = null;
let students = new Map(); // studentId -> { name, socketId, hasAnswered }
let pollResults = new Map(); // optionId -> count
let pollHistory = [];
let chatMessages = [];

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

app.get('/api/current-poll', (req, res) => {
  res.json({ 
    poll: currentPoll, 
    results: currentPoll ? Object.fromEntries(pollResults) : {},
    totalStudents: students.size,
    answeredStudents: Array.from(students.values()).filter(s => s.hasAnswered).length
  });
});

app.get('/api/poll-history', (req, res) => {
  res.json({ history: pollHistory });
});

app.post('/api/polls', (req, res) => {
  const { question, options, timeLimit = 60 } = req.body;
  
  if (!question || !options || options.length < 2) {
    return res.status(400).json({ error: 'Invalid poll data' });
  }

  // Check if we can create a new poll
  const allStudentsAnswered = Array.from(students.values()).every(s => s.hasAnswered);
  
  if (currentPoll && !allStudentsAnswered) {
    return res.status(400).json({ 
      error: 'Cannot create new poll while current poll is active and students haven\'t answered' 
    });
  }

  // Save previous poll to history if exists
  if (currentPoll) {
    pollHistory.push({
      ...currentPoll,
      results: Object.fromEntries(pollResults),
      completedAt: new Date().toISOString()
    });
  }

  // Create new poll
  currentPoll = {
    id: uuidv4(),
    question,
    options: options.map(option => ({ id: uuidv4(), text: option })),
    timeLimit,
    createdAt: new Date().toISOString(),
    isActive: true
  };

  // Reset poll results and student answers
  pollResults.clear();
  currentPoll.options.forEach(option => {
    pollResults.set(option.id, 0);
  });

  // Reset student answer status
  students.forEach(student => {
    student.hasAnswered = false;
  });

  // Emit new poll to all clients
  io.emit('newPoll', {
    poll: currentPoll,
    results: Object.fromEntries(pollResults)
  });

  // Start timer
  setTimeout(() => {
    if (currentPoll && currentPoll.id === currentPoll.id) {
      currentPoll.isActive = false;
      io.emit('pollEnded', {
        poll: currentPoll,
        results: Object.fromEntries(pollResults)
      });
    }
  }, timeLimit * 1000);

  res.json({ success: true, poll: currentPoll });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Handle student joining
  socket.on('joinAsStudent', ({ name }) => {
    if (!name || name.trim() === '') {
      socket.emit('error', { message: 'Name is required' });
      return;
    }

    // Check if name is already taken
    const existingStudent = Array.from(students.values()).find(s => s.name === name.trim());
    if (existingStudent) {
      socket.emit('error', { message: 'Name already taken' });
      return;
    }

    const studentId = uuidv4();
    students.set(studentId, {
      id: studentId,
      name: name.trim(),
      socketId: socket.id,
      hasAnswered: false,
      joinedAt: new Date().toISOString()
    });

    socket.studentId = studentId;
    socket.emit('studentJoined', { 
      studentId, 
      name: name.trim(),
      currentPoll: currentPoll ? {
        ...currentPoll,
        results: Object.fromEntries(pollResults)
      } : null
    });

    // Notify teacher about new student
    socket.broadcast.emit('studentListUpdated', {
      students: Array.from(students.values()).map(s => ({
        id: s.id,
        name: s.name,
        hasAnswered: s.hasAnswered
      }))
    });

    console.log(`Student ${name} joined with ID: ${studentId}`);
  });

  // Handle teacher joining
  socket.on('joinAsTeacher', () => {
    socket.isTeacher = true;
    socket.emit('teacherJoined', {
      currentPoll,
      results: currentPoll ? Object.fromEntries(pollResults) : {},
      students: Array.from(students.values()).map(s => ({
        id: s.id,
        name: s.name,
        hasAnswered: s.hasAnswered
      })),
      chatMessages
    });
    console.log('Teacher joined:', socket.id);
  });

  // Handle student answer submission
  socket.on('submitAnswer', ({ optionId }) => {
    if (!socket.studentId || !currentPoll || !currentPoll.isActive) {
      socket.emit('error', { message: 'Invalid submission' });
      return;
    }

    const student = students.get(socket.studentId);
    if (!student || student.hasAnswered) {
      socket.emit('error', { message: 'Already answered or invalid student' });
      return;
    }

    // Validate option
    const validOption = currentPoll.options.find(opt => opt.id === optionId);
    if (!validOption) {
      socket.emit('error', { message: 'Invalid option selected' });
      return;
    }

    // Record answer
    student.hasAnswered = true;
    student.selectedOption = optionId;
    const currentCount = pollResults.get(optionId) || 0;
    pollResults.set(optionId, currentCount + 1);

    // Emit updated results to all clients
    const results = Object.fromEntries(pollResults);
    io.emit('pollResultsUpdated', {
      results,
      totalStudents: students.size,
      answeredStudents: Array.from(students.values()).filter(s => s.hasAnswered).length
    });

    // Update student list for teacher
    io.emit('studentListUpdated', {
      students: Array.from(students.values()).map(s => ({
        id: s.id,
        name: s.name,
        hasAnswered: s.hasAnswered
      }))
    });

    socket.emit('answerSubmitted', { success: true });
    console.log(`Student ${student.name} answered poll`);
  });

  // Handle chat messages
  socket.on('sendChatMessage', ({ message, senderName, isTeacher }) => {
    if (!message || message.trim() === '') return;

    const chatMessage = {
      id: uuidv4(),
      message: message.trim(),
      senderName,
      isTeacher: !!isTeacher,
      timestamp: new Date().toISOString()
    };

    chatMessages.push(chatMessage);
    
    // Keep only last 100 messages
    if (chatMessages.length > 100) {
      chatMessages = chatMessages.slice(-100);
    }

    io.emit('newChatMessage', chatMessage);
  });

  // Handle student removal by teacher
  socket.on('removeStudent', ({ studentId }) => {
    if (!socket.isTeacher) {
      socket.emit('error', { message: 'Unauthorized' });
      return;
    }

    const student = students.get(studentId);
    if (student) {
      // Remove student's answer from results if they answered
      if (student.hasAnswered && student.selectedOption) {
        const currentCount = pollResults.get(student.selectedOption) || 0;
        if (currentCount > 0) {
          pollResults.set(student.selectedOption, currentCount - 1);
        }
      }

      // Remove student
      students.delete(studentId);

      // Find and disconnect student's socket
      const studentSocket = [...io.sockets.sockets.values()]
        .find(s => s.studentId === studentId);
      if (studentSocket) {
        studentSocket.emit('removedByTeacher');
        studentSocket.disconnect();
      }

      // Update all clients
      io.emit('studentListUpdated', {
        students: Array.from(students.values()).map(s => ({
          id: s.id,
          name: s.name,
          hasAnswered: s.hasAnswered
        }))
      });

      if (currentPoll) {
        io.emit('pollResultsUpdated', {
          results: Object.fromEntries(pollResults),
          totalStudents: students.size,
          answeredStudents: Array.from(students.values()).filter(s => s.hasAnswered).length
        });
      }

      console.log(`Student ${student.name} removed by teacher`);
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    if (socket.studentId) {
      const student = students.get(socket.studentId);
      if (student) {
        // Remove student's answer from results if they answered
        if (student.hasAnswered && student.selectedOption) {
          const currentCount = pollResults.get(student.selectedOption) || 0;
          if (currentCount > 0) {
            pollResults.set(student.selectedOption, currentCount - 1);
          }
        }

        students.delete(socket.studentId);
        
        // Update student list for all clients
        io.emit('studentListUpdated', {
          students: Array.from(students.values()).map(s => ({
            id: s.id,
            name: s.name,
            hasAnswered: s.hasAnswered
          }))
        });

        // Update poll results if there's an active poll
        if (currentPoll) {
          io.emit('pollResultsUpdated', {
            results: Object.fromEntries(pollResults),
            totalStudents: students.size,
            answeredStudents: Array.from(students.values()).filter(s => s.hasAnswered).length
          });
        }

        console.log(`Student ${student.name} disconnected`);
      }
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});