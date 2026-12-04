import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { getConnections } from "../state/connectionsSlice";

const Connections = () => {
  const dispatch = useDispatch();
  const connections = useSelector((store) => store.connections);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    axios
      .get(`${BASE_URL}/user/connections`, {
        withCredentials: true,
      })
      .then((response) => {
        if (active) {
          dispatch(getConnections(response.data.data));
        }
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

  if (error && connections === null) {
    return (
      <div className="alert alert-error mx-auto my-8 max-w-3xl" role="alert">
        <span>Could not load connections: {error}</span>
      </div>
    );
  }

  if (connections === null) {
    return <p className="py-12 text-center">Loading connections...</p>;
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">Your connections</h1>
      {error && (
        <div className="alert alert-warning mb-6" role="alert">
          <span>Could not refresh connections: {error}</span>
        </div>
      )}

      {connections.length === 0 ? (
        <div className="rounded-2xl bg-base-200 p-8 text-center text-base-content/70">
          You don&apos;t have any connections yet.
        </div>
      ) : (
        <ul className="space-y-4">
          {connections.map((connection, index) => {
            const name =
              [connection.firstName, connection.lastName]
                .filter(Boolean)
                .join(" ") || "DevTinder member";
            const initials = [connection.firstName, connection.lastName]
              .filter(Boolean)
              .map((part) => part[0])
              .join("")
              .toUpperCase();

            return (
              <li
                key={connection._id ?? connection.id ?? `${name}-${index}`}
                className="flex items-center gap-4 rounded-2xl bg-base-200 p-4 shadow-sm sm:p-5"
              >
                <div className="avatar shrink-0">
                  <div className="w-16 rounded-full bg-primary text-primary-content sm:w-20">
                    {connection.photoUrl ? (
                      <img src={connection.photoUrl} alt={name} />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xl font-semibold">
                        {initials || "?"}
                      </div>
                    )}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-lg font-semibold">{name}</h2>
                    <span className="badge badge-sm badge-success">
                      Connected
                    </span>
                  </div>
                  {(connection.age != null || connection.gender) && (
                    <p className="text-sm capitalize text-base-content/70">
                      {[connection.age, connection.gender]
                        .filter((value) => value != null && value !== "")
                        .join(" · ")}
                    </p>
                  )}
                  <p className="mt-1 line-clamp-2 text-sm text-base-content/80">
                    {connection.about || "No bio yet."}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
};

export default Connections;
