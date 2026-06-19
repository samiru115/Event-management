import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, Clock } from 'lucide-react';

const EventCard = ({ event }) => {
  const {
    id,
    title,
    description,
    date,
    time,
    location,
    capacity,
    registered_count,
    banner_url,
    category,
    organizer_name
  } = event;

  const spotsLeft = Math.max(0, capacity - registered_count);
  const isSoldOut = spotsLeft === 0;

  // Formatting date nicely
  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // Shortening time format (remove seconds if present)
  const formattedTime = time.substring(0, 5);

  const defaultBanner = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=600&q=80';

  return (
    <div className="card event-card">
      <div className="event-banner-wrapper">
        <img 
          src={banner_url || defaultBanner} 
          alt={title} 
          className="event-banner"
          onError={(e) => {
            e.target.src = defaultBanner;
          }}
        />
        <div className="event-category-tag">
          {category}
        </div>
      </div>
      
      <div className="event-card-content">
        <h3 className="event-card-title">{title}</h3>
        <p className="text-muted-color" style={{ fontSize: '13px', marginBottom: '16px' }}>
          by {organizer_name}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
          <div className="event-meta">
            <Calendar size={15} />
            <span>{formattedDate}</span>
          </div>
          <div className="event-meta">
            <Clock size={15} />
            <span>{formattedTime}</span>
          </div>
          <div className="event-meta">
            <MapPin size={15} />
            <span style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '220px'
            }}>{location}</span>
          </div>
        </div>

        <div className="event-footer">
          <div className="event-meta" style={{ margin: 0 }}>
            <Users size={15} />
            {isSoldOut ? (
              <span className="text-danger-color" style={{ fontWeight: '700' }}>SOLD OUT</span>
            ) : (
              <span>{spotsLeft} spots left</span>
            )}
          </div>
          <Link to={`/events/${id}`} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '13px' }}>
            Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
