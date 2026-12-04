import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BASE_URL } from "../utils/constants";
import { addUser } from "../state/userSlice";
import UserCard from "./UserCard";

const EditProfile = () => {
  const user = useSelector((store) => store.user);

  if (!user) {
    return <p className="p-8 text-center">Loading your profile...</p>;
  }

  return <ProfileEditor user={user} />;
};

const ProfileEditor = ({ user }) => {
  const dispatch = useDispatch();
  const [profileData, setProfileData] = useState(() => ({
    firstName: user.firstName ?? "",
    lastName: user.lastName ?? "",
    age: user.age ?? "",
    gender: user.gender ?? "",
    photoUrl: user.photoUrl ?? "",
    about: user.about ?? "",
  }));
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!success) return;

    const timeoutId = setTimeout(() => setSuccess(false), 3000);
    return () => clearTimeout(timeoutId);
  }, [success]);

  const updateProfileField = (field, value) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccess(false);
    setSaving(true);

    try {
      const response = await axios.patch(
        `${BASE_URL}/profile/edit`,
        profileData,
        { withCredentials: true },
      );
      dispatch(addUser(response.data.data));
      setSuccess(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-row items-start gap-8 p-4">
      {success && (
        <div className="toast toast-top toast-end z-50">
          <div className="alert alert-success shadow-lg" role="status">
            <span>Profile saved successfully.</span>
          </div>
        </div>
      )}
      <form
        className="card card-border mx-auto w-full min-w-0 flex-1 bg-base-300 shadow-xl"
        onSubmit={handleSave}
      >
        <div className="card-body">
          <h1 className="card-title text-2xl">Edit your profile</h1>
          <p className="text-sm text-base-content/70">
            Update your details and preview your profile as you go.
          </p>

          <fieldset className="fieldset">
            <label className="label" htmlFor="profile-first-name">
              First name
            </label>
            <input
              id="profile-first-name"
              type="text"
              className="input w-full"
              value={profileData.firstName}
              onChange={(event) =>
                updateProfileField("firstName", event.target.value)
              }
              placeholder="First name"
            />
          </fieldset>

          <fieldset className="fieldset">
            <label className="label" htmlFor="profile-last-name">
              Last name
            </label>
            <input
              id="profile-last-name"
              type="text"
              className="input w-full"
              value={profileData.lastName}
              onChange={(event) =>
                updateProfileField("lastName", event.target.value)
              }
              placeholder="Last name"
            />
          </fieldset>

          <fieldset className="fieldset">
            <label className="label" htmlFor="profile-age">
              Age
            </label>
            <input
              id="profile-age"
              type="number"
              className="input w-full"
              value={profileData.age}
              onChange={(event) =>
                updateProfileField("age", event.target.value)
              }
              placeholder="Age"
            />
          </fieldset>

          <fieldset className="fieldset">
            <label className="label" htmlFor="profile-gender">
              Gender
            </label>
            <select
              id="profile-gender"
              className="select w-full"
              value={profileData.gender}
              onChange={(event) =>
                updateProfileField("gender", event.target.value)
              }
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Others">Others</option>
            </select>
          </fieldset>

          <fieldset className="fieldset">
            <label className="label" htmlFor="profile-photo-url">
              Photo URL
            </label>
            <input
              id="profile-photo-url"
              type="url"
              className="input w-full"
              value={profileData.photoUrl}
              onChange={(event) =>
                updateProfileField("photoUrl", event.target.value)
              }
              placeholder="https://example.com/photo.jpg"
            />
          </fieldset>

          <fieldset className="fieldset">
            <label className="label" htmlFor="profile-about">
              About me
            </label>
            <textarea
              id="profile-about"
              className="textarea min-h-28 w-full"
              value={profileData.about}
              onChange={(event) =>
                updateProfileField("about", event.target.value)
              }
              placeholder="A little about you..."
            />
          </fieldset>

          {error && (
            <p className="text-sm text-error" role="alert">
              Could not save your profile: {error}
            </p>
          )}

          <div className="card-actions justify-end pt-2">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </form>

      <div className="min-w-0 flex-1">
        <UserCard user={profileData} showActions={false} />
      </div>
    </section>
  );
};

export default EditProfile;
