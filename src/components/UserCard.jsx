const UserCard = ({
  user,
  showActions = true,
  onAction,
  actionsDisabled = false,
}) => {
  const { firstName, lastName, age, gender, photoUrl, about } = user ?? {};

  return (
    <article className="card mx-auto my-8 w-full max-w-sm overflow-hidden rounded-3xl bg-base-100 shadow-2xl">
      <figure className="relative aspect-[4/5] bg-base-300">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={`${firstName || "Member"}${lastName ? ` ${lastName}` : ""}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rose-200 via-fuchsia-200 to-indigo-300 text-6xl font-semibold text-white">
            {firstName?.[0]?.toUpperCase() ?? "?"}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {age != null && age !== "" && (
              <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-medium backdrop-blur-sm">
                {age}
              </span>
            )}
            {gender && (
              <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-medium capitalize backdrop-blur-sm">
                {gender}
              </span>
            )}
          </div>
          <h2 className="text-3xl font-bold tracking-tight">
            {[firstName, lastName].filter(Boolean).join(" ") || "New member"}
          </h2>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/90">
            {about || "No bio yet. Say hello and get to know them!"}
          </p>
        </div>
      </figure>

      {showActions && (
        <div className="flex items-center justify-center gap-6 px-6 py-5">
          <button
            type="button"
            aria-label="Ignore profile"
            className="btn btn-circle btn-lg border-2 border-rose-100 bg-white text-2xl text-rose-500 shadow-md hover:border-rose-200 hover:bg-rose-50"
            onClick={() => onAction?.("ignored")}
            disabled={actionsDisabled}
          >
            <span aria-hidden="true">×</span>
          </button>
          <button
            type="button"
            aria-label="Show interest in profile"
            className="btn btn-circle btn-lg border-2 border-pink-500 bg-gradient-to-br from-rose-500 to-pink-600 text-2xl text-white shadow-lg shadow-pink-500/30 hover:from-rose-600 hover:to-pink-700"
            onClick={() => onAction?.("interested")}
            disabled={actionsDisabled}
          >
            <span aria-hidden="true">♥</span>
          </button>
        </div>
      )}
    </article>
  );
};

export default UserCard;
