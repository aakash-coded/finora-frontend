import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  savingsGoals: [],
  loading: false,
  error: null,
};

const savingsSlice = createSlice({
  name: 'savings',
  initialState,
  reducers: {
    fetchSavingsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchSavingsSuccess: (state, action) => {
      state.loading = false;
      state.savingsGoals = action.payload;
    },
    fetchSavingsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addSavingsGoal: (state, action) => {
      state.savingsGoals.push(action.payload);
    },
    updateSavingsGoal: (state, action) => {
      const index = state.savingsGoals.findIndex(g => g.id === action.payload.id);
      if (index !== -1) {
        state.savingsGoals[index] = action.payload;
      }
    },
    deleteSavingsGoal: (state, action) => {
      state.savingsGoals = state.savingsGoals.filter(g => g.id !== action.payload);
    }
  }
});

export const { 
  fetchSavingsStart, 
  fetchSavingsSuccess, 
  fetchSavingsFailure, 
  addSavingsGoal, 
  updateSavingsGoal, 
  deleteSavingsGoal 
} = savingsSlice.actions;

export default savingsSlice.reducer;
