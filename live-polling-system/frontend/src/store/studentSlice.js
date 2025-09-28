import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  studentId: null,
  name: '',
  isJoined: false,
  hasAnswered: false,
  selectedOption: null,
  students: [],
  error: null,
  isLoading: false,
};

const studentSlice = createSlice({
  name: 'student',
  initialState,
  reducers: {
    setStudentLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setStudentError: (state, action) => {
      state.error = action.payload;
    },
    setStudentJoined: (state, action) => {
      state.studentId = action.payload.studentId;
      state.name = action.payload.name;
      state.isJoined = true;
      state.hasAnswered = false;
      state.selectedOption = null;
      state.error = null;
    },
    setAnswerSubmitted: (state, action) => {
      state.hasAnswered = true;
      state.selectedOption = action.payload.optionId;
    },
    updateStudentsList: (state, action) => {
      state.students = action.payload;
    },
    resetStudentState: (state) => {
      state.hasAnswered = false;
      state.selectedOption = null;
      state.error = null;
    },
    clearStudent: (state) => {
      return initialState;
    },
  },
});

export const {
  setStudentLoading,
  setStudentError,
  setStudentJoined,
  setAnswerSubmitted,
  updateStudentsList,
  resetStudentState,
  clearStudent,
} = studentSlice.actions;

export default studentSlice.reducer;