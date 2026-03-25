import React, { useState, useEffect } from 'react';
import { Bell, Filter, BarChart3, CalendarCheck, History as HistoryIcon, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export const History: React.FC = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalHours: 0, days: 0, avgHours: 0 });

  useEffect(() => {
    if (!user) return;
    const fetchHistory = async () => {
      const { data, error } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });
        
      if (data && !error) {
        setRecords(data);
        
        let totalSeconds = 0;
        let days = 0;
        data.forEach(r => {
          if (r.total_seconds > 0) {
            totalSeconds += r.total_seconds;
            days++;
          }
        });
        
        setStats({
          totalHours: totalSeconds / 3600,
          days,
          avgHours: days > 0 ? (totalSeconds / 3600) / days : 0
        });
      }
    };
    fetchHistory();
  }, [user]);

  const formatShortDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
    const days = ['日','一','二','三','四','五','六'];
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    
    // Yesterdays
    now.setDate(now.getDate() - 1);
    const isYesterday = d.toDateString() === now.toDateString();

    return {
      month: months[d.getMonth()],
      day: d.getDate().toString().padStart(2, '0'),
      title: isToday ? '今天' : isYesterday ? '昨天' : `${d.getMonth() + 1}月${d.getDate()}日`,
      weekday: `星期${days[d.getDay()]}`,
      isToday
    };
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return '--:--';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="max-w-md mx-auto px-6 pt-8 pb-32">
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center overflow-hidden border-2 border-white">
            <img 
              className="w-full h-full object-cover" 
              src={user?.avatar_url || "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png"} 
              alt="Profile"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="font-headline font-extrabold text-primary tracking-tighter text-lg">Precision Chrono</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-200/50 transition-colors">
            <Filter size={20} className="text-primary" />
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-200/50 transition-colors">
            <Bell size={20} className="text-primary" />
          </button>
        </div>
      </header>

      <div className="mb-8">
        <div className="flex items-baseline justify-between mb-2">
          <h2 className="font-headline text-3xl font-extrabold tracking-tight text-primary">打卡紀錄</h2>
          <span className="text-sm font-label font-medium text-secondary">
            {new Date().getFullYear()}年{new Date().getMonth() + 1}月
          </span>
        </div>
        <p className="text-on-surface-variant text-sm font-body">您的出勤表現與工時統計</p>
      </div>

      <section className="grid grid-cols-2 gap-4 mb-10">
        <div className="col-span-2 bg-gradient-to-br from-primary to-primary-container p-6 rounded-[2rem] text-white shadow-lg overflow-hidden relative">
          <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 size={16} className="text-tertiary-fixed" />
              <span className="font-label text-xs font-semibold tracking-widest uppercase opacity-80">本月總結</span>
            </div>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-xs text-white/80 mb-1 font-label">累積工時</p>
                <div className="flex items-baseline gap-1">
                  <span className="font-headline text-4xl font-bold tracking-tighter">{stats.totalHours.toFixed(1)}</span>
                  <span className="text-sm opacity-80">小時</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/80 mb-1 font-label">平均日工時</p>
                <span className="font-headline text-2xl font-bold">{stats.avgHours.toFixed(1)}h</span>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-surface-container-low p-4 rounded-[1.5rem] flex flex-col justify-between h-28">
          <CalendarCheck size={24} className="text-tertiary" />
          <div>
            <p className="text-xs font-label text-secondary font-medium">出勤天數</p>
            <p className="font-headline text-xl font-bold text-on-surface">{stats.days} <span className="text-xs font-normal">天</span></p>
          </div>
        </div>
        <div className="bg-surface-container-low p-4 rounded-[1.5rem] flex flex-col justify-between h-28">
          <HistoryIcon size={24} className="text-error" />
          <div>
            <p className="text-xs font-label text-secondary font-medium">異常次數</p>
            <p className="font-headline text-xl font-bold text-on-surface">0 <span className="text-xs font-normal">次</span></p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-headline font-bold text-lg text-on-surface">最近紀錄</h3>
          <button className="text-primary text-xs font-bold flex items-center gap-1">
            查看全部 <ArrowRight size={14} />
          </button>
        </div>
        <div className="space-y-8">
          {records.length > 0 ? records.map((item, i) => {
            const dateInfo = formatShortDate(item.date);
            const totalH = Math.floor(item.total_seconds / 3600);
            const totalM = Math.floor((item.total_seconds % 3600) / 60);

            return (
              <div key={item.id} className={!dateInfo.isToday ? 'opacity-90' : ''}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-2xl flex flex-col items-center justify-center ${dateInfo.isToday ? 'bg-tertiary-fixed' : 'bg-surface-container-high'}`}>
                    <span className={`text-[10px] font-bold leading-none ${dateInfo.isToday ? 'text-on-tertiary-fixed-variant' : 'text-secondary'}`}>{dateInfo.month}</span>
                    <span className={`text-lg font-headline font-extrabold leading-none ${dateInfo.isToday ? 'text-on-tertiary-fixed' : 'text-on-surface'}`}>{dateInfo.day}</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-on-surface">{dateInfo.title}</p>
                    <p className="text-xs text-secondary font-medium font-label">{dateInfo.weekday}</p>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-[1.5rem] shadow-sm flex items-center justify-between border border-outline-variant/10">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed"></div>
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-secondary tracking-widest font-label">CHECK IN</span>
                        <span className="font-headline font-bold text-on-surface">{formatTime(item.check_in)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-secondary-fixed-dim"></div>
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-secondary tracking-widest font-label">CHECK OUT</span>
                        <span className="font-headline font-bold text-on-surface">{formatTime(item.check_out)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="bg-surface-container-low px-4 py-2 rounded-2xl">
                      <p className="text-[10px] font-bold text-secondary font-label uppercase mb-0.5">每日總計</p>
                      <p className="font-headline text-xl font-extrabold text-primary">{totalH}h {totalM}m</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          }) : (
            <div className="text-center text-secondary py-8 text-sm bg-white rounded-3xl">尚無任何打卡紀錄</div>
          )}
        </div>
      </section>
    </div>
  );
};
