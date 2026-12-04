import axios from "axios";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { addUser } from "../state/userSlice";
import { removeFeed } from "../state/feedSlice";
import { removeConnections } from "../state/connectionsSlice";
import { removeRequests } from "../state/requestsSlice";
import { Link, useNavigate } from "react-router";
import { BASE_URL } from "../utils/constants";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await axios.post(
        `${BASE_URL}/login`,
        {
          email,
          password,
        },
        { withCredentials: true },
      );
      dispatch(addUser(response.data));
      dispatch(removeFeed());
      dispatch(removeConnections());
      dispatch(removeRequests());
      navigate("/");
    } catch (error) {
      const responseMessage = error.response?.data?.message ?? error.response?.data;
      setError(
        typeof responseMessage === "string"
          ? responseMessage
          : error.message,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex justify-center px-4 py-10">
      <form
        className="card card-border w-full max-w-md bg-base-300 shadow-xl"
        onSubmit={handleLogin}
      >
        <div className="card-body">
          <h1 className="card-title text-2xl">Log in</h1>
          <fieldset className="fieldset">
            <label className="label" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input w-full"
              placeholder="you@example.com"
            />
          </fieldset>
          <fieldset className="fieldset">
            <label className="label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input w-full"
              placeholder="Password"
            />
          </fieldset>
          {error && (
            <p className="text-sm text-error" role="alert">
              {error}
            </p>
          )}
          <div className="card-actions justify-end">
            <button
              className="btn btn-primary"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </div>
          <p className="text-sm">
            Don&apos;t have an account?{" "}
            <Link className="link link-primary" to="/signup">
              Sign up
            </Link>
          </p>
        </div>
      </form>
    </main>
  );
};

export default Login;
