import React from 'react';
import { LayoutDashboard, History as HistoryIcon, CalendarDays, User, CalendarPlus } from 'lucide-react';
import { Tab } from '../types';
import { motion } from 'motion/react';

interface BottomNavProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const tabs: { id: Tab; label: string; icon: React.ReactNode; color: string; bgColor: string }[] = [
    { 
      id: 'home', 
      label: 'Home', 
      icon: <LayoutDashboard size={24} />, 
      color: 'text-white', 
      bgColor: 'bg-primary' 
    },
    { 
      id: 'history', 
      label: 'History', 
      icon: <HistoryIcon size={24} />, 
      color: 'text-white', 
      bgColor: 'bg-indigo-600' 
    },
    { 
      id: 'schedule', 
      label: 'Schedule', 
      icon: <CalendarDays size={24} />, 
      color: 'text-white', 
      bgColor: 'bg-emerald-600' 
    },
    { 
      id: 'leave', 
      label: 'Leave', 
      icon: <CalendarPlus size={24} />, 
      color: 'text-white', 
      bgColor: 'bg-rose-600' 
    },
    { 
      id: 'profile', 
      label: 'Profile', 
      icon: <User size={24} />, 
      color: 'text-white', 
      bgColor: 'bg-amber-600' 
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-t-[32px] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] border-t border-surface-container">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex flex-col items-center justify-center px-5 py-2 transition-all active:scale-90 duration-300 rounded-2xl ${
              isActive ? `${tab.bgColor} ${tab.color} shadow-lg` : 'text-secondary hover:text-primary/70'
            }`}
          >
            <span className="mb-1">{tab.icon}</span>
            <span className="font-headline text-[10px] font-bold tracking-wider uppercase">
              {tab.label}
            </span>
            {isActive && (
              <motion.div
                layoutId="activeGlow"
                className="absolute -inset-1 bg-inherit opacity-20 blur-lg rounded-2xl -z-10"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};
