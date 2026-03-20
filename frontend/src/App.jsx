import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Homepage from "./pages/Homepage";
import "./App.css";
import Signup from "./components/auth/Signup";
import {
  clearError,
  logout,
  setError,
  setLoading,
  setUser,
} from "./redux/slices/authslice";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import ResetPassword from "./components/auth/ResetPassword";

function App() {
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);

  useEffect(() => {
    const storedToken = token || localStorage.getItem("token");
    if (!storedToken || user) return;

    const fetchUser = async () => {
      try {
        dispatch(setLoading(true));
        dispatch(clearError());

        const res = await axios.get(
          `${import.meta.env.VITE_BASE_URL}api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${storedToken}`,
            },
          },
        );
        dispatch(setUser({ user: res.data, token: storedToken }));
      } catch (error) {
        console.error("getMe Failed", error);
        dispatch(logout());
        dispatch(
          setError(
            error?.response?.data?.message ||
              "Session Expired,Please Login Again",
          ),
        );
      } finally {
        dispatch(setLoading(false));
      }
    };
    fetchUser();
  }, [dispatch, token, user]);
  return (
    <BrowserRouter>
      <Routes>
        {/* Home */}
        <Route path="/" element={<Homepage />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
