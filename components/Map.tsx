
import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import type { Skill } from '../types';
import { SkillCard } from './SkillCard';
import L from 'leaflet';

interface MapProps {
  skills: Skill[];
  center: { lat: number; lng: number };
}

const customIcon = new L.Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    shadowSize: [41, 41]
});

const selectedIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    shadowSize: [41, 41]
});

const ChangeView: React.FC<{ center: [number, number], zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}


export const Map: React.FC<MapProps> = ({ skills, center }) => {
    const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
    const mapCenter: [number, number] = [center.lat, center.lng];

    const handleMarkerClick = (skill: Skill) => {
        setSelectedSkill(skill);
    };

    return (
        <div className="relative w-full h-[600px] rounded-lg overflow-hidden shadow-inner border border-gray-300">
            <MapContainer center={mapCenter} zoom={12} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                <ChangeView center={mapCenter} zoom={12} />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {skills.map(skill => (
                    <Marker
                        key={skill.id}
                        position={[skill.lat, skill.lng]}
                        icon={selectedSkill?.id === skill.id ? selectedIcon : customIcon}
                        eventHandlers={{
                            click: () => handleMarkerClick(skill),
                        }}
                    >
                    </Marker>
                ))}
            </MapContainer>

            {selectedSkill && (
                <div className="absolute top-4 right-4 z-[1000] w-full max-w-sm animate-fade-in-right">
                    <button 
                        onClick={() => setSelectedSkill(null)}
                        className="absolute -top-2 -right-2 z-20 bg-white rounded-full p-1 shadow-lg text-gray-500 hover:text-gray-800"
                        aria-label="Close skill details"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                    </button>
                    <SkillCard skill={selectedSkill} />
                </div>
            )}
        </div>
    );
};
