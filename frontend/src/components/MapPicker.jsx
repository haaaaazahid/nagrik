import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Search, Navigation, Layers, Maximize } from 'lucide-react';

// Fix for default Leaflet markers missing in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle click events on the map
function LocationMarker({ position, setPosition, readOnly }) {
  const markerRef = useRef(null);
  
  useMapEvents({
    click(e) {
      if (!readOnly) {
        setPosition([e.latlng.lat, e.latlng.lng]);
      }
    },
  });

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          const latLng = marker.getLatLng();
          setPosition([latLng.lat, latLng.lng]);
        }
      },
    }),
    [setPosition]
  );

  return position === null ? null : (
    <Marker 
      draggable={!readOnly}
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}
    />
  );
}

// Component to recenter map
function MapController({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

const MapPicker = ({ onLocationSelect, initialLocation = null, readOnly = false }) => {
  const defaultCenter = [19.0760, 72.8777]; // Mumbai
  const [position, setPosition] = useState(initialLocation);
  const [isSatellite, setIsSatellite] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const mapContainerRef = useRef(null);

  // When position changes internally, notify parent
  useEffect(() => {
    if (position && onLocationSelect) {
      onLocationSelect(position);
    }
  }, [position, onLocationSelect]);

  const handleGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPosition([pos.coords.latitude, pos.coords.longitude]);
        },
        (err) => {
          console.error(err);
          alert('Failed to fetch GPS location. Please allow location permissions.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery) return;
    
    try {
      // Nominatim requires a User-Agent header to avoid 403
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`, {
        headers: {
          'User-Agent': 'NagrikCivicApp/1.0'
        }
      });
      const data = await res.json();
      if (data && data.length > 0) {
        const newPos = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
        setPosition(newPos);
      } else {
        alert('Location not found. Try a more specific name.');
      }
    } catch (err) {
      console.error('Search failed', err);
      alert('Search service is currently unavailable.');
    }
  };

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  const fullScreenStyles = isFullScreen ? {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    zIndex: 9999,
    backgroundColor: 'white'
  } : {
    position: 'relative',
    height: '100%',
    width: '100%'
  };

  return (
    <div style={{ ...fullScreenStyles, display: 'flex', flexDirection: 'column' }} ref={mapContainerRef}>
      
      {!readOnly && (
        <div style={{ position: 'absolute', top: 10, right: 10, left: 60, zIndex: 1000, display: 'flex', gap: '0.5rem' }}>
          <form onSubmit={handleSearch} style={{ flex: 1, display: 'flex', background: 'white', borderRadius: '12px', boxShadow: 'var(--shadow-md)', overflow: 'hidden', border: '1px solid var(--border-light)' }}>
            <input 
              type="text" 
              placeholder="Search for a street, area, or landmark..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ flex: 1, border: 'none', padding: '0.75rem 1rem', outline: 'none', fontSize: '0.9rem' }}
            />
            <button type="submit" style={{ background: 'var(--color-primary)', color: 'white', border: 'none', padding: '0 1.25rem', cursor: 'pointer' }}>
              <Search size={18} />
            </button>
          </form>

          <button onClick={handleGPS} title="Snap to My Location" style={{ background: 'white', border: '1px solid var(--border-light)', borderRadius: '12px', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'var(--shadow-md)', color: 'var(--color-primary)' }}>
            <Navigation size={20} />
          </button>
          
          <button onClick={() => setIsSatellite(!isSatellite)} title="Toggle Satellite" style={{ background: 'white', border: '1px solid var(--border-light)', borderRadius: '12px', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'var(--shadow-md)', color: isSatellite ? "var(--color-accent)" : "var(--color-primary)" }}>
            <Layers size={20} />
          </button>

          <button onClick={toggleFullScreen} title={isFullScreen ? "Exit Full Screen" : "Full Screen"} style={{ background: 'white', border: '1px solid var(--border-light)', borderRadius: '12px', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'var(--shadow-md)', color: 'var(--color-primary)' }}>
            <Maximize size={20} />
          </button>
        </div>
      )}

      <div style={{ flex: 1, position: 'relative' }}>
        <MapContainer center={position || defaultCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
          <MapController center={position} />
          {isSatellite ? (
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution='&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
            />
          ) : (
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
          )}
          <LocationMarker position={position} setPosition={setPosition} readOnly={readOnly} />
        </MapContainer>
      </div>

      {!readOnly && position && (
        <div style={{ padding: '0.75rem', background: 'white', borderTop: '1px solid #E5E7EB', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
          <span>GPS Coordinates</span>
          <span style={{ fontFamily: 'monospace' }}>{position[0].toFixed(5)}, {position[1].toFixed(5)}</span>
        </div>
      )}
    </div>
  );
};

export default MapPicker;
