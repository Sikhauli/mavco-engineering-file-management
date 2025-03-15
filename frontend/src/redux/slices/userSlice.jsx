import { createSlice } from "@reduxjs/toolkit";

const saveUserToLocalStorage = (user) => {
  localStorage.setItem("user", JSON.stringify(user));
};

const loadUserFromLocalStorage = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

const userSlice = createSlice({
  name: "user",
  initialState: {
    value: loadUserFromLocalStorage(), 
  },
  reducers: {
    setUser: (state, { payload }) => {
      state.value = payload;
      saveUserToLocalStorage(payload); 
    },
  },
});

export const { setUser } = userSlice.actions;
export default userSlice.reducer;
