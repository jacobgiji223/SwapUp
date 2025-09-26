
import React, { useState, useEffect } from 'react';
import type { User, Skill, Swap } from '../types';
import { getSkillsByUserId, getSwapsForUser, getUser } from '../services/firebaseService';
import { Card, CardHeader, CardContent } from '../components/ui/Card';

interface DashboardPageProps {
  currentUser: User;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: JSX.Element; }> = ({ title, value, icon }) => (
    <Card>
        <CardContent className="flex items-center p-4">
            <div className="p-3 rounded-full bg-primary/10 text-primary mr-4">{icon}</div>
            <div>
                <p className="text-sm font-medium text-subtle">{title}</p>
                <p className="text-2xl font-bold text-on-surface">{value}</p>
            </div>
        </CardContent>
    </Card>
);

export const DashboardPage: React.FC<DashboardPageProps> = ({ currentUser }) => {
  const [userSkills, setUserSkills] = useState<Skill[]>([]);
  const [userSwaps, setUserSwaps] = useState<Swap[]>([]);
  const [partners, setPartners] = useState<Record<string, User>>({});

  useEffect(() => {
    const fetchData = async () => {
      const skills = await getSkillsByUserId(currentUser.uid);
      setUserSkills(skills);

      const swaps = await getSwapsForUser(currentUser.uid);
      setUserSwaps(swaps);
      
      // Fetch partner data for swaps
      const partnerIds = new Set(swaps.map(s => s.teacherId === currentUser.uid ? s.learnerId : s.teacherId));
      const partnerData: Record<string, User> = {};
      for (const id of partnerIds) {
        const user = await getUser(id);
        if (user) partnerData[id] = user;
      }
      setPartners(partnerData);
    };

    fetchData();
  }, [currentUser.uid]);

  const getPartnerAndSkill = (swap: Swap): { partner: User | undefined; skill: Skill | undefined } => {
      const partnerId = swap.teacherId === currentUser.uid ? swap.learnerId : swap.teacherId;
      return {
          partner: partners[partnerId],
          skill: userSkills.find(s => s.id === swap.skillId),
      };
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-on-surface mb-2">Welcome back, {currentUser.name}!</h1>
      <p className="text-lg text-subtle mb-8">Here's a summary of your SkillSwap activity.</p>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Your Credits" value={currentUser.credits} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>} />
        <StatCard title="Skills Offered" value={userSkills.length} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.636-6.364l.707.707M12 21v-1m-6.364-1.636l.707-.707" /></svg>} />
        <StatCard title="Active Swaps" value={userSwaps.filter(s => s.status === 'pending' || s.status === 'accepted').length} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Your Skills */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold">Your Offered Skills</h2>
          </CardHeader>
          <CardContent>
            {userSkills.length > 0 ? (
              <ul className="divide-y divide-gray-200">
                {userSkills.map(skill => (
                  <li key={skill.id} className="py-3 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-primary">{skill.name}</p>
                      <p className="text-sm text-subtle">{skill.category}</p>
                    </div>
                    <span className="text-sm font-medium bg-secondary/10 text-secondary px-2 py-1 rounded-full">{skill.creditsPerHour} credits/hr</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-subtle text-center py-8">You haven't offered any skills yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Your Swaps */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold">Your Swaps</h2>
          </CardHeader>
          <CardContent>
            {userSwaps.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                    {userSwaps.map(swap => {
                        const { partner, skill } = getPartnerAndSkill(swap);
                        if (!partner || !skill) return null;
                        const isTeacher = swap.teacherId === currentUser.uid;
                        return (
                             <li key={swap.id} className="py-3 flex items-center">
                                <img src={partner.avatarUrl} alt={partner.name} className="w-10 h-10 rounded-full mr-4" />
                                <div className="flex-grow">
                                    <p className="font-semibold">
                                        <span className="text-primary">{skill.name}</span> with {partner.name}
                                    </p>
                                    <p className="text-sm text-subtle">
                                        {isTeacher ? 'You are teaching' : 'You are learning'}
                                    </p>
                                </div>
                                <span className={`text-sm font-bold capitalize px-2 py-1 rounded-full ${swap.status === 'completed' ? 'bg-green-100 text-green-800' : swap.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>
                                    {swap.status}
                                </span>
                            </li>
                        )
                    })}
                </ul>
            ) : (
                <p className="text-subtle text-center py-8">You have no active or past swaps.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
