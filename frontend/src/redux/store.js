import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authslice";
import uiReducer from "./slices/uiSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
  },
});

export default store;
