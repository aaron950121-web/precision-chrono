import { useState } from 'react';
import { Tab, LeaveRecord } from './types';
import { BottomNav } from './components/BottomNav';
import { Home } from './components/Home';
import { History } from './components/History';
import { Schedule } from './components/Schedule';
import { Profile } from './components/Profile';
import { LeaveApplication } from './components/LeaveApplication';
import { Login } from './components/Login';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from './contexts/AuthContext';

export default function App() {
  const { isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [leaveRecords, setLeaveRecords] = useState<LeaveRecord[]>([
    { id: '1', type: '特休 (Annual Leave)', startDate: '2024-10-25', endDate: '2024-10-25', status: 'approved' },
    { id: '2', type: '事假 (Personal Leave)', startDate: '2024-11-01', endDate: '2024-11-01', status: 'pending' },
  ]);

  if (isLoading) {
    return <div className="min-h-screen bg-surface flex items-center justify-center font-headline text-primary font-bold">載入中...</div>;
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Home onViewAll={() => setActiveTab('history')} />;
      case 'history':
        return <History />;
      case 'schedule':
        return <Schedule setActiveTab={setActiveTab} />;
      case 'leave':
        return <LeaveApplication setActiveTab={setActiveTab} />;
      case 'profile':
        return <Profile />;
      default:
        return <Home onViewAll={() => setActiveTab('history')} />;
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
