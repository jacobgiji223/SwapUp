
import React from 'react';
import type { User } from '../../types';
import { Page } from '../../types';
import { Button } from '../ui/Button';

interface NavbarProps {
  currentUser: User | null;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentUser, onNavigate, onLogout }) => {
  return (
    <nav className="bg-surface shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => onNavigate(Page.Home)}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" viewBox="0 0 20 20" fill="currentColor">
              <path d="M15 10a2 2 0 11-4 0 2 2 0 014 0z" />
              <path fillRule="evenodd" d="M5.5 2.5a2.5 2.5 0 00-5 0v1a.5.5 0 001 0V3a1.5 1.5 0 013 0v.5a.5.5 0 001 0v-1zM5.5 15a2.5 2.5 0 00-5 0v1a.5.5 0 001 0v-.5a1.5 1.5 0 013 0v.5a.5.5 0 001 0v-1zM14.5 2.5a2.5 2.5 0 00-5 0v1a.5.5 0 001 0V3a1.5 1.5 0 013 0v.5a.5.5 0 001 0v-1zM14.5 15a2.5 2.5 0 00-5 0v1a.5.5 0 001 0v-.5a1.5 1.5 0 013 0v.5a.5.5 0 001 0v-1z" clipRule="evenodd" />
            </svg>
            <span className="text-2xl font-bold ml-2 text-on-surface">SkillSwap</span>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <a onClick={() => onNavigate(Page.Home)} className="text-gray-600 hover:text-primary px-3 py-2 rounded-md text-sm font-medium cursor-pointer">Home</a>
              <a onClick={() => onNavigate(Page.Browse)} className="text-gray-600 hover:text-primary px-3 py-2 rounded-md text-sm font-medium cursor-pointer">Browse Skills</a>
              <a onClick={() => onNavigate(Page.NgoVolunteers)} className="text-gray-600 hover:text-primary px-3 py-2 rounded-md text-sm font-medium cursor-pointer">NGO Volunteers</a>
              {currentUser && (
                <a onClick={() => onNavigate(Page.Dashboard)} className="text-gray-600 hover:text-primary px-3 py-2 rounded-md text-sm font-medium cursor-pointer">Dashboard</a>
              )}
            </div>
          </div>
          <div className="flex items-center">
            {currentUser ? (
              <div className="flex items-center space-x-4">
                <span className="font-medium">{currentUser.name}</span>
                 <img onClick={() => onNavigate(Page.Profile)} src={currentUser.avatarUrl} alt="User avatar" className="w-9 h-9 rounded-full cursor-pointer" />
                <Button variant="subtle" onClick={onLogout}>Logout</Button>
              </div>
            ) : (
              <Button onClick={() => onNavigate(Page.Login)}>Login</Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};