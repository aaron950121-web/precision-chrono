import React from 'react';
import { Bell, Edit2, User, BellRing, ShieldCheck, Info, LogOut, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Profile: React.FC = () => {
  const { user, logout } = useAuth();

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
        <button className="p-2 rounded-full hover:bg-surface-container-low transition-colors text-secondary">
          <Bell size={20} />
        </button>
      </header>

      <section className="mb-10 text-left">
        <div className="relative inline-block mb-6">
          <div className="w-24 h-24 rounded-[2rem] overflow-hidden bg-surface-container-highest ring-4 ring-surface-container-low shadow-sm">
            <img 
              src={user?.avatar_url || "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png"} 
              alt="User Photo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -bottom-1 -right-1 bg-primary text-white p-1.5 rounded-full border-4 border-surface shadow-md">
            <Edit2 size={14} />
          </div>
        </div>
        <h2 className="font-manrope text-3xl font-extrabold tracking-tight text-on-surface mb-1">{user?.name || '無名氏'}</h2>
        <p className="text-on-surface-variant font-medium tracking-wide flex items-center gap-2">
          {user?.role || '員工'} <span className="w-1 h-1 bg-outline-variant rounded-full"></span> {user?.department || '未分配部門'}
        </p>
      </section>

      <div className="grid grid-cols-2 gap-4 mb-10">
        <div className="bg-white p-5 rounded-[1.5rem] shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-semibold text-secondary uppercase tracking-widest">本月工時</span>
          <span className="font-manrope text-2xl font-bold text-primary mt-2">{user?.monthly_hours || 0}<small className="text-sm font-medium ml-1">hr</small></span>
        </div>
        <div className="bg-white p-5 rounded-[1.5rem] shadow-sm flex flex-col justify-between border-l-4 border-tertiary-fixed">
          <span className="text-[10px] font-semibold text-secondary uppercase tracking-widest">準時率</span>
          <span className="font-manrope text-2xl font-bold text-tertiary mt-2">{user?.punctuality || 100}%</span>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-[11px] font-bold text-outline uppercase tracking-[0.2em] px-2 mb-4">帳戶與設定</h3>
        <nav className="space-y-1">
          {[
            { label: '個人基本資料', icon: <User size={20} /> },
            { label: '通知設定', icon: <BellRing size={20} /> },
            { label: '公司規章與政策', icon: <ShieldCheck size={20} /> },
            { label: '說明與支援', icon: <Info size={20} /> },
          ].map((item, i) => (
            <a key={i} className="group flex items-center justify-between p-4 rounded-xl hover:bg-surface-container-low transition-all duration-200" href="#">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary-container/30 text-primary">
                  {item.icon}
                </div>
                <span className="font-semibold text-on-surface">{item.label}</span>
              </div>
              <ChevronRight size={20} className="text-outline-variant group-hover:translate-x-1 transition-transform" />
            </a>
          ))}
          <button 
            onClick={logout}
            className="w-full text-left group flex items-center justify-between p-4 rounded-xl hover:bg-error-container/10 transition-all duration-200 mt-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-error-container/20 text-error">
                <LogOut size={20} />
              </div>
              <span className="font-semibold text-error">登出帳號</span>
            </div>
          </button>
        </nav>
      </div>

      <div className="mt-12 text-center">
        <div className="inline-block px-4 py-1.5 rounded-full bg-surface-container-low border border-outline-variant/10">
          <p className="text-[11px] font-bold text-outline tracking-widest uppercase">Version 2.4.0 (Build 882)</p>
        </div>
        <p className="mt-4 text-[12px] text-on-surface-variant/60 font-medium">© 2024 Precision Chronography. All rights reserved.</p>
      </div>
    </div>
  );
};
