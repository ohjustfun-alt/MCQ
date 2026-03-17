import React, { useState } from 'react';
import { User as UserIcon, Building2, Phone, LogIn, UserPlus, MessageCircle } from 'lucide-react';
import { User } from '../types';

interface AuthProps {
  onAuthSuccess: (user: User) => void;
  onClose: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess, onClose }) => {
  const [isLogin, setIsLogin] = useState(false);
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');

  const validateMobile = (num: string) => {
    return /^01[3-9]\d{8}$/.test(num);
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isLogin) {
      if (!name || !institution || !mobile) {
        setError('সবগুলো ঘর পূরণ করুন');
        return;
      }
      if (!validateMobile(mobile)) {
        setError('সঠিক মোবাইল নম্বর দিন (১১ ডিজিট)');
        return;
      }

      const users = JSON.parse(localStorage.getItem('users') || '[]');
      if (users.find((u: any) => u.mobile === mobile)) {
        setError('এই নম্বরটি ইতিমধ্যে নিবন্ধিত');
        return;
      }

      const newUser = { name, institution, mobile };
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      
      const loggedInUser: User = { ...newUser, isLoggedIn: true };
      localStorage.setItem('currentUser', JSON.stringify(loggedInUser));
      onAuthSuccess(loggedInUser);
    } else {
      if (!mobile) {
        setError('মোবাইল নম্বর দিন');
        return;
      }

      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const user = users.find((u: any) => u.mobile === mobile);

      if (user) {
        const loggedInUser: User = { ...user, isLoggedIn: true };
        localStorage.setItem('currentUser', JSON.stringify(loggedInUser));
        onAuthSuccess(loggedInUser);
      } else {
        setError('ব্যবহারকারী খুঁজে পাওয়া যায়নি। অনুগ্রহ করে নিবন্ধন করুন।');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto rounded-[2.5rem] shadow-2xl border-2 border-slate-100 relative">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all z-10"
        >
          <LogIn size={20} className="rotate-180" />
        </button>
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-brand-blue/10 text-brand-blue rounded-2xl flex items-center justify-center mx-auto mb-4">
              {isLogin ? <LogIn size={32} /> : <UserPlus size={32} />}
            </div>
            <h2 className="text-2xl font-black text-brand-blue">
              {isLogin ? 'লগইন করুন' : 'নিবন্ধন করুন'}
            </h2>
            <p className="text-slate-500 font-bold mt-1">
              {isLogin ? 'আপনার অ্যাকাউন্টে প্রবেশ করুন' : 'পরীক্ষায় অংশগ্রহণের জন্য নিবন্ধন করুন'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="flex items-center gap-2 text-brand-blue font-black mb-2 text-sm">
                    <UserIcon size={16} />
                    শিক্ষার্থীর নাম
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="আপনার নাম লিখুন"
                    className="w-full px-5 py-3 bg-slate-50 border-2 border-transparent focus:border-brand-red focus:bg-white rounded-xl outline-none font-bold transition-all"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-brand-blue font-black mb-2 text-sm">
                    <Building2 size={16} />
                    শিক্ষা প্রতিষ্ঠানের নাম
                  </label>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="স্কুল/কলেজ/কোচিং এর নাম"
                    className="w-full px-5 py-3 bg-slate-50 border-2 border-transparent focus:border-brand-red focus:bg-white rounded-xl outline-none font-bold transition-all"
                  />
                </div>
              </>
            )}
            <div>
              <label className="flex items-center gap-2 text-brand-blue font-black mb-2 text-sm">
                <Phone size={16} />
                মোবাইল নম্বর
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="০১৫xxxxxxxx"
                className="w-full px-5 py-3 bg-slate-50 border-2 border-transparent focus:border-brand-red focus:bg-white rounded-xl outline-none font-bold transition-all"
              />
            </div>

            {error && (
              <p className="text-brand-red text-sm font-bold text-center">{error}</p>
            )}

            <button
              type="submit"
              className="w-full py-4 bg-brand-blue text-white font-black rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-blue-100"
            >
              {isLogin ? 'লগইন' : 'নিবন্ধন সম্পন্ন করুন'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-brand-red font-bold hover:underline"
            >
              {isLogin ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন'}
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 pb-4">
            <a
              href="https://wa.me/8801581844681"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 bg-green-500 text-white font-black rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-100"
            >
              <MessageCircle size={20} />
              সাপোর্ট সেন্টার (এডমিন)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
