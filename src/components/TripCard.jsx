const formatDate = (date) => new Date(date).toLocaleDateString();

const TripCard = ({
  trip,
  onEdit,
  onDelete,
  showActions = false,
  children,
}) => {
  if (!trip) return null;

  return (
    <article className="trip-card">
      <div className="trip-card-header">
        <div className="trip-card-title-group">
          <h3>
            {trip.destination?.city}, {trip.destination?.country}
          </h3>
          <span className="trip-style-badge">{trip.travelStyle}</span>
        </div>
      </div>

      <div className="trip-card-details">
        <p>
          <strong>Dates:</strong> {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
        </p>
        <p>
          <strong>Budget:</strong> ₹{Number(trip.budget || 0).toLocaleString()}
        </p>
      </div>

      {!!trip.interests?.length && (
        <div className="tag-row">
          {trip.interests.map((interest) => (
            <span key={interest} className="tag-chip selected static">
              {interest}
            </span>
          ))}
        </div>
      )}

      {showActions ? (
        <div className="trip-card-actions">
          <button type="button" className="trip-action-btn edit" onClick={() => onEdit?.(trip)}>
            Edit
          </button>
          <button type="button" className="trip-action-btn delete" onClick={() => onDelete?.(trip)}>
            Delete
          </button>
        </div>
      ) : null}

      {children}
    </article>
  );
};

export default TripCard;
