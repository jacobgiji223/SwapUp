import React, { useState, useEffect } from 'react';
import type { Skill, User } from '../types';
import { getAllSkills, getSkillsByUserId } from '../services/firebaseService';
import { SkillCard } from '../components/SkillCard';
import { Page } from '../types';
import { LocationSelector } from '../components/LocationSelector';
import { useLocation } from '../LocationContext';
import { findBestMatches } from '../services/matchingService';

interface HomePageProps {
  onNavigate: (page: Page) => void;
  currentUser: User | null;
}

const Feature: React.FC<{ icon: JSX.Element; title: string; description: string }> = ({ icon, title, description }) => (
    <div className="text-center p-6 bg-surface rounded-lg shadow-sm">
        <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary text-white mx-auto mb-4">
            {icon}
        </div>
        <h3 className="text-lg font-bold text-on-surface">{title}</h3>
        <p className="mt-2 text-base text-subtle">{description}</p>
    </div>
);

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, currentUser }) => {
  const [skillsForDisplay, setSkillsForDisplay] = useState<Skill[]>([]);
  const { location } = useLocation();

  useEffect(() => {
    const fetchSkills = async () => {
      const allSkills = await getAllSkills();
      let displaySkills: Skill[] = [];

      if (currentUser) {
        const userSkills = await getSkillsByUserId(currentUser.uid);
        const recommendations = findBestMatches(userSkills, allSkills);
        displaySkills = recommendations.slice(0, 3);
        if (displaySkills.length < 3) {
           const latestSkills = allSkills
            .filter(s => !displaySkills.some(ds => ds.id === s.id)) // avoid duplicates
            .slice(0, 3 - displaySkills.length);
           displaySkills.push(...latestSkills);
        }
      } else {
        displaySkills = allSkills.slice(0, 3);
      }
      setSkillsForDisplay(displaySkills);
    };
    fetchSkills();
  }, [currentUser]);
  
  const skillsSectionTitle = currentUser ? "Recommended For You" : "Featured Skills";
  const skillsSectionSubtitle = currentUser ? "Skills we think you'll love, based on your profile." : "Get inspired by what your neighbors are sharing.";

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-5xl mx-auto py-16 px-4 sm:py-24 sm:px-6 lg:px-8">
            <div className="text-center">
                 <h1 className="text-4xl font-extrabold tracking-tight text-on-surface sm:text-5xl md:text-6xl">
                    Selected Location: <span className="text-primary">{location.name}</span>
                </h1>
                <p className="mt-6 max-w-2xl mx-auto text-xl text-subtle">
                    Change your city to discover skills shared by your neighbors.
                </p>
                 <div className="mt-8">
                    <button onClick={() => onNavigate(Page.Browse)} className="inline-flex items-center justify-center rounded-md px-6 py-3 text-base font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 bg-primary text-white hover:bg-primary-hover focus:ring-primary">
                        Browse Skills Now
                    </button>
                 </div>
            </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
                <h2 className="text-3xl font-extrabold text-on-surface">How SkillSwap Works</h2>
                <p className="mt-4 text-lg text-subtle">A simple, credit-based system for fair exchange.</p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
                <Feature 
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.636-6.364l.707.707M12 21v-1m-6.364-1.636l.707-.707" /></svg>}
                    title="1. Share Your Skill"
                    description="List a skill you're passionate about teaching. Our AI can help you create the perfect listing and set a fair credit value."
                />
                <Feature 
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2V7a2 2 0 012-2h2m6-4a2 2 0 00-2-2H9a2 2 0 00-2 2v5l-4 4h10l4-4V4z" /></svg>}
                    title="2. Find Something New"
                    description="Browse skills offered by your neighbors. Use your credits to book a session and start learning something new."
                />
                 <Feature 
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>}
                    title="3. Swap & Grow"
                    description="Meet, exchange skills, and confirm the swap. Credits are transferred automatically. Leave a review to build community trust."
                />
            </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="bg-surface py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
                <h2 className="text-3xl font-extrabold text-on-surface">{skillsSectionTitle}</h2>
                <p className="mt-4 text-lg text-subtle">{skillsSectionSubtitle}</p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {skillsForDisplay.map(skill => (
                    <SkillCard key={skill.id} skill={skill} />
                ))}
            </div>
             {skillsForDisplay.length === 0 && (
                <p className="text-center mt-8 text-subtle">No skills to display right now. Check back later!</p>
            )}
        </div>
      </section>
       {/* Location Selector Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
                <h2 className="text-3xl font-extrabold text-on-surface">Find Skills in Your City</h2>
                 <p className="mt-4 text-lg text-subtle">Select your location to see what's available near you.</p>
            </div>
            <div className="mt-8">
                <LocationSelector />
            </div>
        </div>
      </section>
    </div>
  );
};