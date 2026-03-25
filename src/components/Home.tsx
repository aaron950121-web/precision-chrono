import React, { useState, useEffect } from 'react';
import { Bell, Timer, CheckCircle2, Coffee, TrendingUp, Clock, AlertCircle, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { AttendanceRecord } from '../types';

interface HomeProps {
  onViewAll: () => void;
}

export const Home: React.FC<HomeProps> = ({ onViewAll }) => {
  const { user, logout } = useAuth();
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState<'idle' | 'working' | 'breaking'>('idle');
  const [showConfirm, setShowConfirm] = useState(false);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [recentRecords, setRecentRecords] = useState<any[]>([]);
  const [weekHours, setWeekHours] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const today = new Date().toISOString().split('T')[0];
      
      // Fetch today's record
      const { data: todayData, error: todayError } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today)
        .single();
        
      if (todayData && !todayError) {
        setRecordId(todayData.id);
        setStatus(todayData.status === 'idle' ? 'idle' : todayData.status);
        setSeconds(todayData.total_seconds || 0);
      }

      // Fetch recent records
      const { data: recent, error: recentError } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('user_id', user.id)
        .not('check_out', 'is', null)
        .order('date', { ascending: false })
        .limit(3);
        
      if (recent && !recentError) {
        setRecentRecords(recent);
      }
    };
    
    fetchData();
  }, [user]);

  // Sync timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (status === 'working') {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

  // Optionally sync total_seconds to DB periodically
  useEffect(() => {
    if (status === 'working' && recordId && seconds % 60 === 0 && seconds > 0) {
      supabase.from('attendance_records').update({ total_seconds: seconds }).eq('id', recordId).then();
    }
  }, [seconds, status, recordId]);

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = async () => {
    if (!user) return;
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    
    const { data, error } = await supabase
      .from('attendance_records')
      .insert({
        user_id: user.id,
        date: today,
        check_in: now.toISOString(),
        status: 'working',
        total_seconds: 0
      })
      .select()
      .single();
      
    if (data && !error) {
      setRecordId(data.id);
      setSeconds(0);
      setStatus('working');
    }
  };

  const handleBreak = async () => {
    if (!recordId) return;
    const newStatus = status === 'working' ? 'breaking' : 'working';
    
    const { error } = await supabase
      .from('attendance_records')
      .update({ status: newStatus, total_seconds: seconds })
      .eq('id', recordId);
      
    if (!error) {
      setStatus(newStatus);
    }
  };

  const handleClockOut = () => {
    if (status !== 'idle') {
      setShowConfirm(true);
    }
  };

  const confirmClockOut = async () => {
    if (!recordId) return;
    const now = new Date().toISOString();
    
    const { error } = await supabase
      .from('attendance_records')
      .update({ 
        status: 'idle', 
        check_out: now, 
        total_seconds: seconds 
      })
      .eq('id', recordId);
      
    if (!error) {
      setStatus('idle');
      setSeconds(0);
      setRecordId(null);
      setShowConfirm(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 pt-8 space-y-8 pb-32">
      <header className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-container overflow-hidden">
            <img 
              src={user?.avatar_url || "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png"} 
              alt="Profile" 
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-headline font-extrabold text-primary tracking-tighter">Precision Chrono</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-full hover:bg-surface-container-low transition-colors">
            <Bell size={20} className="text-primary" />
          </button>
          <button onClick={logout} className="text-xs text-error font-bold">登出</button>
        </div>
      </header>

      <section className="space-y-1">
        <h1 className="font-headline text-3xl font-extrabold tracking-tight text-on-surface">打卡主頁</h1>
        <p className="font-body text-on-surface-variant text-sm">歡迎回來 {user?.name}，今天也要保持高效。</p>
      </section>

      <section className="flex flex-col items-center justify-center py-4">
        <div className="relative group">
          <div className="absolute inset-0 bg-primary-container/20 rounded-full blur-3xl group-active:blur-2xl transition-all"></div>
          <motion.div 
            animate={status === 'working' ? { scale: [1, 1.02, 1] } : {}}
            transition={{ repeat: Infinity, duration: 2 }}
            className="clock-gradient w-64 h-64 rounded-full flex flex-col items-center justify-center text-white editorial-shadow relative z-10"
          >
            <Timer size={48} className={`mb-2 ${status === 'breaking' ? 'text-amber-300' : 'text-white'}`} />
            <span className="font-headline text-4xl font-bold tracking-widest">{formatTime(seconds)}</span>
            <span className="font-label text-xs uppercase tracking-[0.2em] mt-2 opacity-80">
              {status === 'idle' ? '尚未上班' : status === 'breaking' ? '休息中' : '目前工時'}
            </span>
            <div className={`mt-6 px-6 py-2 backdrop-blur-md rounded-full border ${
              status === 'breaking' ? 'bg-amber-500/20 border-amber-500/40' : 'bg-white/10 border-white/20'
            }`}>
              <span className="font-headline font-bold text-lg">
                {status === 'idle' ? '待機' : status === 'breaking' ? '暫停' : '上班中'}
              </span>
            </div>
          </motion.div>
        </div>

        <div className="mt-8 flex flex-col gap-4 w-full">
          {status === 'idle' ? (
            <button 
              onClick={handleStart}
              className="w-full bg-primary text-white py-4 rounded-full font-headline font-bold flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg hover:bg-primary/90"
            >
              <Play size={20} fill="currentColor" />
              開始上班
            </button>
          ) : (
            <div className="flex gap-4 w-full">
              <button 
                onClick={handleClockOut}
                className="flex-1 bg-tertiary-container text-white py-4 rounded-full font-headline font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                <CheckCircle2 size={20} />
                下班打卡
              </button>
              <button 
                onClick={handleBreak}
                className={`flex-1 py-4 rounded-full font-headline font-bold flex items-center justify-center gap-2 active:scale-95 transition-all ${
                  status === 'breaking' 
                  ? 'bg-red-600 text-white shadow-inner' 
                  : 'bg-secondary-container text-on-secondary-container'
                }`}
              >
                <Coffee size={20} />
                {status === 'breaking' ? '結束休息' : '休息'}
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <div className="col-span-2 bg-white p-6 rounded-[2rem] space-y-4 shadow-sm">
          <div className="flex justify-between items-start">
            <span className="font-label text-xs font-bold uppercase tracking-wider text-secondary">本週總計</span>
            <TrendingUp size={20} className="text-primary" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-5xl font-extrabold text-primary">{user?.monthly_hours || 0}</span>
            <span className="font-body text-on-surface-variant">小時</span>
          </div>
          <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary h-full w-[85%] rounded-full"></div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex justify-between items-end">
          <h2 className="font-headline text-xl font-bold">最近紀錄</h2>
          <button 
            onClick={onViewAll}
            className="text-primary font-label text-xs font-bold uppercase tracking-wider hover:underline"
          >
            查看全部紀錄
          </button>
        </div>
        <div className="space-y-4">
          {recentRecords.length > 0 ? recentRecords.map((record) => {
            const dateObj = new Date(record.date);
            const checkInTime = new Date(record.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return (
              <div key={record.id} className="flex justify-between items-center group">
                <div className="flex gap-4 items-center">
                  <div className="w-12 h-12 rounded-2xl bg-surface-container-high flex items-center justify-center text-primary">
                    <Clock size={20} />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label text-sm font-bold">{dateObj.toLocaleDateString()}</span>
                    <span className="font-body text-xs text-on-surface-variant">{checkInTime} 上班</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-headline text-lg font-bold text-primary">{Math.floor(record.total_seconds / 3600)}h {Math.floor((record.total_seconds % 3600) / 60)}m</span>
                  <p className="font-label text-[10px] text-on-surface-variant uppercase tracking-tighter">總時數</p>
                </div>
              </div>
            );
          }) : (
            <div className="text-center text-secondary py-4 text-sm">尚無任何紀錄</div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {showConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConfirm(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-xs rounded-[2rem] p-8 relative z-10 shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={32} />
              </div>
              <h3 className="font-headline text-xl font-bold text-on-surface mb-2">確認下班？</h3>
              <p className="text-on-surface-variant text-sm mb-8">
                您確定要結束今天的打卡嗎？系統將會結算今日工時。
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmClockOut}
                  className="w-full bg-red-600 text-white py-3 rounded-full font-bold active:scale-95 transition-transform"
                >
                  確認結束
                </button>
                <button 
                  onClick={() => setShowConfirm(false)}
                  className="w-full bg-surface-container-low text-on-surface py-3 rounded-full font-bold active:scale-95 transition-transform"
                >
                  取消
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
