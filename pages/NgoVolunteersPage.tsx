
import React, { useState, useMemo, useEffect } from 'react';
import { getVolunteers, getAllSkills } from '../services/firebaseService';
import type { User, Skill } from '../types';
import { Card, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const VolunteerCard: React.FC<{ volunteer: User, skills: Skill[] }> = ({ volunteer, skills }) => {
  const volunteeredSkills = useMemo(() => {
      return skills.filter(skill => volunteer.volunteeringSkills.includes(skill.id));
  }, [volunteer.volunteeringSkills, skills]);

  return (
    <Card className="flex flex-col h-full transform hover:-translate-y-1 transition-transform duration-300 ease-in-out">
      <CardContent className="p-4 flex-grow">
        <div className="flex items-center mb-4">
          <img src={volunteer.avatarUrl} alt={volunteer.name} className="w-16 h-16 rounded-full mr-4 ring-2 ring-primary/20" />
          <div>
            <h3 className="text-lg font-bold text-primary">{volunteer.name}</h3>
            <p className="text-sm text-subtle">{volunteer.location}</p>
          </div>
        </div>
        <p className="text-sm text-on-surface mb-4 line-clamp-3 h-14">{volunteer.bio}</p>
        <div>
          <h4 className="text-sm font-semibold mb-2 text-on-surface">Volunteered Skills:</h4>
          <div className="flex flex-wrap gap-2">
            {volunteeredSkills.map(skill => (
              <span key={skill.id} className="text-xs font-medium bg-secondary/10 text-secondary px-2 py-1 rounded-full">{skill.name}</span>
            ))}
             {volunteeredSkills.length === 0 && <p className="text-xs text-subtle">No specific skills listed for volunteering.</p>}
          </div>
        </div>
      </CardContent>
      <CardFooter>
          <Button className="w-full">Contact Volunteer</Button>
      </CardFooter>
    </Card>
  );
};


export const NgoVolunteersPage: React.FC = () => {
    const [selectedSkill, setSelectedSkill] = useState('All Skills');
    const [volunteers, setVolunteers] = useState<User[]>([]);
    const [allSkills, setAllSkills] = useState<Skill[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            const [volunteersData, skillsData] = await Promise.all([getVolunteers(), getAllSkills()]);
            setVolunteers(volunteersData);
            setAllSkills(skillsData);
            setIsLoading(false);
        };
        fetchData();
    }, []);

    const allVolunteeredSkillNames = useMemo(() => {
        const skillNameSet = new Set<string>();
        const relevantSkills = allSkills.filter(skill => 
            volunteers.some(v => v.volunteeringSkills.includes(skill.id))
        );
        relevantSkills.forEach(s => skillNameSet.add(s.name));
        return ['All Skills', ...Array.from(skillNameSet).sort()];
    }, [volunteers, allSkills]);

    const filteredVolunteers = useMemo(() => {
        if (selectedSkill === 'All Skills') {
            return volunteers;
        }
        const skillId = allSkills.find(s => s.name === selectedSkill)?.id;
        if (!skillId) return volunteers;

        return volunteers.filter(v => v.volunteeringSkills.includes(skillId));
    }, [selectedSkill, volunteers, allSkills]);

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-extrabold text-on-surface">Find NGO Volunteers</h1>
                <p className="mt-4 text-xl text-subtle">Connect with skilled community members eager to help.</p>
            </div>

            {/* Filters */}
            <div className="mb-8 p-4 bg-surface rounded-lg shadow-sm border border-gray-200 flex justify-center">
                 <div className="max-w-xs w-full">
                    <label htmlFor="skill-filter" className="block text-sm font-medium text-gray-700 mb-1">
                        Filter by skill
                    </label>
                    <select
                        id="skill-filter"
                        value={selectedSkill}
                        onChange={e => setSelectedSkill(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                    >
                        {allVolunteeredSkillNames.map(name => (
                            <option key={name} value={name}>{name}</option>
                        ))}
                    </select>
                </div>
            </div>

             {/* Content Area */}
            {isLoading ? (
                 <div className="text-center py-16">
                    <svg className="animate-spin h-8 w-8 text-primary mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                 </div>
            ) : filteredVolunteers.length > 0 ? (
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredVolunteers.map(volunteer => (
                        <VolunteerCard key={volunteer.uid} volunteer={volunteer} skills={allSkills} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <h3 className="text-2xl font-semibold text-on-surface">No Volunteers Found</h3>
                    <p className="mt-2 text-subtle">Try adjusting your filter or check back later.</p>
                </div>
            )}
        </div>
    );
};
