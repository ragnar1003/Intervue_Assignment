import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentPoll: null,
  results: {},
  totalStudents: 0,
  answeredStudents: 0,
  pollHistory: [],
  isLoading: false,
  error: null,
  timeRemaining: 0,
  isActive: false,
};

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    setPollLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setPollError: (state, action) => {
      state.error = action.payload;
    },
    setCurrentPoll: (state, action) => {
      state.currentPoll = action.payload;
      state.isActive = action.payload?.isActive || false;
      if (action.payload) {
        state.timeRemaining = action.payload.timeLimit || 60;
      }
    },
    updatePollResults: (state, action) => {
      state.results = action.payload.results;
      state.totalStudents = action.payload.totalStudents || 0;
      state.answeredStudents = action.payload.answeredStudents || 0;
    },
    setPollHistory: (state, action) => {
      state.pollHistory = action.payload;
    },
    setTimeRemaining: (state, action) => {
      state.timeRemaining = action.payload;
    },
    endPoll: (state) => {
      if (state.currentPoll) {
        state.currentPoll.isActive = false;
        state.isActive = false;
        state.timeRemaining = 0;
      }
    },
    resetPoll: (state) => {
      state.currentPoll = null;
      state.results = {};
      state.totalStudents = 0;
      state.answeredStudents = 0;
      state.timeRemaining = 0;
      state.isActive = false;
      state.error = null;
    },
  },
});

export const {
  setPollLoading,
  setPollError,
  setCurrentPoll,
  updatePollResults,
  setPollHistory,
  setTimeRemaining,
  endPoll,
  resetPoll,
} = pollSlice.actions;

export default pollSlice.reducer;