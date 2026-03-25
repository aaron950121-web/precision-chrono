import React, { useState } from 'react';
import { Calendar, Clock, FileText, Send, CheckCircle2, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Tab } from '../types';

interface LeaveApplicationProps {
  setActiveTab: (tab: Tab) => void;
}

export const LeaveApplication: React.FC<LeaveApplicationProps> = ({ setActiveTab }) => {
  const { user } = useAuth();
  const [leaveType, setLeaveType] = useState('特休 (Annual Leave)');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const leaveTypes = [
    '特休 (Annual Leave)',
    '事假 (Personal Leave)',
    '病假 (Sick Leave)',
    '補休 (Compensatory Leave)',
    '婚假 (Marriage Leave)',
    '產假 (Maternity Leave)'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !startDate || !endDate) return;
    setIsSubmitting(true);
    
    const { error } = await supabase
      .from('leave_records')
      .insert({
        user_id: user.id,
        type: leaveType,
        start_date: startDate,
        end_date: endDate,
        reason: reason,
        status: 'pending'
      });
      
    setIsSubmitting(false);

    if (!error) {
      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        setStartDate('');
        setEndDate('');
        setReason('');
        setActiveTab('schedule'); // Redirect to schedule to see the new request
      }, 2000);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 pt-8 pb-32">
      <header className="mb-8">
        <h1 className="font-headline text-3xl font-extrabold tracking-tight text-primary">申請請假</h1>
        <p className="text-on-surface-variant text-sm font-body">填寫以下資訊以提交您的請假申請</p>
      </header>

      <AnimatePresence mode="wait">
        {!isSubmitted ? (
          <motion.form 
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* Leave Type */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-secondary uppercase tracking-widest px-1 flex items-center gap-2">
                <FileText size={14} />
                假別類型
              </label>
              <div className="relative">
                <select 
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full bg-white border border-surface-container-high rounded-2xl px-5 py-4 appearance-none font-headline font-bold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                >
                  {leaveTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-secondary">
                  <ChevronDown size={20} />
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-secondary uppercase tracking-widest px-1 flex items-center gap-2">
                  <Calendar size={14} />
                  開始日期
                </label>
                <input 
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-white border border-surface-container-high rounded-2xl px-4 py-4 font-body text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-secondary uppercase tracking-widest px-1 flex items-center gap-2">
                  <Calendar size={14} />
                  結束日期
                </label>
                <input 
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-white border border-surface-container-high rounded-2xl px-4 py-4 font-body text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>

            {/* Reason */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-secondary uppercase tracking-widest px-1 flex items-center gap-2">
                <Clock size={14} />
                請假事由
              </label>
              <textarea 
                rows={4}
                placeholder="請輸入請假原因..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-white border border-surface-container-high rounded-2xl px-5 py-4 font-body text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
              />
            </div>

            {/* Submit Button */}
            <button 
              type="submit"
              disabled={isSubmitting}
              className={`w-full text-white py-5 rounded-full font-headline font-bold flex items-center justify-center gap-3 shadow-lg transition-all ${isSubmitting ? 'bg-primary/50' : 'bg-primary hover:bg-primary/90 active:scale-95'}`}
            >
              <Send size={20} />
              {isSubmitting ? '送出中...' : '提交申請'}
            </button>
          </motion.form>
        ) : (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2rem] p-12 text-center shadow-xl border border-surface-container"
          >
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 size={40} />
            </div>
            <h3 className="font-headline text-2xl font-bold text-on-surface mb-3">申請已提交！</h3>
            <p className="text-on-surface-variant mb-8">
              您的請假申請已成功送出，請靜候主管審核。您可以在「班表」頁面查看申請狀態。
            </p>
            <div className="inline-block px-6 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-bold">
              處理中...
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info Card */}
      <div className="mt-12 bg-surface-container-low p-6 rounded-[1.5rem] border border-surface-container-high/50">
        <h4 className="font-headline font-bold text-primary mb-2 flex items-center gap-2">
          <FileText size={16} />
          請假須知
        </h4>
        <ul className="text-xs text-on-surface-variant space-y-2 list-disc pl-4">
          <li>請假申請需於 3 天前提交（病假除外）。</li>
          <li>特休申請需視部門人力狀況進行核准。</li>
          <li>如需修改已提交的申請，請聯繫人力資源部門。</li>
        </ul>
      </div>
    </div>
  );
};
