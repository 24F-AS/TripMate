import { useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useApp } from '../context/AppContext';

const socket = io('http://localhost:5000', {
  autoConnect: true,
});

const getInitials = (name = '') => {
  const parts = String(name).trim().split(' ').filter(Boolean);
  if (!parts.length) return 'TM';
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('');
};

const createMarkerIcon = (name, avatar) => {
  const label = getInitials(name);
  const image = avatar
    ? `<image href="${avatar}" x="6" y="6" height="48" width="48" clip-path="circle(24px at 24px 24px)" />`
    : `<text x="30" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="white">${label}</text>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
    <svg width="60" height="72" viewBox="0 0 60 72" xmlns="http://www.w3.org/2000/svg">
      <path d="M30 70s24-22 24-40C54 16.7 43.3 6 30 6S6 16.7 6 30c0 18 24 40 24 40Z" fill="#00d4ff"/>
      <circle cx="30" cy="30" r="24" fill="#111827"/>
      ${image}
    </svg>
  `)}`;
};

const MapScreen = ({ match }) => {
  const { user, showToast, nav } = useApp();
  const [permissionState, setPermissionState] = useState('idle');
  const [myLocation, setMyLocation] = useState(null);
  const [friendLocation, setFriendLocation] = useState(null);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});

  const friend = match?.user;
  const room = useMemo(() => {
    if (!user?._id || !friend?._id) return '';
    return [String(user._id), String(friend._id)].sort().join('_');
  }, [friend?._id, user?._id]);

  useEffect(() => {
    if (!room) return;

    socket.emit('join_room', { room });

    const handleLocationUpdate = (payload) => {
      if (String(payload.userId) !== String(user?._id)) {
        setFriendLocation(payload.location);
      }
    };

    socket.on('location_update', handleLocationUpdate);

    return () => {
      socket.off('location_update', handleLocationUpdate);
    };
  }, [room, user?._id]);

  useEffect(() => {
    if (!room || !navigator.geolocation) return;

    setPermissionState('requesting');
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          updatedAt: new Date().toISOString(),
        };

        setPermissionState('granted');
        setMyLocation(location);
        socket.emit('location_update', {
          room,
          userId: user._id,
          user: {
            _id: user._id,
            name: user.name,
            avatar: user.avatar,
          },
          location,
        });
      },
      () => {
        setPermissionState('denied');
        showToast('Location permission is needed to share your live map');
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [room, showToast, user]);

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey || !mapRef.current || !myLocation || mapInstanceRef.current) return;

    const initMap = () => {
      mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
        center: myLocation,
        zoom: 14,
        disableDefaultUI: true,
        zoomControl: true,
      });
    };

    if (window.google?.maps) {
      initMap();
      return;
    }

    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      existingScript.addEventListener('load', initMap, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    script.async = true;
    script.onload = initMap;
    document.head.appendChild(script);
  }, [myLocation]);

  useEffect(() => {
    if (!window.google?.maps || !mapInstanceRef.current) return;

    const locations = [
      { key: 'me', label: user?.name || 'You', avatar: user?.avatar, location: myLocation },
      { key: 'friend', label: friend?.name || 'Match', avatar: friend?.avatar, location: friendLocation },
    ].filter((item) => item.location);

    locations.forEach((item) => {
      if (!markersRef.current[item.key]) {
        markersRef.current[item.key] = new window.google.maps.Marker({
          map: mapInstanceRef.current,
          icon: {
            url: createMarkerIcon(item.label, item.avatar),
            scaledSize: new window.google.maps.Size(42, 50),
          },
        });
      }

      markersRef.current[item.key].setPosition(item.location);
    });

    if (locations.length === 2) {
      const bounds = new window.google.maps.LatLngBounds();
      locations.forEach((item) => bounds.extend(item.location));
      mapInstanceRef.current.fitBounds(bounds, 80);
    } else if (myLocation) {
      mapInstanceRef.current.setCenter(myLocation);
    }
  }, [friend, friendLocation, myLocation, user]);

  const fallbackMapUrl = myLocation
    ? `https://www.google.com/maps?q=${myLocation.lat},${myLocation.lng}&z=14&output=embed`
    : '';

  return (
    <section className="map-screen">
      <div className="page-head">
        <div>
          <p className="eyebrow">Live Map</p>
          <h1>{friend?.name ? `You and ${friend.name}` : 'Matched traveler map'}</h1>
        </div>
        <button type="button" className="secondary-btn" onClick={() => nav('matches')}>
          Back to Matches
        </button>
      </div>

      <div className="map-panel">
        <div className="map-canvas" ref={mapRef}>
          {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY && fallbackMapUrl ? (
            <iframe title="TripMate live location map" src={fallbackMapUrl} loading="lazy" />
          ) : null}
          {!myLocation ? (
            <div className="map-placeholder">
              <p>
                {permissionState === 'denied'
                  ? 'Location permission was not granted.'
                  : 'Waiting for your live location...'}
              </p>
            </div>
          ) : null}
        </div>

        <div className="map-status-grid">
          <div>
            <span className="map-dot me" />
            <strong>{user?.name || 'You'}</strong>
            <p>{myLocation ? 'Live location sharing' : 'Location pending'}</p>
          </div>
          <div>
            <span className="map-dot friend" />
            <strong>{friend?.name || 'Matched friend'}</strong>
            <p>{friendLocation ? 'Live location received' : 'Waiting for update'}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MapScreen;
