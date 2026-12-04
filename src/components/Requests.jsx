import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BASE_URL } from "../utils/constants";
import { addRequests } from "../state/requestsSlice";
import { removeConnections } from "../state/connectionsSlice";

const Requests = () => {
  const dispatch = useDispatch();
  const requests = useSelector((store) => store.requests);
  const [error, setError] = useState(null);
  const [reviewError, setReviewError] = useState(null);
  const [reviewingRequestId, setReviewingRequestId] = useState(null);

  const handleReview = async (request, status) => {
    if (!request._id || request.requestDirection !== "received") {
      setReviewError("This request cannot be reviewed.");
      return;
    }

    setReviewError(null);
    setReviewingRequestId(request._id);

    try {
      await axios.post(
        `${BASE_URL}/request/review/${status}/${request._id}`,
        {},
        { withCredentials: true },
      );
      dispatch(
        addRequests(requests.filter((item) => item._id !== request._id)),
      );
      if (status === "accepted") {
        dispatch(removeConnections());
      }
    } catch (error) {
      setReviewError(error.message);
    } finally {
      setReviewingRequestId(null);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      axios.get(`${BASE_URL}/user/requests/received`, {
        withCredentials: true,
      }),
      axios.get(`${BASE_URL}/user/requests/sent`, {
        withCredentials: true,
      }),
    ])
      .then(([receivedResponse, sentResponse]) => {
        if (!active) return;

        const receivedRequests = receivedResponse.data.data ?? [];
        const sentRequests = sentResponse.data.data ?? [];
        dispatch(
          addRequests([
            ...receivedRequests.map((request) => ({
              ...request,
              requestDirection: "received",
            })),
            ...sentRequests.map((request) => ({
              ...request,
              requestDirection: "sent",
            })),
          ]),
        );
      })
      .catch((error) => {
        if (active) {
          setError(error.message);
        }
      });

    return () => {
      active = false;
    };
  }, [dispatch]);

  if (error && requests === null) {
    return (
      <div className="alert alert-error mx-auto my-8 max-w-3xl" role="alert">
        <span>Could not load connection requests: {error}</span>
      </div>
    );
  }

  if (requests === null) {
    return <p className="py-12 text-center">Loading connection requests...</p>;
  }

  const receivedRequests = requests.filter(
    (request) => request.requestDirection === "received",
  );
  const sentRequests = requests.filter(
    (request) => request.requestDirection === "sent",
  );

  const renderRequest = (request, index, direction) => {
    const person =
      (direction === "sent" ? request.toUserId : request.fromUserId) ?? request;
    const name =
      [person.firstName, person.lastName].filter(Boolean).join(" ") ||
      "DevTinder member";
    const initials = [person.firstName, person.lastName]
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

    return (
      <li
        key={request._id ?? person._id ?? `${name}-${direction}-${index}`}
        className="flex flex-col gap-4 rounded-2xl bg-base-200 p-4 shadow-sm sm:flex-row sm:items-center sm:p-5"
      >
        <div className="avatar shrink-0">
          <div className="w-16 rounded-full bg-primary text-primary-content sm:w-20">
            {person.photoUrl ? (
              <img src={person.photoUrl} alt={name} />
            ) : (
              <div className="flex h-full items-center justify-center text-xl font-semibold">
                {initials || "?"}
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-lg font-semibold">{name}</h3>
            <span
              className={`badge badge-sm ${
                direction === "sent" ? "badge-primary" : "badge-secondary"
              }`}
            >
              {direction === "sent" ? "Request sent" : "Wants to connect"}
            </span>
          </div>
          {(person.age != null || person.gender) && (
            <p className="text-sm capitalize text-base-content/70">
              {[person.age, person.gender]
                .filter((value) => value != null && value !== "")
                .join(" · ")}
            </p>
          )}
          <p className="mt-1 line-clamp-2 text-sm text-base-content/80">
            {person.about || "No bio yet."}
          </p>
        </div>

        {direction === "received" && (
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              className="btn btn-sm border-2 border-pink-500 bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md shadow-pink-500/30 hover:from-rose-600 hover:to-pink-700"
              onClick={() => handleReview(request, "accepted")}
              disabled={reviewingRequestId !== null}
            >
              {reviewingRequestId === request._id ? "Accepting..." : "Accept"}
            </button>
            <button
              type="button"
              className="btn btn-sm border-2 border-rose-100 bg-white text-rose-500 shadow-md hover:border-rose-200 hover:bg-rose-50"
              onClick={() => handleReview(request, "rejected")}
              disabled={reviewingRequestId !== null}
            >
              {reviewingRequestId === request._id ? "Rejecting..." : "Reject"}
            </button>
          </div>
        )}
      </li>
    );
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold">Connection requests</h1>
      <p className="mb-6 text-base-content/70">
        Review requests you&apos;ve received and track those you&apos;ve sent.
      </p>
      {error && (
        <div className="alert alert-warning mb-6" role="alert">
          <span>Could not refresh connection requests: {error}</span>
        </div>
      )}
      {reviewError && (
        <div className="alert alert-error mb-6" role="alert">
          <span>Could not review request: {reviewError}</span>
        </div>
      )}

      {requests.length === 0 ? (
        <div className="rounded-2xl bg-base-200 p-8 text-center text-base-content/70">
          You don&apos;t have any connection requests yet.
        </div>
      ) : (
        <div className="space-y-8">
          {receivedRequests.length > 0 && (
            <section aria-labelledby="received-requests-heading">
              <h2
                id="received-requests-heading"
                className="mb-3 text-xl font-semibold"
              >
                Received
              </h2>
              <ul className="space-y-4">
                {receivedRequests.map((request, index) =>
                  renderRequest(request, index, "received"),
                )}
              </ul>
            </section>
          )}

          {sentRequests.length > 0 && (
            <section aria-labelledby="sent-requests-heading">
              <h2
                id="sent-requests-heading"
                className="mb-3 text-xl font-semibold"
              >
                Sent
              </h2>
              <ul className="space-y-4">
                {sentRequests.map((request, index) =>
                  renderRequest(request, index, "sent"),
                )}
              </ul>
            </section>
          )}
        </div>
      )}
    </main>
  );
};

export default Requests;
