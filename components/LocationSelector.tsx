
import React, { useState } from 'react';
import { useLocation } from '../LocationContext';
import { Card, CardContent } from './ui/Card';
import { CityIcons } from './CityIcons';

const POPULAR_CITIES = [
    { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
    { name: 'Delhi-NCR', lat: 28.7041, lng: 77.1025 },
    { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
    { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
    { name: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
    { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
    { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
    { name: 'Pune', lat: 18.5204, lng: 73.8567 },
    { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
    { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
];

export const LocationSelector: React.FC = () => {
    const { location, setLocation } = useLocation();
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleDetectLocation = () => {
        setIsLoading(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    name: 'Your Current Location',
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
                setIsLoading(false);
            },
            (error) => {
                console.error("Error getting location:", error.message);
                alert("Could not detect your location. Please check your browser settings and allow location access.");
                setIsLoading(false);
            }
        );
    };

    const handleCitySelect = (city: typeof POPULAR_CITIES[0]) => {
        setLocation({ name: city.name, lat: city.lat, lng: city.lng });
    };

    return (
        <Card>
            <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-grow">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                             <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search for your city"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                        />
                    </div>
                    <button
                        onClick={handleDetectLocation}
                        disabled={isLoading}
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                    >
                        {isLoading ? (
                            <svg className="animate-spin h-5 w-5 text-red-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 19l-4.95-6.05a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                            </svg>
                        )}
                        Detect my location
                    </button>
                </div>
                
                <div className="text-center my-6">
                    <p className="text-sm font-medium text-subtle">Popular Cities</p>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
                    {POPULAR_CITIES.map(city => {
                        const Icon = CityIcons[city.name];
                        return (
                            <button key={city.name} onClick={() => handleCitySelect(city)} className={`flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${location.name === city.name ? 'bg-primary/10' : ''}`}>
                                {Icon && <Icon />}
                                <span className="text-sm font-medium text-on-surface">{city.name}</span>
                            </button>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
};
