import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, AlertCircle, Delete } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { useAuth } from '../contexts/AuthContext';

export const Login: React.FC = () => {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  const { login } = useAuth();

  const handleNumberClick = (num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
      setError(false);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError(false);
  };

  useEffect(() => {
    const attemptLogin = async () => {
      if (pin.length === 4) {
        const success = await login(pin);
        if (!success) {
          setError(true);
          setTimeout(() => setPin(''), 500);
        }
      }
    };
    attemptLogin();
  }, [pin, login]);

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center px-6 py-12">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Lock size={40} className="text-primary" />
        </div>
        <h1 className="font-headline text-3xl font-extrabold text-primary tracking-tighter mb-2">Precision Chrono</h1>
        <p className="text-on-surface-variant text-sm font-medium">請輸入四位數密碼以進入程式</p>
      </motion.div>

      <div className="flex gap-4 mb-12">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            animate={error ? { x: [0, -10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
              pin.length > i 
                ? 'bg-primary border-primary scale-125' 
                : error ? 'border-red-500' : 'border-outline-variant'
            }`}
          />
        ))}
      </div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-red-600 font-bold text-sm mb-8"
          >
            <AlertCircle size={16} />
            密碼錯誤，請再試一次
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-3 gap-6 w-full max-w-[280px]">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
          <button
            key={num}
            onClick={() => handleNumberClick(num)}
            className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center text-2xl font-headline font-bold text-on-surface active:bg-primary active:text-white transition-all"
          >
            {num}
          </button>
        ))}
        <div />
        <button
          onClick={() => handleNumberClick('0')}
          className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center text-2xl font-headline font-bold text-on-surface active:bg-primary active:text-white transition-all"
        >
          0
        </button>
        <button
          onClick={handleDelete}
          className="w-16 h-16 rounded-full flex items-center justify-center text-secondary active:text-primary transition-all"
        >
          <Delete size={24} />
        </button>
      </div>

      <div className="mt-16 flex items-center gap-2 text-outline text-xs font-bold tracking-widest uppercase">
        <ShieldCheck size={14} />
        Secure Access
      </div>
    </div>
  );
};
