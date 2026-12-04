import axios from "axios";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router";
import { BASE_URL } from "../utils/constants";
import { addUser } from "../state/userSlice";
import { removeFeed } from "../state/feedSlice";
import { removeConnections } from "../state/connectionsSlice";
import { removeRequests } from "../state/requestsSlice";

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    age: "",
    gender: "",
    photoUrl: "",
    about: "",
    skills: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const payload = {
      ...formData,
      age: Number(formData.age),
      skills: formData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      photoUrl: formData.photoUrl.trim() || undefined,
      about: formData.about.trim() || undefined,
    };

    try {
      const response = await axios.post(`${BASE_URL}/signup`, payload, {
        withCredentials: true,
      });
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
        className="card card-border w-full max-w-2xl bg-base-300 shadow-xl"
        onSubmit={handleSignup}
      >
        <div className="card-body">
          <h1 className="card-title text-2xl">Create your account</h1>
          <p className="text-sm text-base-content/70">
            Join Dev Tinder and meet people who share your interests.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <fieldset className="fieldset">
              <label className="label" htmlFor="signup-first-name">
                First name
              </label>
              <input
                id="signup-first-name"
                className="input w-full"
                value={formData.firstName}
                onChange={(event) =>
                  updateField("firstName", event.target.value)
                }
                autoComplete="given-name"
                required
              />
            </fieldset>

            <fieldset className="fieldset">
              <label className="label" htmlFor="signup-last-name">
                Last name
              </label>
              <input
                id="signup-last-name"
                className="input w-full"
                value={formData.lastName}
                onChange={(event) =>
                  updateField("lastName", event.target.value)
                }
                autoComplete="family-name"
                required
              />
            </fieldset>
          </div>

          <fieldset className="fieldset">
            <label className="label" htmlFor="signup-email">
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              className="input w-full"
              value={formData.email}
              onChange={(event) => updateField("email", event.target.value)}
              autoComplete="email"
              required
            />
          </fieldset>

          <fieldset className="fieldset">
            <label className="label" htmlFor="signup-password">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              className="input w-full"
              value={formData.password}
              onChange={(event) => updateField("password", event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <fieldset className="fieldset">
              <label className="label" htmlFor="signup-age">
                Age
              </label>
              <input
                id="signup-age"
                type="number"
                className="input w-full"
                value={formData.age}
                onChange={(event) => updateField("age", event.target.value)}
                required
              />
            </fieldset>

            <fieldset className="fieldset">
              <label className="label" htmlFor="signup-gender">
                Gender
              </label>
              <select
                id="signup-gender"
                className="select w-full"
                value={formData.gender}
                onChange={(event) => updateField("gender", event.target.value)}
                required
              >
                <option value="" disabled>
                  Select gender
                </option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Others">Others</option>
              </select>
            </fieldset>
          </div>

          <fieldset className="fieldset">
            <label className="label" htmlFor="signup-photo-url">
              Photo URL <span className="text-base-content/60">(optional)</span>
            </label>
            <input
              id="signup-photo-url"
              type="url"
              className="input w-full"
              value={formData.photoUrl}
              onChange={(event) => updateField("photoUrl", event.target.value)}
              placeholder="https://example.com/photo.jpg"
            />
          </fieldset>

          <fieldset className="fieldset">
            <label className="label" htmlFor="signup-about">
              About me <span className="text-base-content/60">(optional)</span>
            </label>
            <textarea
              id="signup-about"
              className="textarea min-h-24 w-full"
              value={formData.about}
              onChange={(event) => updateField("about", event.target.value)}
              placeholder="Tell people a little about yourself"
            />
          </fieldset>

          <fieldset className="fieldset">
            <label className="label" htmlFor="signup-skills">
              Skills <span className="text-base-content/60">(optional)</span>
            </label>
            <input
              id="signup-skills"
              className="input w-full"
              value={formData.skills}
              onChange={(event) => updateField("skills", event.target.value)}
              placeholder="JavaScript, React, Node.js"
            />
            <p className="text-xs text-base-content/60">
              Separate skills with commas.
            </p>
          </fieldset>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}
          <div className="card-actions justify-between pt-2">
            <p className="self-center text-sm">
              Already have an account?{" "}
              <Link className="link link-primary" to="/login">
                Log in
              </Link>
            </p>
            <button
              className="btn btn-primary"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Sign up"}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
};

export default Signup;
