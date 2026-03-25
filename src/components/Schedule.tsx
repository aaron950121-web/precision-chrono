import React, { useState, useEffect } from 'react';
import { Bell, Clock, MapPin, CheckCircle2, CircleEllipsis, Plus } from 'lucide-react';
import { Tab } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface ScheduleProps {
  setActiveTab: (tab: Tab) => void;
}

export const Schedule: React.FC<ScheduleProps> = ({ setActiveTab }) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState(2);
  const { user } = useAuth();
  const [leaveRecords, setLeaveRecords] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchLeaves = async () => {
      const { data, error } = await supabase
        .from('leave_records')
        .select('*')
        .eq('user_id', user.id)
        .order('start_date', { ascending: false });
        
      if (data && !error) {
        setLeaveRecords(data);
      }
    };
    fetchLeaves();
  }, [user]);

  const days = [
    { d: '21', weekday: '星期一', dot: true },
    { d: '22', weekday: '星期二', dot: true },
    { d: '23', weekday: '星期三', dot: true },
    { d: '24', weekday: '星期四', dot: true },
    { d: '25', weekday: '星期五', dot: true, tertiary: true },
    { d: '26', weekday: '星期六', muted: true },
    { d: '27', weekday: '星期日', muted: true },
  ];

  const selectedDay = days[selectedDayIndex];

  return (
    <div className="max-w-md mx-auto px-6 pt-8 pb-32">
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-secondary-container">
            <img 
              src={user?.avatar_url || "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png"} 
              alt="Profile"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-manrope font-extrabold text-primary tracking-tighter">Precision Chrono</span>
        </div>
        <h1 className="font-manrope font-bold text-lg tracking-tight text-primary absolute left-1/2 -translate-x-1/2">班表查看</h1>
        <button className="text-secondary hover:bg-surface-container-low transition-colors p-2 rounded-full">
          <Bell size={20} />
        </button>
      </header>

      <section className="mb-8">
        <div className="flex justify-between items-end mb-6">
          <div>
            <p className="font-label text-sm text-on-surface-variant font-medium mb-1">{new Date().getFullYear()}年 {new Date().getMonth() + 1}月</p>
            <h2 className="font-headline text-3xl font-extrabold tracking-tight text-primary">本週排班</h2>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
            <div key={day} className="text-center pb-2">
              <span className="font-label text-[10px] uppercase tracking-widest text-outline">{day}</span>
            </div>
          ))}
          {days.map((day, i) => {
            const isActive = selectedDayIndex === i;
            return (
              <button 
                key={i} 
                onClick={() => setSelectedDayIndex(i)}
                className={`aspect-square flex flex-col items-center justify-center rounded-xl transition-all ${
                  isActive 
                    ? 'bg-primary-container text-white ring-4 ring-primary/10 scale-110 shadow-lg' 
                    : day.tertiary 
                      ? 'bg-surface-container-low border-2 border-tertiary-fixed' 
                      : day.muted 
                        ? 'bg-surface-container opacity-50' 
                        : 'bg-surface-container-low'
                }`}
              >
                <span className={`font-headline font-bold ${isActive ? 'text-white' : day.muted ? 'text-outline' : 'text-on-surface'}`}>{day.d}</span>
                {day.dot && (
                  <div className={`w-1 h-1 rounded-full mt-1 ${isActive ? 'bg-white' : day.tertiary ? 'bg-tertiary' : 'bg-primary'}`}></div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="mb-8">
        <div className="bg-white rounded-[2rem] p-8 shadow-sm">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface">
                {selectedDayIndex === 2 ? '今日班次詳情' : `${selectedDay.d}日班次詳情`}
              </h3>
              <p className="font-label text-sm text-on-surface-variant">{new Date().getMonth() + 1}月{selectedDay.d}日 {selectedDay.weekday}</p>
            </div>
            {selectedDayIndex === 2 && (
              <span className="bg-tertiary-fixed text-on-tertiary-fixed-variant text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter">執行中</span>
            )}
          </div>
          <div className="space-y-6">
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center">
                <Clock size={24} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-label text-[10px] text-outline uppercase tracking-widest font-bold">工作時間</p>
                <p className="font-headline text-xl font-bold text-on-surface">09:00 — 18:00</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center">
                <MapPin size={24} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-label text-[10px] text-outline uppercase tracking-widest font-bold">工作地點</p>
                <p className="font-headline text-xl font-bold text-on-surface">台北總部 - 4F</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-12">
        <div className="flex justify-between items-center mb-4 px-2">
          <h3 className="font-headline text-lg font-bold text-on-surface">假別申請狀態</h3>
          <button 
            onClick={() => setActiveTab('leave')}
            className="flex items-center gap-1 text-primary font-bold text-sm hover:bg-primary/5 px-3 py-1 rounded-full transition-colors"
          >
            <Plus size={16} />
            新增申請
          </button>
        </div>
        <div className="space-y-3">
          {leaveRecords.length > 0 ? leaveRecords.map((record) => (
            <div key={record.id} className="bg-surface-container-low rounded-2xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-1 h-10 ${record.status === 'approved' ? 'bg-tertiary' : 'bg-secondary-fixed-dim'} rounded-full`}></div>
                <div>
                  <p className="font-headline font-bold text-on-surface">{record.type}</p>
                  <p className="font-label text-xs text-on-surface-variant">
                    {record.start_date === record.end_date 
                      ? record.start_date 
                      : `${record.start_date} — ${record.end_date}`}
                  </p>
                </div>
              </div>
              <div className={`flex items-center gap-1 ${record.status === 'approved' ? 'text-tertiary' : 'text-secondary'}`}>
                {record.status === 'approved' ? <CheckCircle2 size={16} /> : <CircleEllipsis size={16} />}
                <span className="font-label text-xs font-bold">
                  {record.status === 'approved' ? '已核准' : '審核中'}
                </span>
              </div>
            </div>
          )) : (
            <div className="text-center text-secondary py-4 text-sm bg-white rounded-3xl">尚無請假紀錄</div>
          )}
        </div>
      </section>
    </div>
  );
};
