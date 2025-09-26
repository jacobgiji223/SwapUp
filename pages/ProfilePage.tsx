
import React, { useState, useEffect } from 'react';
import type { User, Skill } from '../types';
import { Card, CardHeader, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { getAISkillSuggestion } from '../services/geminiService';
import type { AISkillSuggestion } from '../services/geminiService';
import { addSkill, updateUser, getSkillsByUserId } from '../services/firebaseService';

interface ProfilePageProps {
  currentUser: User;
}

const AddSkillForm: React.FC<{ user: User, onSkillAdded: () => void }> = ({ user, onSkillAdded }) => {
    const [skillName, setSkillName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [credits, setCredits] = useState(4);
    const [isFetchingSuggestion, setIsFetchingSuggestion] = useState(false);

    const handleGetSuggestion = async () => {
        if (!skillName) return;
        setIsFetchingSuggestion(true);
        try {
            const suggestion: AISkillSuggestion | null = await getAISkillSuggestion(skillName);
            if (suggestion) {
                setDescription(suggestion.description);
                setCategory(suggestion.categories[0] || '');
                setCredits(suggestion.creditsPerHour);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsFetchingSuggestion(false);
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const newSkill: Omit<Skill, 'id'> = {
            name: skillName,
            description,
            category,
            creditsPerHour: credits,
            userId: user.uid,
            teacherName: user.name,
            teacherAvatar: user.avatarUrl,
            teacherLocation: user.location,
            lat: user.lat,
            lng: user.lng,
        };
        await addSkill(newSkill);
        
        setSkillName('');
        setDescription('');
        setCategory('');
        setCredits(4);
        onSkillAdded(); // Callback to refresh parent component's skill list
        alert(`Skill "${skillName}" added!`);
    };

    return (
        <Card className="mt-8">
            <CardHeader><h3 className="text-xl font-bold">Add a New Skill</h3></CardHeader>
            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                    <div>
                        <label htmlFor="skillName" className="block text-sm font-medium text-gray-700">Skill Name</label>
                        <div className="flex gap-2 mt-1">
                            <input type="text" id="skillName" value={skillName} onChange={e => setSkillName(e.target.value)} className="flex-grow shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md" placeholder="e.g., Italian Cooking" required />
                            <Button type="button" variant="secondary" onClick={handleGetSuggestion} isLoading={isFetchingSuggestion}>
                                ✨ Get AI Suggestion
                            </Button>
                        </div>
                    </div>
                     <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="mt-1 shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md" required />
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
                            <input type="text" id="category" value={category} onChange={e => setCategory(e.target.value)} className="mt-1 shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md" required />
                        </div>
                         <div>
                            <label htmlFor="credits" className="block text-sm font-medium text-gray-700">Credits per Hour</label>
                            <input type="number" id="credits" value={credits} onChange={e => setCredits(parseInt(e.target.value))} className="mt-1 shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md" required min="1" />
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit">Add Skill</Button>
                </CardFooter>
            </form>
        </Card>
    );
};

const ToggleSwitch: React.FC<{ enabled: boolean; setEnabled: (enabled: boolean) => void; }> = ({ enabled, setEnabled }) => {
  return (
    <button
      type="button"
      className={`${enabled ? 'bg-primary' : 'bg-gray-200'} relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2`}
      onClick={() => setEnabled(!enabled)}
      aria-pressed={enabled}
    >
      <span className="sr-only">Use setting</span>
      <span
        aria-hidden="true"
        className={`${enabled ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
      />
    </button>
  );
};


const VolunteeringSettings: React.FC<{ currentUser: User, userSkills: Skill[] }> = ({ currentUser, userSkills }) => {
  const [isOpen, setIsOpen] = useState(currentUser.openToVolunteering);
  const [selectedSkills, setSelectedSkills] = useState(new Set(currentUser.volunteeringSkills));
  const [isSaving, setIsSaving] = useState(false);

  const handleToggleSkill = (skillId: string) => {
    const newSelection = new Set(selectedSkills);
    if (newSelection.has(skillId)) {
      newSelection.delete(skillId);
    } else {
      newSelection.add(skillId);
    }
    setSelectedSkills(newSelection);
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    const settings: Partial<User> = {
        openToVolunteering: isOpen,
        volunteeringSkills: Array.from(selectedSkills)
    };
    await updateUser(currentUser.uid, settings);
    setIsSaving(false);
    alert("Volunteering settings saved successfully!");
  };

  return (
    <Card className="mt-8">
      <CardHeader><h3 className="text-xl font-bold">NGO Volunteering</h3></CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-on-surface">Open to NGO volunteering</p>
            <p className="text-sm text-subtle">Allow registered NGOs to find you based on your skills.</p>
          </div>
          <ToggleSwitch enabled={isOpen} setEnabled={setIsOpen} />
        </div>
        {isOpen && (
          <div className="mt-6 border-t border-gray-200 pt-6">
            <h4 className="font-semibold text-on-surface">Select skills you'd like to volunteer:</h4>
            <div className="mt-4 space-y-3">
              {userSkills.length > 0 ? userSkills.map(skill => (
                <div key={skill.id} className="relative flex items-start">
                  <div className="flex h-6 items-center">
                    <input
                      id={`skill-volunteer-${skill.id}`}
                      name={`skill-volunteer-${skill.id}`}
                      type="checkbox"
                      checked={selectedSkills.has(skill.id)}
                      onChange={() => handleToggleSkill(skill.id)}
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                  </div>
                  <div className="ml-3 text-sm leading-6">
                    <label htmlFor={`skill-volunteer-${skill.id}`} className="font-medium text-gray-900">{skill.name}</label>
                  </div>
                </div>
              )) : (
                 <p className="text-sm text-subtle">You have no skills to volunteer. Add a skill first!</p>
              )}
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={handleSaveChanges} isLoading={isSaving}>Save Changes</Button>
      </CardFooter>
    </Card>
  );
};


export const ProfilePage: React.FC<ProfilePageProps> = ({ currentUser }) => {
  const [userSkills, setUserSkills] = useState<Skill[]>([]);
  
  const fetchUserSkills = async () => {
    const skills = await getSkillsByUserId(currentUser.uid);
    setUserSkills(skills);
  };

  useEffect(() => {
    fetchUserSkills();
  }, [currentUser.uid]);

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
        <Card>
            <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left">
                    <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-32 h-32 rounded-full mb-6 md:mb-0 md:mr-8 ring-4 ring-primary/20" />
                    <div className="flex-grow">
                        <h1 className="text-3xl font-extrabold text-on-surface">{currentUser.name}</h1>
                        <p className="text-subtle mt-1">{currentUser.location}</p>
                        <p className="mt-4 text-on-surface">{currentUser.bio}</p>
                        <div className="mt-4 flex justify-center md:justify-start gap-4 items-center">
                            <span className="text-yellow-500 flex items-center">{Array(Math.round(currentUser.rating)).fill(0).map((_, i) => '⭐')}</span>
                            <span className="font-bold">{currentUser.rating.toFixed(1)}</span>
                            <span className="text-subtle">· Member since {currentUser.memberSince.toDate().getFullYear()}</span>
                        </div>
                    </div>
                    <Button variant="subtle" className="mt-6 md:mt-0">Edit Profile</Button>
                </div>
            </CardContent>
        </Card>
        
        <VolunteeringSettings currentUser={currentUser} userSkills={userSkills} />
        <AddSkillForm user={currentUser} onSkillAdded={fetchUserSkills} />
    </div>
  );
};
