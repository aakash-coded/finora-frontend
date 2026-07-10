import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  accounts: [],
  loading: false,
  error: null,
};

const accountsSlice = createSlice({
  name: 'accounts',
  initialState,
  reducers: {
    fetchAccountsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchAccountsSuccess: (state, action) => {
      state.loading = false;
      state.accounts = action.payload;
    },
    fetchAccountsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addAccount: (state, action) => {
      state.accounts.push(action.payload);
    },
    updateAccount: (state, action) => {
      const index = state.accounts.findIndex(acc => acc.id === action.payload.id);
      if (index !== -1) {
        state.accounts[index] = action.payload;
      }
    },
    deleteAccount: (state, action) => {
      state.accounts = state.accounts.filter(acc => acc.id !== action.payload);
    }
  }
});

export const { 
  fetchAccountsStart, 
  fetchAccountsSuccess, 
  fetchAccountsFailure, 
  addAccount, 
  updateAccount, 
  deleteAccount 
} = accountsSlice.actions;

export default accountsSlice.reducer;
