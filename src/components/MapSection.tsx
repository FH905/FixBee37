import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const experts = [
  { id: 1, name: 'Ahmad (Plumber)', lat: 2.9213, lng: 101.6559 },
  { id: 2, name: 'Sarah (Cleaner)', lat: 2.9250, lng: 101.6500 },
  { id: 3, name: 'Raju (Electrician)', lat: 2.9180, lng: 101.6600 },
  { id: 4, name: 'Wong (AC Expert)', lat: 2.9280, lng: 101.6580 },
];

const MapSection = () => {
  return (
    <div className="bg-[#1a1a1a] rounded-2xl border border-border relative overflow-hidden h-[400px] lg:h-auto min-h-[300px]">
      <div className="absolute top-4 left-4 z-[400] bg-black/80 border border-border px-3 py-2 rounded text-[10px] font-semibold text-text-primary uppercase tracking-wider">
        Neighborhood Map - Cyberjaya
      </div>
      <div className="absolute bottom-4 left-4 z-[400] bg-black/80 border border-border px-3 py-2 rounded text-[10px] text-text-primary">
        {experts.length} Experts nearby
      </div>
      <MapContainer 
        center={[2.9213, 101.6559]} 
        zoom={14} 
        scrollWheelZoom={false}
        className="h-full w-full z-10"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        {experts.map(expert => (
          <Marker key={expert.id} position={[expert.lat, expert.lng]}>
            <Popup>
              <div className="font-medium text-text-primary">{expert.name}</div>
              <div className="text-xs text-text-secondary">Available now</div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapSection;
