/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  GraduationCap, 
  Users, 
  Trophy, 
  Menu, 
  X, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  Star,
  ChevronRight,
  PlayCircle,
  FileText,
  Download,
  LayoutDashboard,
  BarChart3,
  HelpCircle,
  ShieldCheck,
  MessageSquare,
  Search,
  Filter,
  User as UserIcon,
  LogOut,
  MessageCircle,
  LayoutGrid,
  List
} from 'lucide-react';

import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { CourseExplorer } from './components/CourseExplorer';
import { Auth } from './components/Auth';
import { User } from './types';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const Logo = ({ className }: { className?: string }) => (
  <div className={cn("flex flex-col items-center justify-center select-none", className)}>
    <div className="flex items-baseline font-black text-3xl md:text-4xl tracking-tighter leading-none">
      <span className="text-brand-blue">M</span>
      <span className="text-brand-red">C</span>
      <span className="text-brand-blue">Q</span>
    </div>
    <div className="font-script text-brand-blue text-xl md:text-2xl -mt-3 md:-mt-4 lowercase leading-none">
      versity
    </div>
  </div>
);

const Navbar = ({ currentUser, onAuthClick, onMenuClick, onProfileClick, hidden }: { currentUser: User | null, onAuthClick: () => void, onMenuClick: () => void, onProfileClick: () => void, hidden?: boolean }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (hidden) return null;

  return (
    <nav className={cn(
      "fixed top-0 w-full z-50 transition-all duration-300 border-b",
      scrolled ? "bg-white/90 backdrop-blur-md border-slate-200 py-3 shadow-sm" : "bg-transparent border-transparent py-5"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <button onClick={() => window.location.href = '/'} className="flex items-center group">
            <Logo />
          </button>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-3">
                <button 
                  onClick={onProfileClick}
                  className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 hover:bg-slate-100 transition-all"
                >
                  <div className="w-8 h-8 bg-brand-blue/10 text-brand-blue rounded-lg flex items-center justify-center">
                    <UserIcon size={16} />
                  </div>
                  <span className="text-sm font-black text-brand-blue max-w-[100px] truncate">{currentUser.name}</span>
                </button>
                <button 
                  onClick={onMenuClick}
                  className="p-2 text-slate-600 hover:text-brand-red transition-colors"
                >
                  <Menu size={24} />
                </button>
              </div>
            ) : (
              <button 
                onClick={onAuthClick}
                className="px-4 md:px-6 py-2 md:py-2.5 bg-brand-blue text-white font-black text-sm md:text-base rounded-xl md:rounded-2xl hover:bg-slate-800 transition-all shadow-lg shadow-blue-100"
              >
                লগইন / রেজিস্ট্রেশন
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const SideMenu = ({ isOpen, onClose, onLogout, onNavigate }: { isOpen: boolean, onClose: () => void, onLogout: () => void, onNavigate: (target: string) => void }) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
        />
        <motion.div 
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed top-0 right-0 bottom-0 w-[280px] bg-white z-[70] shadow-2xl flex flex-col"
        >
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-xl font-black text-brand-blue">মেনু</h3>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-brand-red transition-colors">
              <X size={24} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {[
              { label: 'ক্লাসসমূহ', icon: BookOpen, target: 'explorer' },
              { label: 'MCQ প্র্যাকটিস', icon: List, target: 'explorer' },
              { label: 'PDF লাইব্রেরি', icon: FileText, target: 'pdf' },
              { label: 'মডেল টেস্ট', icon: Trophy, target: 'explorer' },
              { label: 'ড্যাশবোর্ড', icon: LayoutGrid, target: 'dashboard' },
              { label: 'Top Student', icon: Star, target: 'leaderboard' },
            ].map((item, i) => (
              <button 
                key={i}
                onClick={() => {
                  onNavigate(item.target);
                  onClose();
                }}
                className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-brand-red transition-all group"
              >
                <item.icon size={20} className="group-hover:scale-110 transition-transform" />
                <span className="font-bold">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="p-4 border-t border-slate-100">
            <button 
              onClick={onLogout}
              className="w-full flex items-center gap-4 p-4 rounded-2xl bg-red-50 text-brand-red hover:bg-brand-red hover:text-white transition-all font-black"
            >
              <LogOut size={20} />
              লগআউট
            </button>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

const WhatsAppButton = () => (
  <a 
    href="https://wa.me/8801581844681" 
    target="_blank" 
    rel="noopener noreferrer"
    className="fixed bottom-8 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-[#25D366] text-white font-black rounded-full shadow-2xl hover:scale-105 transition-transform"
  >
    <MessageCircle size={24} />
    <span className="hidden md:inline">সাপোর্ট সেন্টার (এডমিন)</span>
  </a>
);

const Hero = ({ onStartClick }: { onStartClick: (target: string) => void }) => {
  return (
    <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-32 overflow-hidden bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 border border-red-100 text-brand-red text-sm font-bold mb-8">
              <span className="flex h-2 w-2 rounded-full bg-brand-red animate-pulse" />
              ষষ্ঠ থেকে দ্বাদশ শ্রেণীর সেরা লার্নিং প্ল্যাটফর্ম
            </div>
            <h1 className="text-5xl lg:text-7xl font-black text-brand-blue leading-[1.15] mb-8">
              স্কুল ও বোর্ড পরীক্ষার <br />
              <span className="text-brand-red">সেরা প্রস্তুতি</span> এখন অনলাইনে
            </h1>
            <p className="text-xl text-slate-600 mb-10 max-w-xl leading-relaxed font-medium">
              অধ্যায়ভিত্তিক MCQ প্র্যাকটিস, PDF লেকচার শিট এবং পূর্ণাঙ্গ মডেল টেস্টের মাধ্যমে তোমার পড়াশোনাকে করো আরও সহজ ও কার্যকর।
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => onStartClick('explorer')}
                className="flex items-center justify-center gap-2 bg-brand-blue text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-2xl shadow-slate-300 group"
              >
                পড়া শুরু করো
                <ArrowRight className="group-hover:translate-x-1 transition-transform" size={22} />
              </button>
              <button 
                onClick={() => onStartClick('explorer')}
                className="flex items-center justify-center gap-2 bg-white text-slate-900 border-2 border-slate-100 px-10 py-5 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all"
              >
                MCQ প্র্যাকটিস
              </button>
            </div>
            
            <div className="mt-12 grid grid-cols-3 gap-6">
              {[
                { label: 'শিক্ষার্থী', val: '৫০,০০০+' },
                { label: 'MCQ প্রশ্ন', val: '১,০০,০০০+' },
                { label: 'PDF নোটস', val: '৫,০০০+' },
              ].map((item, i) => (
                <div key={i}>
                  <div className="text-2xl font-black text-brand-blue">{item.val}</div>
                  <div className="text-sm font-bold text-slate-500">{item.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10 bg-white p-5 rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
              <div className="relative">
                <img 
                  src="https://picsum.photos/seed/student-study-phone/1000/800" 
                  alt="Student studying with mobile" 
                  className="rounded-[2.5rem] w-full object-cover aspect-[4/3] max-h-[500px] bg-slate-100"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-4 left-4 right-4 md:bottom-6 md:left-6 md:right-6 bg-brand-blue/80 backdrop-blur-md p-3 md:p-4 rounded-xl md:rounded-2xl border border-white/20 shadow-xl">
                  <p className="text-white font-black text-center text-sm sm:text-base md:text-xl leading-relaxed">
                    অনলাইনে পড়েও ভালো রেজাল্ট করা যায়
                  </p>
                </div>
              </div>
              <div className="absolute -bottom-8 -right-8 bg-white p-6 rounded-3xl shadow-2xl border border-slate-100 animate-float">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 p-3 rounded-2xl">
                    <CheckCircle2 className="text-green-600" size={28} />
                  </div>
                  <div>
                    <div className="text-sm text-slate-500 font-bold">সফলতা</div>
                    <div className="text-2xl font-black text-brand-blue">৯৮% নিশ্চিত</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Features = () => {
  const features = [
    { title: 'অধ্যায়ভিত্তিক MCQ', desc: 'প্রতিটি অধ্যায়ের গুরুত্বপূর্ণ প্রশ্ন নিয়ে সাজানো প্র্যাকটিস সেট।', icon: <FileText className="text-brand-blue" /> },
    { title: 'স্মার্ট রেজাল্ট', desc: 'পরীক্ষা শেষেই ইনস্ট্যান্ট রেজাল্ট এবং ভুল উত্তরের সঠিক ব্যাখ্যা।', icon: <BarChart3 className="text-brand-red" /> },
    { title: 'PDF ডাউনলোড', desc: 'লেকচার শিট, সাজেশন এবং বোর্ড প্রশ্ন ডাউনলোড করার সুবিধা।', icon: <Download className="text-brand-blue" /> },
    { title: 'টাইমার এক্সাম', desc: 'আসল পরীক্ষার অনুভূতি পেতে টাইমার সেট করে মডেল টেস্ট।', icon: <Clock className="text-brand-red" /> },
    { title: 'প্রগ্রেস ট্র্যাকিং', desc: 'তোমার পড়াশোনার অগ্রগতি গ্রাফের মাধ্যমে দেখার সুযোগ।', icon: <LayoutDashboard className="text-brand-blue" /> },
    { title: 'দুর্বল বিষয় শনাক্ত', desc: 'কোন বিষয়ে তুমি পিছিয়ে আছো তা স্বয়ংক্রিয়ভাবে শনাক্তকরণ।', icon: <HelpCircle className="text-brand-red" /> },
  ];

  return (
    <section className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-brand-blue mb-4">আমাদের বিশেষ ফিচারসমূহ</h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto font-medium">
            আধুনিক প্রযুক্তির মাধ্যমে তোমার পড়াশোনাকে আরও সহজ করতে আমরা নিয়ে এসেছি অনন্য সব ফিচার।
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all"
            >
              <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mb-6">
                {f.icon}
              </div>
              <h3 className="text-xl font-black text-brand-blue mb-4">{f.title}</h3>
              <p className="text-slate-600 leading-relaxed font-medium">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const TrustSection = () => {
  return (
    <section className="py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-brand-blue rounded-[3.5rem] p-12 lg:p-24 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-slate-800/20 skew-x-12 translate-x-1/4" />
          <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-bold mb-8">
                <ShieldCheck size={18} />
                অভিভাবক ও শিক্ষকদের ভরসা
              </div>
              <h2 className="text-4xl lg:text-5xl font-black text-white mb-8 leading-tight">
                কেন MCQ Varsity শিক্ষার্থীদের <br /> প্রথম পছন্দ?
              </h2>
              <div className="space-y-6">
                {[
                  'সুসংগঠিত একাডেমিক কন্টেন্ট ও সিলেবাস',
                  'পরীক্ষা-কেন্দ্রিক প্র্যাকটিস ও মডেল টেস্ট',
                  'সহজেই পড়াশোনার অগ্রগতি যাচাই করার সুবিধা',
                  'বাসায় বসে কোচিং-এর মতো পূর্ণাঙ্গ প্রস্তুতি'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 text-white/90 font-bold text-lg">
                    <div className="w-6 h-6 rounded-full bg-brand-red flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 size={14} className="text-white" />
                    </div>
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-10 rounded-[3rem]">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 rounded-full bg-brand-red flex items-center justify-center text-white text-2xl font-black">
                    A+
                  </div>
                  <div>
                    <div className="text-white font-black text-xl">সেরা ফলাফল</div>
                    <div className="text-white/60 font-bold">বোর্ড পরীক্ষায় সাফল্য</div>
                  </div>
                </div>
                <p className="text-white/80 text-lg leading-relaxed font-medium italic mb-8">
                  "MCQ Varsity-র মডেল টেস্টগুলো আমার মেয়ের SSC প্রস্তুতিতে অনেক সাহায্য করেছে। বিশেষ করে ভুল উত্তরের ব্যাখ্যাগুলো খুবই কার্যকর।"
                </p>
                <div className="flex items-center gap-4">
                  <img src="https://picsum.photos/seed/parent/100/100" className="w-12 h-12 rounded-full border-2 border-white/20" referrerPolicy="no-referrer" />
                  <div>
                    <div className="text-white font-bold">আরিফ আহমেদ</div>
                    <div className="text-white/50 text-sm font-bold">অভিভাবক</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const FAQ = () => {
  const faqs = [
    { q: 'কিভাবে পড়া শুরু করবো?', a: 'প্রথমে তোমার শ্রেণী নির্বাচন করো, তারপর বিষয় এবং অধ্যায় নির্বাচন করে পড়া শুরু করতে পারো।' },
    { q: 'PDF নোটস কি ডাউনলোড করা যাবে?', a: 'হ্যাঁ, প্রতিটি অধ্যায়ের লেকচার শিট এবং নোটস সহজেই ডাউনলোড করা যাবে।' },
    { q: 'মডেল টেস্টে কি সময় নির্ধারণ করা থাকে?', a: 'হ্যাঁ, আসল পরীক্ষার অভিজ্ঞতা দিতে প্রতিটি মডেল টেস্টে নির্দিষ্ট সময় বা টাইমার থাকে।' },
    { q: 'এটি কি মোবাইলে ব্যবহার করা যাবে?', a: 'অবশ্যই! আমাদের প্ল্যাটফর্মটি সম্পূর্ণ মোবাইল-ফ্রেন্ডলি এবং যেকোনো ডিভাইসে ব্যবহারযোগ্য।' },
    { q: 'কোন কোন শ্রেণীর জন্য কন্টেন্ট আছে?', a: 'বর্তমানে ষষ্ঠ থেকে দ্বাদশ শ্রেণী পর্যন্ত সকল বিষয়ের কন্টেন্ট আমাদের এখানে পাওয়া যাবে।' },
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-24 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-brand-blue mb-4">সাধারণ কিছু জিজ্ঞাসা</h2>
          <p className="text-slate-600 font-medium">তোমার মনে থাকা সাধারণ কিছু প্রশ্নের উত্তর এখানে খুঁজে পাবে।</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="border border-slate-100 rounded-3xl overflow-hidden transition-all">
              <button 
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-6 text-left bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <span className="text-lg font-bold text-brand-blue">{faq.q}</span>
                <ChevronRight className={cn("transition-transform", openIndex === i ? "rotate-90" : "")} />
              </button>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-white"
                  >
                    <div className="p-6 text-slate-600 font-medium leading-relaxed border-t border-slate-100">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-brand-blue text-slate-400 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-4 gap-16 mb-20">
          <div className="col-span-2">
            <Logo className="mb-8 items-start" />
            <p className="text-lg max-w-md mb-10 leading-relaxed font-medium">
              MCQ Varsity বাংলাদেশের শিক্ষার্থীদের জন্য একটি আধুনিক ও কার্যকর লার্নিং প্ল্যাটফর্ম। আমাদের লক্ষ্য প্রতিটি শিক্ষার্থীর পড়াশোনাকে সহজ ও আনন্দদায়ক করা।
            </p>
            <div className="flex gap-4">
              {['FB', 'TW', 'IG', 'LN'].map((s) => (
                <div key={s} className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-brand-red hover:text-white transition-all cursor-pointer font-black">
                  {s}
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-white font-black mb-8 uppercase tracking-widest text-sm">কুইক লিঙ্কস</h4>
            <ul className="space-y-5 font-bold">
              <li><a href="#" className="hover:text-white transition-colors">সকল ক্লাস</a></li>
              <li><a href="#" className="hover:text-white transition-colors">PDF লাইব্রেরি</a></li>
              <li><a href="#" className="hover:text-white transition-colors">MCQ প্র্যাকটিস</a></li>
              <li><a href="#" className="hover:text-white transition-colors">মডেল টেস্ট</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-black mb-8 uppercase tracking-widest text-sm">যোগাযোগ</h4>
            <ul className="space-y-5 font-bold">
              <li className="flex items-center gap-3"><MessageSquare size={18} /> support@mcqvarsity.com</li>
              <li className="flex items-center gap-3"><Users size={18} /> টিচার প্যানেল</li>
              <li className="flex items-center gap-3"><HelpCircle size={18} /> হেল্প সেন্টার</li>
            </ul>
          </div>
        </div>
        
        <div className="pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 text-sm font-bold">
          <p>© ২০২৬ MCQ Varsity. সর্বস্বত্ব সংরক্ষিত।</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white transition-colors">প্রাইভেসি পলিসি</a>
            <a href="#" className="hover:text-white transition-colors">টার্মস অফ সার্ভিস</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  const [isExplorerActive, setIsExplorerActive] = useState(false);
  const [activeView, setActiveView] = useState<string>('explorer');
  const [hideNavbar, setHideNavbar] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    setIsMenuOpen(false);
    window.location.reload();
  };

  const handleNavigate = (target: string) => {
    setIsMenuOpen(false);
    setActiveView(target);
    setIsExplorerActive(true);
    
    // Ensure we scroll to the explorer section when navigating
    setTimeout(() => {
      document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-red-100 selection:text-brand-red">
      <Navbar 
        currentUser={currentUser} 
        onAuthClick={() => setShowAuthModal(true)} 
        onMenuClick={() => setIsMenuOpen(true)}
        onProfileClick={() => handleNavigate('profile')}
        hidden={hideNavbar}
      />
      
      <SideMenu 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
        onLogout={handleLogout}
        onNavigate={handleNavigate}
      />

      <WhatsAppButton />

      {showAuthModal && (
        <Auth 
          onAuthSuccess={(user) => {
            setCurrentUser(user);
            setShowAuthModal(false);
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      <main className="pt-20 md:pt-24 min-h-screen flex flex-col pb-20">
        {!isExplorerActive && <Hero onStartClick={handleNavigate} />}
        <section id="explorer" className={cn("flex-1", isExplorerActive ? "py-4 md:py-8" : "py-16 md:py-24 bg-white border-b border-slate-100")}>
          <CourseExplorer 
            onActiveChange={setIsExplorerActive} 
            initialView={activeView}
            onScrollChange={setHideNavbar}
            currentUser={currentUser}
            onLogout={handleLogout}
            onAuthSuccess={(user) => setCurrentUser(user)}
          />
        </section>
        
        {!isExplorerActive && (
          <>
            <Features />
            <TrustSection />
            
            {/* Quick Search / Filter Section */}
            <section className="py-24 bg-slate-50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-[3rem] p-10 lg:p-16 shadow-xl border border-slate-100">
                  <div className="grid lg:grid-cols-3 gap-12 items-center">
                    <div className="lg:col-span-1">
                      <h3 className="text-3xl font-black text-brand-blue mb-4">দ্রুত খুঁজে নাও</h3>
                      <p className="text-slate-500 font-bold">শ্রেণী, বিষয় বা অধ্যায় অনুযায়ী সার্চ করো।</p>
                    </div>
                    <div className="lg:col-span-2 flex flex-col sm:flex-row gap-4">
                      <div className="flex-1 relative">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input 
                          type="text" 
                          placeholder="অধ্যায় বা বিষয়ের নাম..." 
                          className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-transparent focus:border-brand-red focus:bg-white rounded-2xl outline-none font-bold transition-all"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleNavigate('explorer');
                              document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
                            }
                          }}
                        />
                      </div>
                      <button 
                        onClick={() => {
                          handleNavigate('explorer');
                          document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="bg-brand-red text-white px-10 py-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 transition-all shadow-lg shadow-red-200"
                      >
                        <Filter size={20} />
                        ফিল্টার করো
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <FAQ />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
