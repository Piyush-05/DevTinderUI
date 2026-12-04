import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router";
import { BASE_URL } from "../utils/constants";
import { addUser } from "../state/userSlice";

const ProtectedRoute = () => {
  const dispatch = useDispatch();
  const user = useSelector((store) => store.user);
  const location = useLocation();
  const [authStatus, setAuthStatus] = useState("checking");

  useEffect(() => {
    if (user) return;

    let active = true;
    axios
      .get(`${BASE_URL}/profile/view`, { withCredentials: true })
      .then((response) => {
        if (active) {
          dispatch(addUser(response.data));
        }
      })
      .catch((error) => {
        if (!active) return;
        const status = error.response?.status;
        setAuthStatus(status === 400 || status === 401 ? "unauthorized" : "error");
      });

    return () => {
      active = false;
    };
  }, [dispatch, user]);

  if (user) return <Outlet />;
  if (authStatus === "unauthorized") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (authStatus === "error") {
    return (
      <div className="alert alert-error mx-auto my-8 max-w-xl" role="alert">
        <span>Could not verify your session. Please try again later.</span>
      </div>
    );
  }

  return <p className="py-12 text-center">Checking your session...</p>;
};

export default ProtectedRoute;
