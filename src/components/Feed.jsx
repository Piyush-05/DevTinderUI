import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BASE_URL } from "../utils/constants";
import { addFeed } from "../state/feedSlice";
import { removeConnections } from "../state/connectionsSlice";
import UserCard from "./UserCard";

const Feed = () => {
  const dispatch = useDispatch();
  const feed = useSelector((store) => store.feed);
  const [fetchError, setFetchError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [actionStatus, setActionStatus] = useState(null);

  useEffect(() => {
    if (feed !== null) return;

    let active = true;
    axios
      .get(`${BASE_URL}/feed`, {
        withCredentials: true,
      })
      .then((response) => {
        if (active) {
          dispatch(addFeed(response.data));
        }
      })
      .catch((error) => {
        if (active) {
          setFetchError(error.message);
        }
      });

    return () => {
      active = false;
    };
  }, [dispatch, feed]);

  const handleAction = async (user, status) => {
    if (!user?._id) {
      setActionError("This profile is missing its ID and cannot be reviewed.");
      return;
    }

    setActionError(null);
    setActionStatus(status);
    try {
      await axios.post(
        `${BASE_URL}/request/send/${status}/${user._id}`,
        {},
        { withCredentials: true },
      );
      dispatch(addFeed(feed.filter((profile) => profile._id !== user._id)));
      if (status === "interested") {
        dispatch(removeConnections());
      }
    } catch (error) {
      const responseMessage =
        error.response?.data?.message ?? error.response?.data;
      setActionError(
        typeof responseMessage === "string"
          ? responseMessage
          : error.message,
      );
    } finally {
      setActionStatus(null);
    }
  };

  if (fetchError) {
    return (
      <div className="alert alert-error mx-auto my-8 max-w-3xl" role="alert">
        <span>Could not load profiles: {fetchError}</span>
      </div>
    );
  }

  if (feed === null) {
    return <p className="py-12 text-center">Loading profiles...</p>;
  }

  if (feed.length === 0) {
    return (
      <div className="mx-auto my-12 max-w-lg rounded-2xl bg-base-200 p-8 text-center">
        <h1 className="text-xl font-semibold">You&apos;re all caught up</h1>
        <p className="mt-2 text-base-content/70">
          Check back later for more people to discover.
        </p>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      <h1 className="mb-2 text-3xl font-bold">Discover people</h1>
      <p className="mb-4 text-base-content/70">
        Find someone you&apos;d like to connect with.
      </p>
      {actionError && (
        <div className="alert alert-error mx-auto mt-6 max-w-sm" role="alert">
          <span>{actionError}</span>
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {feed.map((user) => (
          <UserCard
            key={user._id}
            user={user}
            onAction={(status) => handleAction(user, status)}
            actionsDisabled={actionStatus !== null}
          />
        ))}
      </div>
    </main>
  );
};

export default Feed;
