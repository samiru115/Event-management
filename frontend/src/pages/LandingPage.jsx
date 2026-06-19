import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import EventCard from '../components/EventCard';
import { Search, SlidersHorizontal, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

const LandingPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTime, setSelectedTime] = useState('upcoming'); // Default to upcoming events
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Debouncing search query to avoid spamming the server
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset page on new search
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedTime]);

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const params = {
          page: currentPage,
          search: debouncedSearch,
          category: selectedCategory,
          time: selectedTime
        };
        
        // Remove empty values from params
        Object.keys(params).forEach(key => {
          if (!params[key]) delete params[key];
        });

        const res = await api.get('/events/', { params });
        
        // Django standard PageNumberPagination response structure:
        // { count: 12, next: "...", previous: "...", results: [...] }
        setEvents(res.data.results);
        setTotalCount(res.data.count);
        // Page size in settings is 6
        setTotalPages(Math.ceil(res.data.count / 6));
      } catch (err) {
        console.error("Failed to load events", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [currentPage, debouncedSearch, selectedCategory, selectedTime]);

  return (
    <div className="main-content">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1 className="hero-title">Connecting People Through Awesome Events</h1>
          <p className="hero-subtitle">
            Discover conferences, hands-on workshops, music festivals, and local meetups. Elevate your portfolio by hosting or attending top-tier events.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <a href="#discover" className="btn btn-primary">
              <CalendarDays size={18} />
              <span>Explore Events</span>
            </a>
            <a href="#about" className="btn btn-secondary">Learn More</a>
          </div>
        </div>
      </section>

      {/* Discovery Section */}
      <section id="discover" style={{ padding: '60px 0' }}>
        <div className="container">
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '32px', marginBottom: '8px' }}>Find Your Next Experience</h2>
            <p className="text-muted-color">Use filters and keyword searches to discover specific events.</p>
          </div>

          {/* Filters Bar */}
          <div className="filter-section">
            <div className="search-input-wrapper">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search by title, description or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="CONFERENCE">Conference</option>
              <option value="WORKSHOP">Workshop</option>
              <option value="CONCERT">Concert</option>
              <option value="MEETUP">Meetup</option>
              <option value="SPORTS">Sports</option>
              <option value="OTHER">Other</option>
            </select>

            <select
              className="filter-select"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
            >
              <option value="upcoming">Upcoming Events</option>
              <option value="past">Past Events</option>
              <option value="">All Events</option>
            </select>
          </div>

          {/* Events Grid */}
          {loading ? (
            <div className="flex-center" style={{ minHeight: '30vh' }}>
              <div style={{
                width: '40px',
                height: '40px',
                border: '4px solid rgba(99, 102, 241, 0.1)',
                borderTopColor: 'var(--primary)',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}></div>
              <style dangerouslySetInnerHTML={{__html: `
                @keyframes spin {
                  to { transform: rotate(360deg); }
                }
              `}} />
            </div>
          ) : events.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              background: 'var(--bg-secondary)',
              border: '1px dashed var(--border-glass)',
              borderRadius: '12px'
            }}>
              <SlidersHorizontal size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
              <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>No events found</h3>
              <p className="text-muted-color">Try resetting your search query or choosing another category.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3">
                {events.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex-center mt-32 gap-16">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    style={{ opacity: currentPage === 1 ? 0.5 : 1, padding: '8px 12px' }}
                  >
                    <ChevronLeft size={18} />
                    <span>Previous</span>
                  </button>
                  <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
                    Page {currentPage} of {totalPages} ({totalCount} total)
                  </span>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    style={{ opacity: currentPage === totalPages ? 0.5 : 1, padding: '8px 12px' }}
                  >
                    <span>Next</span>
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Info Section */}
      <section id="about" style={{ padding: '60px 0', borderTop: '1px solid var(--border-glass)', backgroundColor: 'rgba(255, 255, 255, 0.01)' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '32px', marginBottom: '16px' }}>For Organizers and Attendees Alike</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '16px' }}>
              Whether you are looking to showcase your next software workshop, organize a concert, or attend developer panels, Eventify provides you with the modern tools to handle registration, ticketing, and check-ins smoothly.
            </p>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7' }}>
              Our platform features automatic QR code ticket generation, live verification scanners for organizer gates, and interactive stats charts showing ticket sales performance and attendee turnouts.
            </p>
          </div>
          <div className="grid grid-cols-2" style={{ gap: '16px' }}>
            <div className="card" style={{ padding: '20px' }}>
              <h4 style={{ color: 'var(--primary)', marginBottom: '8px' }}>Security</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Secure JWT credentials and private dashboards prevent fake ticket entries.</p>
            </div>
            <div className="card" style={{ padding: '20px' }}>
              <h4 style={{ color: 'var(--accent)', marginBottom: '8px' }}>QR System</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Real-time ticket scanning via phone cameras or token-verification checkers.</p>
            </div>
            <div className="card" style={{ padding: '20px' }}>
              <h4 style={{ color: 'var(--secondary)', marginBottom: '8px' }}>Real-time Stats</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Analyze register velocity, attendance percentages, and occupancy capacity.</p>
            </div>
            <div className="card" style={{ padding: '20px' }}>
              <h4 style={{ color: 'var(--success)', marginBottom: '8px' }}>Portfolio Ready</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>A clean showcase of Django REST API architectures and modern React components.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
