import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { Search, MapPin, Navigation, Maximize, Minimize } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const MapClickHandler = ({ onLocationSelect, setMarker, setAddress }) => {
  useMapEvents({
    click: async (e) => {
      const { lat, lng } = e.latlng;
      setMarker({ lat, lng });
      const address = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      setAddress(address);
      onLocationSelect({ lat, lng, address });

      // Try reverse geocode — fails silently if network blocked
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
          { headers: { 'Accept-Language': 'en' } }
        );
        if (res.ok) {
          const data = await res.json();
          const fullAddress = data.display_name || address;
          setAddress(fullAddress);
          onLocationSelect({ lat, lng, address: fullAddress });
        }
      } catch {
        // Network blocked — keep coordinate as address
      }
    }
  });
  return null;
};

const FlyToLocation = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo([position.lat, position.lng], 17, { duration: 1.5 });
  }, [position, map]);
  return null;
};

const GoogleMapPicker = ({ onLocationSelect, initialLocation }) => {
  const defaultCenter = initialLocation || { lat: 19.076, lng: 72.8777 };
  const [marker, setMarker] = useState(defaultCenter);
  const [address, setAddress] = useState('Click on the map to pin your location');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [flyTo, setFlyTo] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Ask for browser location as soon as the report location step opens.
  useEffect(() => {
    if (initialLocation || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const current = { lat, lng, address: `${lat.toFixed(5)}, ${lng.toFixed(5)}` };
      setMarker(current);
      setAddress('Your live location — finding address…');
      setFlyTo(current);
      onLocationSelect(current);

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
          { headers: { 'Accept-Language': 'en' } }
        );
        if (response.ok) {
          const data = await response.json();
          const fullAddress = data.display_name || current.address;
          setAddress(fullAddress);
          onLocationSelect({ lat, lng, address: fullAddress });
        } else {
          setAddress(current.address);
        }
      } catch {
        setAddress(current.address);
      }
    }, () => {
      setSearchError('Location access is off. Allow location access in your browser, or search for a place and pin it manually.');
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSearchError('');
    setSearchResults([]);

    // Try Nominatim first
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=10&countrycodes=in`,
        { headers: { 'Accept-Language': 'en' } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) {
          setSearchResults(data);
          setIsSearching(false);
          return;
        }
      }
    } catch {
      // Nominatim blocked, try fallback
    }

    // Fallback: photon API (different server, may not be blocked)
    try {
      const res = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(searchQuery)}&limit=10&lang=en`
      );
      if (res.ok) {
        const data = await res.json();
        const results = data.features?.map(f => ({
          lat: f.geometry.coordinates[1],
          lon: f.geometry.coordinates[0],
          display_name: [
            f.properties.name,
            f.properties.street,
            f.properties.city,
            f.properties.state,
            f.properties.country
          ].filter(Boolean).join(', ')
        })) || [];
        if (results.length > 0) {
          setSearchResults(results);
          setIsSearching(false);
          return;
        }
      }
    } catch {
      // Both blocked
    }

    setSearchError('Search unavailable on this network. Try pinning location manually on the map.');
    setIsSearching(false);
  };

  const handleSearchSelect = (result) => {
    const location = {
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
      address: result.display_name
    };
    setMarker(location);
    setAddress(result.display_name);
    setFlyTo(location);
    setSearchResults([]);
    setSearchQuery(result.display_name.split(',')[0]);
    onLocationSelect(location);
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const location = { lat, lng, address: `${lat.toFixed(5)}, ${lng.toFixed(5)}` };
        setMarker(location);
        setAddress(location.address);
        setFlyTo(location);
        onLocationSelect(location);

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          );
          if (res.ok) {
            const data = await res.json();
            const fullAddress = data.display_name || location.address;
            setAddress(fullAddress);
            onLocationSelect({ lat, lng, address: fullAddress });
          }
        } catch {
          // Keep coordinate address
        }
      },
      () => alert('Could not get your location. Please allow location access.')
    );
  };

  // Use alternate tile providers if OSM is blocked
  const tileLayers = [
    {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap'
    },
    {
      url: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap DE'
    }
  ];

  return (
    <div className={`space-y-4 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#0d0d12] p-4 flex flex-col' : ''}`}>

      {/* Search Bar */}
      <div className="relative z-[1000]">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search an area, street, landmark or address..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-white font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={isSearching}
            className="px-5 bg-primary rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary/80 transition-all disabled:opacity-50 whitespace-nowrap"
          >
            {isSearching ? '...' : 'Search'}
          </button>
        </div>

        {/* Error message */}
        {searchError && (
          <div className="mt-2 px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-xl text-xs text-orange-400 font-bold">
            {searchError}
          </div>
        )}

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-[#1a1a2e] border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-[1001]">
            {searchResults.map((result, i) => (
              <button
                key={i}
                onClick={() => handleSearchSelect(result)}
                className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
              >
                <div className="text-sm font-bold text-white truncate">
                  {result.display_name.split(',')[0]}
                </div>
                <div className="text-xs text-gray-500 truncate mt-0.5">
                  {result.display_name}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Map */}
      <div
        className={`relative rounded-3xl overflow-hidden border border-white/10 ${isFullscreen ? 'flex-1' : 'h-[400px]'
          }`}
      >
        <MapContainer
          center={[defaultCenter.lat, defaultCenter.lng]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          {/* Primary tile layer */}
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            errorTileUrl="https://tile.openstreetmap.de/{z}/{x}/{y}.png"
          />
          <Marker
            position={[marker.lat, marker.lng]}
            icon={redIcon}
            draggable={true}
            eventHandlers={{
              dragend: async (e) => {
                const lat = e.target.getLatLng().lat;
                const lng = e.target.getLatLng().lng;
                const addr = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
                setMarker({ lat, lng });
                setAddress(addr);
                onLocationSelect({ lat, lng, address: addr });
                try {
                  const res = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
                  );
                  if (res.ok) {
                    const data = await res.json();
                    const fullAddress = data.display_name || addr;
                    setAddress(fullAddress);
                    onLocationSelect({ lat, lng, address: fullAddress });
                  }
                } catch { }
              }
            }}
          />
          <MapClickHandler
            onLocationSelect={onLocationSelect}
            setMarker={setMarker}
            setAddress={setAddress}
          />
          {flyTo && <FlyToLocation position={flyTo} />}
        </MapContainer>

        {/* Controls */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-[999]">
          <button
            onClick={getCurrentLocation}
            className="p-3 bg-primary rounded-xl shadow-xl hover:scale-110 transition-all text-white"
            title="Use my location"
          >
            <Navigation size={18} />
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-3 bg-white/10 backdrop-blur-sm rounded-xl shadow-xl hover:scale-110 transition-all text-white"
            title="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>

        {/* Network warning overlay if tiles fail */}
        <div className="absolute top-3 left-3 z-[999]">
          <div className="text-[10px] bg-black/60 text-gray-400 px-2 py-1 rounded-lg font-bold">
            Click map to pin · Drag marker to adjust
          </div>
        </div>
      </div>

      {/* Selected Location */}
      <div className="glass-card p-4 flex items-center gap-4 border-white/5">
        <div className="p-3 bg-secondary/10 rounded-xl text-secondary flex-shrink-0">
          <MapPin size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
            Selected Location
          </div>
          <div className="text-sm font-black text-white truncate">{address}</div>
          <div className="text-xs text-gray-500 font-mono">
            {marker.lat.toFixed(6)}, {marker.lng.toFixed(6)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GoogleMapPicker;