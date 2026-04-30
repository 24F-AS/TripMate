const getInitials = (name = '') => {
  const parts = name.trim().split(' ').filter(Boolean);
  if (!parts.length) return 'TM';
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
};

const UserCard = ({
  user,
  trip,
  matchScore,
  canViewTrip = true,
  compact = false,
  onClick,
  action,
}) => {
  const avatar = user?.avatar || '';
  const interests = [
    ...new Set([...(user?.interests || []), ...(canViewTrip ? trip?.interests || [] : [])]),
  ].slice(0, 4);

  const cardClass = compact ? 'user-card compact-list-item' : 'user-card';

  return (
    <article className={cardClass} onClick={onClick} role="button" tabIndex={0}>
      <div className="user-card-top">
        <div className="user-card-identity">
          {avatar ? (
            <img
              src={avatar}
              alt={user?.name || 'Traveler'}
              className="avatar-circle"
            />
          ) : (
            <div className="avatar-placeholder">{getInitials(user?.name)}</div>
          )}

          <div>
            <h3>{user?.name || 'Traveler'}</h3>
            <p>
              {[user?.age ? `${user.age}` : null, user?.location].filter(Boolean).join(' • ') || 'Traveler profile'}
            </p>
          </div>
        </div>

        {typeof matchScore === 'number' ? (
          <div className="match-score-badge">{Math.round(matchScore)}% Match</div>
        ) : null}
      </div>

      {trip && canViewTrip ? (
        <div className="user-card-trip">
          <strong>
            {trip.destination?.city}, {trip.destination?.country}
          </strong>
          <span>
            {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
          </span>
        </div>
      ) : null}

      <p className="user-card-bio">{user?.bio || 'No bio added yet.'}</p>

      <div className="user-card-meta">
        <span className="pill">{user?.travelStyle || trip?.travelStyle || 'budget'}</span>
        {user?.verified ? <span className="pill verified">Verified</span> : null}
        <span className="pill">⭐ {Number(user?.rating || 0).toFixed(1)}</span>
      </div>

      {typeof matchScore === 'number' ? (
        <div className="match-bar">
          <div
            className="match-bar-fill"
            style={{
              width: `${Math.max(0, Math.min(100, matchScore))}%`,
              background:
                matchScore >= 70
                  ? 'var(--green)'
                  : matchScore >= 40
                    ? 'var(--yellow)'
                    : 'var(--red)',
            }}
          />
        </div>
      ) : null}

      {!!interests.length && (
        <div className="tag-row">
          {interests.map((interest) => (
            <span key={interest} className="tag-chip selected static">
              {interest}
            </span>
          ))}
        </div>
      )}

      {action ? <div className="user-card-action">{action}</div> : null}
    </article>
  );
};

export default UserCard;
