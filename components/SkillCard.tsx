
import React from 'react';
import type { Skill } from '../types';
import { Card, CardContent, CardFooter } from './ui/Card';

interface SkillCardProps {
  skill: Skill;
}

const CreditChip: React.FC<{ credits: number }> = ({ credits }) => (
    <div className="bg-secondary/10 text-secondary text-xs font-bold px-2 py-1 rounded-full inline-flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
        </svg>
        {credits} credits/hr
    </div>
);


export const SkillCard: React.FC<SkillCardProps> = ({ skill }) => {
  return (
    <Card className="flex flex-col h-full transform hover:-translate-y-1 transition-transform duration-300 ease-in-out">
      <CardContent className="flex-grow">
        <div className="flex items-center mb-3">
          <img src={skill.teacherAvatar} alt={skill.teacherName} className="w-10 h-10 rounded-full mr-3" />
          <div>
            <p className="font-semibold text-on-surface">{skill.teacherName}</p>
            <p className="text-sm text-subtle">{skill.teacherLocation}</p>
          </div>
        </div>
        <h3 className="text-lg font-bold text-primary mb-2">{skill.name}</h3>
        <p className="text-subtle text-sm mb-4 line-clamp-3">{skill.description}</p>
      </CardContent>
      <CardFooter className="flex justify-between items-center mt-auto">
        <span className="text-sm font-medium bg-primary/10 text-primary px-2 py-1 rounded">{skill.category}</span>
        <CreditChip credits={skill.creditsPerHour} />
      </CardFooter>
    </Card>
  );
};
