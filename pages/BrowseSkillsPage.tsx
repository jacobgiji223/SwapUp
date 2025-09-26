import React, { useState, useMemo, useEffect } from 'react';
import type { Skill, User } from '../types';
import { getAllSkills, getSkillsByUserId } from '../services/firebaseService';
import { SkillCard } from '../components/SkillCard';
import { Map } from '../components/Map';
import { calculateDistance } from '../utils/geo';
import { useLocation } from '../LocationContext';
import { findBestMatches } from '../services/matchingService';

const LoadingSpinner: React.FC = () => (
    <div className="flex justify-center items-center py-16">
        <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);

const ViewToggleButton: React.FC<{isActive: boolean, onClick: () => void, children: React.ReactNode, 'aria-label': string}> = ({isActive, onClick, children, 'aria-label': ariaLabel}) => (
    <button onClick={onClick} aria-label={ariaLabel} className={`p-2 rounded-md transition-colors ${isActive ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}>
        {children}
    </button>
);

interface BrowseSkillsPageProps {
  currentUser: User | null;
}

export const BrowseSkillsPage: React.FC<BrowseSkillsPageProps> = ({ currentUser }) => {
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [matchedSkills, setMatchedSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [distance, setDistance] = useState(3000);

  const { location } = useLocation();
  const currentUserLocation = { lat: location.lat, lng: location.lng };

  useEffect(() => {
    const fetchAndMatchSkills = async () => {
        setIsLoading(true);
        const skillsFromDB = await getAllSkills();
        setAllSkills(skillsFromDB);

        if (currentUser) {
            const userSkills = await getSkillsByUserId(currentUser.uid);
            const recommendations = findBestMatches(userSkills, skillsFromDB);
            setMatchedSkills(recommendations);
        } else {
            setMatchedSkills(skillsFromDB);
        }
        
        setIsLoading(false);
    };
    fetchAndMatchSkills();
  }, [currentUser]);

  const categories = useMemo(() => ['All', ...Array.from(new Set(allSkills.map(s => s.category).sort()))], [allSkills]);

  const filteredSkills = useMemo(() => {
    return matchedSkills.filter(skill => {
      const matchesCategory = selectedCategory === 'All' || skill.category === selectedCategory;
      const matchesSearch = skill.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            skill.description.toLowerCase().includes(searchTerm.toLowerCase());
      const skillDistance = calculateDistance(currentUserLocation.lat, currentUserLocation.lng, skill.lat, skill.lng);
      const matchesDistance = distance >= 3000 || skillDistance <= distance;

      return matchesCategory && matchesSearch && matchesDistance;
    });
  }, [searchTerm, selectedCategory, distance, currentUserLocation, matchedSkills]);

  const pageTitle = currentUser 
    ? <>Recommended Skills Near <span className="text-primary">{location.name}</span></>
    : <>Explore Skills Near <span className="text-primary">{location.name}</span></>;
  
  const pageSubtitle = currentUser
    ? "Based on your profile, here are some skills you might like."
    : "Find your next passion or hobby, taught by a neighbor.";

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-on-surface">{pageTitle}</h1>
        <p className="mt-4 text-xl text-subtle">{pageSubtitle}</p>
      </div>

      {/* Filters */}
      <div className="mb-8 p-4 bg-surface rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="relative md:col-span-2">
            <input
                type="text"
                placeholder="Search for skills like 'guitar' or 'baking'..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
            </div>
            </div>
             <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
            >
                {categories.map(category => (
                <option key={category} value={category}>{category}</option>
                ))}
            </select>
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="md:col-span-2">
                <label htmlFor="distance" className="block text-sm font-medium text-gray-700 mb-1">
                    Distance: <span className="font-bold text-primary">{distance < 3000 ? `within ${distance} miles` : 'Any'}</span>
                </label>
                <input 
                    id="distance"
                    type="range"
                    min="10"
                    max="3000"
                    step="10"
                    value={distance}
                    onChange={e => setDistance(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                />
            </div>
            <div className="flex justify-start md:justify-end items-center space-x-2 pt-5">
                <ViewToggleButton isActive={viewMode === 'grid'} onClick={() => setViewMode('grid')} aria-label="Grid View">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                </ViewToggleButton>
                <ViewToggleButton isActive={viewMode === 'map'} onClick={() => setViewMode('map')} aria-label="Map View">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12 1.586l-4 4v12.828l4-4V1.586zM3.707 3.293A1 1 0 002 4v10a1 1 0 00.293.707L6 18.414V5.586L3.707 3.293zM17.707 5.293L14 1.586v12.828l2.293 2.293A1 1 0 0018 16V6a1 1 0 00-.293-.707z" clipRule="evenodd" /></svg>
                </ViewToggleButton>
            </div>
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? <LoadingSpinner /> : filteredSkills.length > 0 ? (
        viewMode === 'grid' ? (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredSkills.map(skill => (
                    <SkillCard key={skill.id} skill={skill} />
                ))}
            </div>
        ) : (
            <Map skills={filteredSkills} center={currentUserLocation} />
        )
      ) : (
        <div className="text-center py-16">
            <h3 className="text-2xl font-semibold text-on-surface">No Skills Found</h3>
            <p className="mt-2 text-subtle">
               {currentUser ? "We couldn't find any strong matches for you right now. Try offering more skills to improve recommendations!" : "Try adjusting your search or filter criteria."}
            </p>
        </div>
      )}
    </div>
  );
};