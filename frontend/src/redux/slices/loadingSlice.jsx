import { createSlice } from "@reduxjs/toolkit";

const loadingSlice = createSlice({
  name: "loading",
  initialState: {
    value: false,
    message: null,
  },
  reducers: {
    showLoading: (state) => {
      state.value = true;
    },
    hideLoading: (state) => {
      state.value = false;
    },
    updateLoadingMessage: (state, action) => {
      state.message = action.payload;
    },
  },
});

export const { showLoading, hideLoading, updateLoadingMessage } = loadingSlice.actions;
export default loadingSlice.reducer;
