import { configureStore } from "@reduxjs/toolkit";
import loadingReducer from "./slices/loadingSlice";
import userReducer from "./slices/userSlice";
import currentPageReducer from "./slices/currentPageSlice"

const store = configureStore({
  reducer: {
    loading: loadingReducer,
    user: userReducer,
    currentPage: currentPageReducer,
  },
});

export default store;
