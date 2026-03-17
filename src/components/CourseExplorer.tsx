import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  BookOpen, 
  ArrowLeft, 
  LayoutGrid, 
  List,
  GraduationCap,
  Users,
  Book,
  Layers,
  Trophy,
  PlayCircle,
  Eye,
  User as UserIcon,
  Hash,
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  HelpCircle,
  FileText,
  Star,
  LogOut,
  LogIn,
  MessageCircle,
  Lock
} from 'lucide-react';
import { curriculum, ClassLevel, Group, Subject, Section } from '../data/curriculum';
import { chemistryChapter1Questions, chemistryChapter2Questions, chemistrySpecialQuestions, finalExamThreeQuestions } from '../data/chemistryQuestions';
import { User, ExamResult, Question } from '../types';
import { Auth } from './Auth';
import { Leaderboard } from './Leaderboard';
import { cn } from '../lib/utils';

type ViewState = 'explorer' | 'exam-selection' | 'exam-setup' | 'live-exam' | 'results' | 'view-questions' | 'leaderboard' | 'profile' | 'pdf' | 'dashboard';

type ExamType = 'exam-one' | 'special-exam-two' | 'final-exam-three';

export const CourseExplorer = ({ 
  onActiveChange, 
  initialView, 
  onScrollChange,
  currentUser,
  onLogout,
  onAuthSuccess
}: { 
  onActiveChange?: (active: boolean) => void, 
  initialView?: string, 
  onScrollChange?: (scrolled: boolean) => void,
  currentUser: User | null,
  onLogout: () => void,
  onAuthSuccess: (user: User) => void
}) => {
  const [selectedClass, setSelectedClass] = useState<ClassLevel | null>(null);
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<any | null>(null);
  const [viewState, setViewState] = useState<ViewState>('explorer');
  const [selectedExamType, setSelectedExamType] = useState<ExamType | null>(null);

  useEffect(() => {
    if (initialView) {
      setViewState(initialView as ViewState);
    }
  }, [initialView]);

  useEffect(() => {
    if (currentUser) {
      setStudentName(currentUser.name);
    }
  }, [currentUser]);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [guestExamUsed, setGuestExamUsed] = useState(() => {
    return localStorage.getItem('guestExamUsed') === 'true';
  });

  // Exam Setup State
  const [studentName, setStudentName] = useState(currentUser?.name || '');
  const [questionCount, setQuestionCount] = useState(20);
  const [timerDuration, setTimerDuration] = useState(20);
  const [negativeMarking, setNegativeMarking] = useState(0.00);

  // Live Exam State
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isExamFinished, setIsExamFinished] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showConfirmExit, setShowConfirmExit] = useState(false);
  const [setupError, setSetupError] = useState('');
  const [showFloatingBack, setShowFloatingBack] = useState(true);
  const lastScrollY = React.useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Floating back button logic
      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setShowFloatingBack(false);
      } else {
        setShowFloatingBack(true);
      }
      lastScrollY.current = currentScrollY;

      // Live exam scroll logic
      if (viewState === 'live-exam') {
        const scrolled = currentScrollY > 100;
        setIsScrolled(scrolled);
        onScrollChange?.(scrolled);
      } else {
        setIsScrolled(false);
        onScrollChange?.(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [viewState, onScrollChange]);

  // Scroll to top of explorer on selection change

  useEffect(() => {
    const isActive = !!(selectedClass || selectedSection || selectedGroup || selectedSubject || viewState !== 'explorer');
    // Only call onActiveChange if it's actually changing to avoid unnecessary re-renders
    onActiveChange?.(isActive);
  }, [selectedClass, selectedSection, selectedGroup, selectedSubject, viewState, onActiveChange]);

  // Scroll to top of explorer on selection change
  useEffect(() => {
    if (selectedClass || selectedSection || selectedGroup || selectedSubject || viewState !== 'explorer') {
      const explorer = document.getElementById('explorer');
      if (explorer) {
        const timer = setTimeout(() => {
          explorer.scrollIntoView({ behavior: 'smooth' });
        }, 100);
        return () => clearTimeout(timer);
      }
    }
  }, [selectedClass, selectedSection, selectedGroup, selectedSubject, viewState]);

  // Timer Effect
  useEffect(() => {
    if (viewState === 'live-exam' && timeLeft > 0 && !isExamFinished) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            finishExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [viewState, timeLeft, isExamFinished]);

  const resetAll = () => {
    setSelectedClass(null);
    setSelectedSection(null);
    setSelectedGroup(null);
    setSelectedSubject(null);
    setSelectedChapter(null);
    setViewState('explorer');
  };

  const goBack = () => {
    if (viewState !== 'explorer') {
      if (viewState === 'results' || viewState === 'view-questions') {
        setViewState('exam-selection');
      } else if (viewState === 'live-exam') {
        setShowConfirmExit(true);
      } else {
        setViewState('explorer');
        setSelectedChapter(null);
      }
      return;
    }

    if (selectedSubject) {
      setSelectedSubject(null);
    } else if (selectedGroup) {
      setSelectedGroup(null);
    } else if (selectedSection) {
      setSelectedSection(null);
    } else if (selectedClass) {
      setSelectedClass(null);
    }
  };

  const handleClassSelect = (cls: ClassLevel) => {
    if (!currentUser && guestExamUsed) {
      setShowAuthModal(true);
      return;
    }
    setSelectedClass(cls);
    setSelectedSection(null);
    setSelectedGroup(null);
    setSelectedSubject(null);
  };

  const handleSectionSelect = (section: Section) => {
    setSelectedSection(section);
    setSelectedGroup(null);
    setSelectedSubject(null);
  };

  const handleGroupSelect = (group: Group) => {
    setSelectedGroup(group);
    setSelectedSubject(null);
  };

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject);
  };

  const isChapterUnlocked = (chapter: any) => {
    if (!selectedSubject) return false;
    
    // Only Chemistry has unlocked chapters for now
    if (selectedSubject.name !== 'রসায়ন') return false;
    
    const chapterTitle = typeof chapter === 'string' ? chapter : chapter.chapter;
    
    // Unlock all chapters for Chemistry for now
    return selectedSubject.name === 'রসায়ন';
  };

  const handleChapterSelect = (chapter: any) => {
    if (!isChapterUnlocked(chapter)) {
      return;
    }
    
    const questions = getQuestionsForExam();
    if (questions.length === 0) {
      alert('এই অধ্যায়ের প্রশ্ন শীঘ্রই যোগ করা হবে।');
      return;
    }
    
    setSelectedChapter(chapter);
    setViewState('exam-selection');
  };

  const startExamSetup = (type: ExamType) => {
    setSelectedExamType(type);
    setViewState('exam-setup');
  };

  const getQuestionsForExam = () => {
    if (selectedExamType === 'special-exam-two') {
      return chemistrySpecialQuestions;
    }
    if (selectedExamType === 'final-exam-three') {
      return finalExamThreeQuestions;
    }
    
    // Chapter based questions
    const chapterTitle = typeof selectedChapter === 'string' ? selectedChapter : selectedChapter?.chapter;
    if (chapterTitle === 'দ্বিতীয়' || (typeof chapterTitle === 'string' && chapterTitle.includes('২'))) {
      return chemistryChapter2Questions;
    }
    
    return chemistryChapter1Questions;
  };

  const startExam = () => {
    if (!studentName.trim()) {
      setSetupError('অনুগ্রহ করে আপনার নাম লিখুন');
      return;
    }
    setSetupError('');

    const questions = getQuestionsForExam();
    // Shuffle and pick questions
    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length));
    
    setExamQuestions(selected);
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setTimeLeft(timerDuration * 60);
    setIsExamFinished(false);
    setViewState('live-exam');
  };

  const finishExam = () => {
    const results = calculateResults();
    const newResult: ExamResult = {
      id: Math.random().toString(36).substr(2, 9),
      studentName: studentName,
      institutionName: currentUser?.institution || 'N/A',
      className: selectedClass?.name || 'N/A',
      examName: selectedExamType === 'special-exam-two' ? 'Special Exam Two' : 
                selectedExamType === 'final-exam-three' ? 'Final Exam Theory' : 'Exam One',
      score: results.score,
      correct: results.correct,
      wrong: results.wrong,
      unanswered: results.unanswered,
      totalQuestions: examQuestions.length,
      timeTaken: (timerDuration * 60) - timeLeft,
      timestamp: Date.now(),
      date: new Date().toLocaleDateString('bn-BD')
    };

    const allResults = JSON.parse(localStorage.getItem('allResults') || '[]');
    allResults.push(newResult);
    localStorage.setItem('allResults', JSON.stringify(allResults));

    if (!currentUser) {
      setGuestExamUsed(true);
      localStorage.setItem('guestExamUsed', 'true');
    }

    setIsExamFinished(true);
    setViewState('results');
  };

  const handleLogout = () => {
    onLogout();
    setStudentName('');
    resetAll();
  };

  const handleAnswerSelect = (questionId: number, optionIndex: number) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const calculateResults = () => {
    let correct = 0;
    let wrong = 0;
    let attempted = Object.keys(userAnswers).length;

    examQuestions.forEach(q => {
      if (userAnswers[q.id] !== undefined) {
        if (userAnswers[q.id] === q.correctAnswer) {
          correct++;
        } else {
          wrong++;
        }
      }
    });

    const score = correct - (wrong * negativeMarking);
    return {
      correct,
      wrong,
      attempted,
      unanswered: examQuestions.length - attempted,
      score: Number(Math.max(0, score).toFixed(2))
    };
  };

  const currentSubjects = selectedGroup 
    ? selectedGroup.subjects 
    : selectedSection?.subjects 
    ? selectedSection.subjects
    : selectedClass?.subjects || [];

  const isActive = !!(selectedClass || selectedSection || selectedGroup || selectedSubject);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={cn("w-full max-w-7xl mx-auto px-4 pb-48 md:pb-64 pt-4 md:pt-8 relative")}>
      <AnimatePresence>
        {showFloatingBack && (selectedClass || selectedSection || selectedGroup || selectedSubject || viewState !== 'explorer') && (
          <motion.button 
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 20 }}
            onClick={goBack}
            className="fixed top-24 md:top-28 right-4 md:right-8 z-[55] w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-white/90 backdrop-blur-md border border-slate-200 text-brand-blue rounded-full shadow-xl hover:bg-brand-red hover:text-white transition-all group"
            title="পিছনে"
          >
            <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>

      {showAuthModal && (
        <Auth 
          onAuthSuccess={(user) => {
            onAuthSuccess(user);
            setStudentName(user.name);
            setShowAuthModal(false);
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      <AnimatePresence mode="wait">
        {viewState === 'explorer' && (
          <motion.div key="explorer-main">
            {!selectedClass && (
              <>
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
                  <div className="flex items-center gap-4">
                    {currentUser ? (
                      <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border-2 border-slate-100 shadow-sm">
                        <div className="w-10 h-10 bg-brand-blue/10 text-brand-blue rounded-xl flex items-center justify-center">
                          <UserIcon size={20} />
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase">শিক্ষার্থী</div>
                          <div className="text-sm font-black text-brand-blue">{currentUser.name}</div>
                        </div>
                        <button 
                          onClick={handleLogout}
                          className="ml-2 p-2 text-slate-400 hover:text-brand-red transition-colors"
                          title="লগআউট"
                        >
                          <LogOut size={18} />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setShowAuthModal(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-brand-blue text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-lg shadow-blue-100"
                      >
                        <LogIn size={18} />
                        লগইন / নিবন্ধন
                      </button>
                    )}
                  </div>

                  <button 
                    onClick={() => setViewState('leaderboard')}
                    className="flex items-center gap-2 px-6 py-3 bg-brand-red text-white font-black rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                  >
                    <Trophy size={18} />
                    টপ স্টুডেন্ট
                  </button>
                </div>

                <motion.div 
                  key="classes"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                >
                  {curriculum.map((cls) => (
                    <button
                      key={cls.id}
                      onClick={() => handleClassSelect(cls)}
                      className="group relative bg-white p-8 rounded-[2.5rem] border-2 border-slate-100 hover:border-brand-red hover:shadow-2xl transition-all text-center overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full -mr-12 -mt-12 group-hover:bg-red-50 transition-colors" />
                      <div className="relative z-10">
                        <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6 group-hover:scale-110 group-hover:bg-white transition-all shadow-sm">
                          {parseInt(cls.id) < 11 ? "📖" : "🎓"}
                        </div>
                        <h3 className="text-xl font-black text-brand-blue mb-2">{cls.name}</h3>
                        <p className="text-slate-400 font-bold text-sm">পড়া শুরু করো</p>
                      </div>
                    </button>
                  ))}
                </motion.div>
              </>
            )}

            {selectedClass && !selectedSection && selectedClass.sections && (
              <motion.div 
                key="sections"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                {selectedClass.sections.map((section) => (
                  <button
                    key={section.name}
                    onClick={() => handleSectionSelect(section)}
                    className="group bg-white p-10 rounded-[3rem] border-2 border-slate-100 hover:border-brand-red hover:shadow-2xl transition-all text-center"
                  >
                    <div className="w-20 h-20 bg-brand-blue/5 rounded-3xl flex items-center justify-center text-brand-blue mx-auto mb-8 group-hover:bg-brand-red group-hover:text-white transition-all">
                      {section.name === "সাধারণ বিষয়সমূহ" ? <BookOpen size={40} /> : <Layers size={40} />}
                    </div>
                    <h3 className="text-2xl font-black text-brand-blue mb-4">{section.name}</h3>
                    <p className="text-slate-500 font-medium mb-6">সকল বিষয় ও অধ্যায়সমূহ</p>
                    <div className="inline-flex items-center gap-2 text-brand-red font-bold">
                      প্রবেশ করো <ChevronRight size={18} />
                    </div>
                  </button>
                ))}
              </motion.div>
            )}

            {selectedClass && !selectedGroup && selectedClass.groups && (
              <motion.div 
                key="groups"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-8"
              >
                {selectedClass.groups.map((group) => (
                  <button
                    key={group.name}
                    onClick={() => handleGroupSelect(group)}
                    className="group bg-white p-10 rounded-[3rem] border-2 border-slate-100 hover:border-brand-red hover:shadow-2xl transition-all text-center"
                  >
                    <div className="w-20 h-20 bg-brand-blue/5 rounded-3xl flex items-center justify-center text-brand-blue mx-auto mb-8 group-hover:bg-brand-red group-hover:text-white transition-all">
                      {group.name === "বিজ্ঞান" ? <BookOpen size={40} /> : 
                       group.name === "ব্যবসায় শিক্ষা" ? <Users size={40} /> : <GraduationCap size={40} />}
                    </div>
                    <h3 className="text-2xl font-black text-brand-blue mb-4">{group.name}</h3>
                    <p className="text-slate-500 font-medium mb-6">সকল বিষয় ও অধ্যায়সমূহ</p>
                    <div className="inline-flex items-center gap-2 text-brand-red font-bold">
                      প্রবেশ করো <ChevronRight size={18} />
                    </div>
                  </button>
                ))}
              </motion.div>
            )}

            {selectedSection && !selectedGroup && selectedSection.groups && (
              <motion.div 
                key="section-groups"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-8"
              >
                {selectedSection.groups.map((group) => (
                  <button
                    key={group.name}
                    onClick={() => handleGroupSelect(group)}
                    className="group bg-white p-10 rounded-[3rem] border-2 border-slate-100 hover:border-brand-red hover:shadow-2xl transition-all text-center"
                  >
                    <div className="w-20 h-20 bg-brand-blue/5 rounded-3xl flex items-center justify-center text-brand-blue mx-auto mb-8 group-hover:bg-brand-red group-hover:text-white transition-all">
                      {group.name === "বিজ্ঞান" ? <BookOpen size={40} /> : 
                       group.name === "ব্যবসায় শিক্ষা" ? <Users size={40} /> : <GraduationCap size={40} />}
                    </div>
                    <h3 className="text-2xl font-black text-brand-blue mb-4">{group.name}</h3>
                    <p className="text-slate-500 font-medium mb-6">সকল বিষয় ও অধ্যায়সমূহ</p>
                    <div className="inline-flex items-center gap-2 text-brand-red font-bold">
                      প্রবেশ করো <ChevronRight size={18} />
                    </div>
                  </button>
                ))}
              </motion.div>
            )}

            {selectedClass && (selectedGroup || selectedSection?.subjects || (!selectedClass.groups && !selectedClass.sections)) && !selectedSubject && (
              <motion.div 
                key="subjects"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {currentSubjects.map((subject) => (
                  <button
                    key={subject.name}
                    onClick={() => handleSubjectSelect(subject)}
                    className="flex items-center gap-4 p-6 bg-white rounded-3xl border-2 border-slate-100 hover:border-brand-red hover:shadow-xl transition-all text-left group"
                  >
                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-brand-blue group-hover:bg-brand-red group-hover:text-white transition-all shrink-0">
                      <Book size={24} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-lg font-black text-brand-blue truncate group-hover:text-brand-red transition-colors">{subject.name}</h4>
                      <p className="text-sm text-slate-400 font-bold">{subject.chapters.length}টি অধ্যায়</p>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}

            {selectedSubject && !selectedChapter && (
              <motion.div 
                key="chapters"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-[3rem] border-2 border-slate-100 overflow-hidden shadow-xl"
              >
                <div className="bg-slate-50 p-8 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-brand-blue text-white rounded-2xl flex items-center justify-center">
                      <List size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-brand-blue">অধ্যায়সমূহ</h3>
                      <p className="text-sm text-slate-500 font-bold">{selectedSubject.name}</p>
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-200 text-slate-500 text-sm font-bold">
                    <LayoutGrid size={16} />
                    মোট {selectedSubject.chapters.length}টি অধ্যায়
                  </div>
                </div>
                <div className="p-4 sm:p-8">
                  {typeof selectedSubject.chapters[0] === 'string' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedSubject.chapters.map((chapter, i) => {
                        const unlocked = isChapterUnlocked(chapter);
                        return (
                          <div 
                            key={i}
                            onClick={() => handleChapterSelect(chapter)}
                            className={`flex items-center justify-between p-6 rounded-2xl transition-all group ${
                              unlocked 
                                ? "bg-slate-50 hover:bg-white hover:shadow-lg border-2 border-transparent hover:border-brand-red cursor-pointer" 
                                : "bg-slate-100 opacity-60 cursor-not-allowed border-2 border-transparent"
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <span className={`w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black shadow-sm transition-all ${
                                unlocked ? "text-brand-blue group-hover:bg-brand-red group-hover:text-white" : "text-slate-400"
                              }`}>
                                {i + 1}
                              </span>
                              <span className={`text-base md:text-lg font-bold transition-colors ${
                                unlocked ? "text-slate-700 group-hover:text-brand-blue" : "text-slate-500"
                              }`}>
                                {chapter as string}
                              </span>
                            </div>
                            {unlocked ? (
                              <ChevronRight size={20} className="text-slate-300 group-hover:text-brand-red group-hover:translate-x-1 transition-all" />
                            ) : (
                              <Lock size={18} className="text-slate-400" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="overflow-x-auto -mx-4 sm:mx-0">
                      <div className="inline-block min-w-full align-middle">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-100 text-brand-blue font-black text-base md:text-lg border-b-2 border-slate-200">
                              <th className="p-4 rounded-tl-2xl">অধ্যায়</th>
                              <th className="p-4">শিরোনাম</th>
                              <th className="p-4 rounded-tr-2xl text-right">পৃষ্ঠা</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedSubject.chapters.map((chapter, i) => {
                              const detailed = chapter as any;
                              const unlocked = isChapterUnlocked(detailed);
                              return (
                                <tr 
                                  key={i}
                                  onClick={() => handleChapterSelect(detailed)}
                                  className={`border-b border-slate-100 transition-colors group ${
                                    unlocked ? "hover:bg-slate-50 cursor-pointer" : "bg-slate-50/50 cursor-not-allowed opacity-60"
                                  }`}
                                >
                                  <td className={`p-3 md:p-4 font-bold transition-colors ${unlocked ? "text-slate-700 group-hover:text-brand-red" : "text-slate-400"}`}>
                                    <div className="flex items-center gap-2">
                                      {!unlocked && <Lock size={14} className="text-slate-400" />}
                                      {detailed.chapter}
                                    </div>
                                  </td>
                                  <td className={`p-3 md:p-4 font-black transition-colors ${unlocked ? "text-brand-blue group-hover:text-brand-red" : "text-slate-400"}`}>
                                    {detailed.title}
                                  </td>
                                  <td className={`p-3 md:p-4 text-right font-bold transition-colors ${unlocked ? "text-slate-500 group-hover:text-brand-red" : "text-slate-300"}`}>
                                    {detailed.page}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-8 bg-slate-50 border-t border-slate-100 text-center">
                  <p className="text-slate-500 font-bold italic">অধ্যায়ের কন্টেন্ট শীঘ্রই আসছে...</p>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {viewState === 'exam-selection' && (
          <motion.div 
            key="exam-selection"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            <div className="bg-white p-10 rounded-[3rem] border-2 border-slate-100 shadow-xl hover:border-brand-red transition-all flex flex-col items-center text-center group">
              <div className="w-20 h-20 bg-brand-blue/5 rounded-3xl flex items-center justify-center text-brand-blue mb-8 group-hover:bg-brand-red group-hover:text-white transition-all">
                <Trophy size={40} />
              </div>
              <h3 className="text-2xl font-black text-brand-blue mb-4">Exam One</h3>
              <p className="text-slate-500 font-medium mb-8">৮০টি গুরুত্বপূর্ণ MCQ নিয়ে সাজানো পূর্ণাঙ্গ পরীক্ষা।</p>
              <div className="flex flex-col w-full gap-3">
                <button 
                  onClick={() => startExamSetup('exam-one')}
                  className="w-full py-4 bg-brand-blue text-white font-bold rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                >
                  <PlayCircle size={20} />
                  Start Exam
                </button>
                <button 
                  onClick={() => { setSelectedExamType('exam-one'); setViewState('view-questions'); }}
                  className="w-full py-4 bg-slate-100 text-slate-700 font-bold rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  <Eye size={20} />
                  View Questions
                </button>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border-2 border-slate-100 shadow-xl hover:border-brand-red transition-all flex flex-col items-center text-center group">
              <div className="w-20 h-20 bg-brand-blue/5 rounded-3xl flex items-center justify-center text-brand-blue mb-8 group-hover:bg-brand-red group-hover:text-white transition-all">
                <Star size={40} />
              </div>
              <h3 className="text-2xl font-black text-brand-blue mb-4">Special Exam Two</h3>
              <p className="text-slate-500 font-medium mb-8">৮০টি নতুন এবং গুরুত্বপূর্ণ MCQ নিয়ে সাজানো বিশেষ পরীক্ষা।</p>
              <div className="flex flex-col w-full gap-3">
                <button 
                  onClick={() => startExamSetup('special-exam-two')}
                  className="w-full py-4 bg-brand-blue text-white font-bold rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                >
                  <PlayCircle size={20} />
                  Start Exam
                </button>
                <button 
                  onClick={() => { setSelectedExamType('special-exam-two'); setViewState('view-questions'); }}
                  className="w-full py-4 bg-slate-100 text-slate-700 font-bold rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  <Eye size={20} />
                  View Questions
                </button>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border-2 border-slate-100 shadow-xl hover:border-brand-red transition-all flex flex-col items-center text-center group">
              <div className="w-20 h-20 bg-brand-blue/5 rounded-3xl flex items-center justify-center text-brand-blue mb-8 group-hover:bg-brand-red group-hover:text-white transition-all">
                <GraduationCap size={40} />
              </div>
              <h3 className="text-2xl font-black text-brand-blue mb-4">Final Exam Theory</h3>
              <p className="text-slate-500 font-medium mb-8">৮০টি গুরুত্বপূর্ণ থিওরি MCQ নিয়ে সাজানো ফাইনাল পরীক্ষা।</p>
              <div className="flex flex-col w-full gap-3">
                <button 
                  onClick={() => startExamSetup('final-exam-three')}
                  className="w-full py-4 bg-brand-blue text-white font-bold rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                >
                  <PlayCircle size={20} />
                  Start Exam
                </button>
                <button 
                  onClick={() => { setSelectedExamType('final-exam-three'); setViewState('view-questions'); }}
                  className="w-full py-4 bg-slate-100 text-slate-700 font-bold rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  <Eye size={20} />
                  View Questions
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {viewState === 'exam-setup' && (
          <motion.div 
            key="exam-setup"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-2xl mx-auto bg-white p-10 rounded-[3rem] border-2 border-slate-100 shadow-2xl"
          >
              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-brand-blue text-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-100">
                  {selectedExamType === 'special-exam-two' ? <Star size={40} /> : 
                   selectedExamType === 'final-exam-three' ? <GraduationCap size={40} /> : <Trophy size={40} />}
                </div>
                <h3 className="text-3xl font-black text-brand-blue mb-2">
                  {selectedExamType === 'special-exam-two' ? 'Special Exam Two Setup' : 
                   selectedExamType === 'final-exam-three' ? 'Final Exam Theory Setup' : 'Exam One Setup'}
                </h3>
                <p className="text-slate-500 font-bold">পরীক্ষা শুরু করার আগে নিচের তথ্যগুলো পূরণ করো</p>
              </div>

            <div className="space-y-8">
              <div>
                <label className="flex items-center gap-2 text-brand-blue font-black mb-3">
                  <UserIcon size={18} />
                  শিক্ষার্থীর নাম
                </label>
                <input 
                  type="text" 
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    if (setupError) setSetupError('');
                  }}
                  placeholder="আপনার নাম লিখুন..."
                  className={cn(
                    "w-full px-6 py-4 bg-slate-50 border-2 rounded-2xl outline-none font-bold transition-all",
                    setupError ? "border-brand-red bg-red-50" : "border-transparent focus:border-brand-red focus:bg-white"
                  )}
                />
                {setupError && <p className="text-brand-red text-sm font-bold mt-2 ml-2">{setupError}</p>}
              </div>

              <div>
                <label className="flex items-center gap-2 text-brand-blue font-black mb-3">
                  <Hash size={18} />
                  প্রশ্নের সংখ্যা
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {[20, 40, 60, 80].map(count => (
                    <button
                      key={count}
                      onClick={() => {
                        setQuestionCount(count);
                        setTimerDuration(count); // Default 1 min per question
                      }}
                      className={cn(
                        "py-3 rounded-xl font-bold transition-all border-2",
                        questionCount === count 
                          ? "bg-brand-red border-brand-red text-white shadow-lg shadow-red-100" 
                          : "bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100"
                      )}
                    >
                      {count}টি
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-brand-blue font-black mb-3">
                  <Clock size={18} />
                  সময় (মিনিট)
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {[10, 20, 40, 60].map(time => (
                    <button
                      key={time}
                      onClick={() => setTimerDuration(time)}
                      className={cn(
                        "py-3 rounded-xl font-bold transition-all border-2",
                        timerDuration === time 
                          ? "bg-brand-red border-brand-red text-white shadow-lg shadow-red-100" 
                          : "bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100"
                      )}
                    >
                      {time} মি.
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-brand-blue font-black mb-3">
                  <AlertCircle size={18} />
                  নেগেটিভ মার্কিং
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[0.00, 0.25, 0.50].map(val => (
                    <button
                      key={val}
                      onClick={() => setNegativeMarking(val)}
                      className={cn(
                        "py-3 rounded-xl font-bold transition-all border-2",
                        negativeMarking === val 
                          ? "bg-brand-red border-brand-red text-white shadow-lg shadow-red-100" 
                          : "bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100"
                      )}
                    >
                      {val.toFixed(2)}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={startExam}
                className="w-full py-5 bg-brand-blue text-white font-black text-xl rounded-2xl hover:bg-slate-800 transition-all shadow-2xl shadow-blue-100 flex items-center justify-center gap-3"
              >
                <PlayCircle size={24} />
                Start Exam
              </button>
            </div>
          </motion.div>
        )}

        {viewState === 'live-exam' && (
          <motion.div 
            key="live-exam"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-4xl mx-auto"
          >
            <div className={cn(
              "bg-white border-2 border-slate-100 shadow-xl mb-6 flex items-center justify-between gap-4 sticky z-30 transition-all duration-300",
              isScrolled 
                ? "top-0 left-0 right-0 rounded-none p-3 md:p-4 w-full border-x-0 border-t-0" 
                : "top-[72px] md:top-[88px] rounded-2xl md:rounded-3xl p-4 md:p-6"
            )}>
              <div className="flex items-center gap-3 md:gap-4 w-full md:w-auto">
                {!isScrolled && (
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-100 rounded-xl md:rounded-2xl flex items-center justify-center text-brand-blue shrink-0">
                    <UserIcon size={20} className="md:w-[24px] md:h-[24px]" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-wider">শিক্ষার্থী</div>
                  <div className={cn(
                    "font-black text-brand-blue truncate",
                    isScrolled ? "text-sm md:text-base" : "text-base md:text-lg"
                  )}>{studentName}</div>
                </div>
              </div>

              <div className={cn(
                "flex items-center justify-between md:justify-end gap-4 md:gap-8 w-full md:w-auto rounded-xl",
                !isScrolled && "bg-slate-50 md:bg-transparent p-3 md:p-0"
              )}>
                <div className="text-center">
                  {!isScrolled && <div className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-wider">সময় বাকি</div>}
                  <div className={cn(
                    "font-black tabular-nums",
                    timeLeft < 60 ? "text-brand-red animate-pulse" : "text-brand-blue",
                    isScrolled ? "text-lg md:text-xl" : "text-xl md:text-2xl"
                  )}>
                    {formatTime(timeLeft)}
                  </div>
                </div>
                <button 
                  onClick={finishExam}
                  className={cn(
                    "bg-brand-red text-white font-bold rounded-lg md:rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-red-100",
                    isScrolled ? "px-4 py-2 text-sm" : "px-4 md:px-8 py-2 md:py-3 text-sm md:text-base"
                  )}
                >
                  Submit
                </button>
              </div>
            </div>

            <div className="space-y-6 mb-24">
              {examQuestions.map((q, i) => (
                <div key={q.id} className="bg-white p-6 md:p-10 rounded-3xl border-2 border-slate-100 shadow-lg">
                  <div className="mb-6">
                    <div className="text-xs font-black text-brand-red uppercase tracking-widest mb-2">প্রশ্ন {i + 1} / {examQuestions.length}</div>
                    <h3 className="text-xl md:text-2xl font-black text-brand-blue leading-relaxed">
                      {q.question}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:gap-4">
                    {q.options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleAnswerSelect(q.id, idx)}
                        className={cn(
                          "flex items-center gap-4 md:gap-6 p-4 md:p-6 rounded-xl md:rounded-2xl border-2 transition-all text-left group",
                          userAnswers[q.id] === idx
                            ? "bg-brand-blue border-brand-blue text-white shadow-xl shadow-blue-100"
                            : "bg-slate-50 border-transparent text-slate-700 hover:bg-white hover:border-brand-red hover:shadow-lg"
                        )}
                      >
                        <span className={cn(
                          "w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center font-black shrink-0 text-sm md:text-base",
                          userAnswers[q.id] === idx
                            ? "bg-white/20 text-white"
                            : "bg-white text-brand-blue shadow-sm group-hover:bg-brand-red group-hover:text-white"
                        )}>
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="text-base md:text-lg font-bold">{option}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div className="pt-12 pb-24 flex justify-center">
                <button 
                  onClick={finishExam}
                  className="px-12 py-5 bg-brand-red text-white text-xl font-black rounded-2xl hover:bg-red-700 transition-all shadow-2xl shadow-red-100 flex items-center gap-3"
                >
                  <CheckCircle2 size={24} />
                  পরীক্ষা জমা দিন (Submit)
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {viewState === 'results' && (
          <motion.div 
            key="results"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-white p-6 md:p-12 rounded-[2.5rem] md:rounded-[4rem] border-2 border-slate-100 shadow-2xl text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-blue via-brand-red to-brand-blue" />
              
              <div className="w-20 h-20 md:w-24 md:h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 md:mb-8">
                <Trophy size={48} />
              </div>

              <h3 className="text-2xl md:text-4xl font-black text-brand-blue mb-2">অভিনন্দন, {studentName}!</h3>
              <p className="text-slate-500 font-bold mb-8 md:mb-12">আপনি সফলভাবে পরীক্ষাটি সম্পন্ন করেছেন।</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
                {[
                  { label: 'মোট প্রশ্ন', val: examQuestions.length, color: 'text-brand-blue', icon: <Hash size={16} /> },
                  { label: 'সঠিক উত্তর', val: calculateResults().correct, color: 'text-green-600', icon: <CheckCircle2 size={16} /> },
                  { label: 'ভুল উত্তর', val: calculateResults().wrong, color: 'text-brand-red', icon: <XCircle size={16} /> },
                  { label: 'উত্তর দেননি', val: calculateResults().unanswered, color: 'text-slate-400', icon: <AlertCircle size={16} /> },
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-100">
                    <div className="flex items-center justify-center gap-2 text-slate-400 mb-2 font-bold text-[10px] md:text-xs uppercase tracking-wider">
                      {stat.icon}
                      {stat.label}
                    </div>
                    <div className={cn("text-xl md:text-3xl font-black", stat.color)}>{stat.val}</div>
                  </div>
                ))}
              </div>

              <div className="bg-brand-blue p-6 md:p-10 rounded-3xl md:rounded-[3rem] text-white mb-8 md:mb-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
                <div className="relative z-10">
                  <div className="text-white/60 font-bold mb-2">আপনার স্কোর</div>
                  <div className="text-5xl md:text-7xl font-black mb-4">{calculateResults().score}</div>
                  <div className="text-white/40 text-[10px] md:text-sm font-bold">নেগেটিভ মার্কিং ({negativeMarking}) সহ হিসাব করা হয়েছে</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 md:mb-12 text-left bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <div className="space-y-2">
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500 font-bold">পরীক্ষার নাম:</span>
                    <span className="text-brand-blue font-black">{selectedExamType === 'special-exam-two' ? 'Special Exam Two' : 'Exam One'}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500 font-bold">শ্রেণী:</span>
                    <span className="text-brand-blue font-black">{selectedClass?.name}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500 font-bold">মোট সময়:</span>
                    <span className="text-brand-blue font-black">{timerDuration} মি.</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500 font-bold">ব্যয়িত সময়:</span>
                    <span className="text-brand-blue font-black">{formatTime((timerDuration * 60) - timeLeft)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500 font-bold">অবশিষ্ট সময়:</span>
                    <span className="text-brand-blue font-black">{formatTime(timeLeft)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500 font-bold">নেগেটিভ মার্কিং:</span>
                    <span className="text-brand-blue font-black">{negativeMarking.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-4">
                <button 
                  onClick={() => setViewState('exam-setup')}
                  className="flex-1 md:flex-none px-6 md:px-10 py-4 md:py-5 bg-brand-blue text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2"
                >
                  <RotateCcw size={20} />
                  আবার পরীক্ষা দিন
                </button>
                <button 
                  onClick={() => setViewState('view-questions')}
                  className="flex-1 md:flex-none px-6 md:px-10 py-4 md:py-5 bg-slate-100 text-slate-700 font-black rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  <Eye size={20} />
                  প্রশ্নগুলো দেখুন
                </button>
                <button 
                  onClick={() => { setViewState('explorer'); setSelectedChapter(null); }}
                  className="w-full md:w-auto px-6 md:px-10 py-4 md:py-5 bg-white text-brand-red border-2 border-brand-red font-black rounded-2xl hover:bg-red-50 transition-all"
                >
                  অধ্যায় তালিকায় ফিরে যান
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {viewState === 'view-questions' && (
          <motion.div 
            key="view-questions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-white rounded-[2.5rem] md:rounded-[3rem] border-2 border-slate-100 overflow-hidden shadow-2xl">
              <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-brand-blue text-white rounded-xl md:rounded-2xl flex items-center justify-center">
                    <FileText size={20} className="md:w-6 md:h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg md:text-xl font-black text-brand-blue">প্রশ্ন ও সমাধান</h3>
                    <p className="text-[10px] md:text-sm text-slate-500 font-bold">{selectedChapter?.title || selectedChapter}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setViewState('exam-selection')}
                  className="px-4 md:px-6 py-2 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all text-sm"
                >
                  ফিরে যান
                </button>
              </div>

              <div className="p-6 md:p-8 space-y-8 md:space-y-12">
                {(examQuestions.length > 0 ? examQuestions : getQuestionsForExam()).map((q, i) => (
                  <div key={q.id} className="relative pl-10 md:pl-12">
                    <div className="absolute left-0 top-0 w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-brand-blue font-black text-sm">
                      {i + 1}
                    </div>
                    <h4 className="text-lg md:text-xl font-black text-brand-blue mb-4 md:mb-6 leading-relaxed">{q.question}</h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 mb-6">
                      {q.options.map((opt, idx) => {
                        const isSelected = userAnswers[q.id] === idx;
                        const isCorrect = idx === q.correctAnswer;
                        
                        let bgColor = "bg-slate-50 border-transparent text-slate-500";

                        if (isCorrect) {
                          bgColor = "bg-green-500 border-green-600 text-white shadow-lg";
                        } else if (isSelected && !isCorrect) {
                          bgColor = "bg-brand-red border-red-700 text-white shadow-lg";
                        }

                        return (
                          <div 
                            key={idx}
                            className={cn(
                              "p-4 rounded-xl border-2 font-bold transition-all flex items-center justify-between",
                              bgColor
                            )}
                          >
                            <div className="flex items-center">
                              <span className={cn(
                                "mr-3 w-8 h-8 rounded-lg flex items-center justify-center text-sm",
                                isCorrect || (isSelected && !isCorrect) ? "bg-white/20 text-white" : "bg-white text-brand-blue shadow-sm"
                              )}>
                                {String.fromCharCode(65 + idx)}
                              </span>
                              {opt}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="bg-blue-50 p-4 md:p-6 rounded-2xl border border-blue-100">
                      <div className="flex items-center gap-2 text-brand-blue font-black text-[10px] md:text-sm mb-2 uppercase tracking-wider">
                        <HelpCircle size={14} />
                        ব্যাখ্যা
                      </div>
                      <p className="text-sm md:text-base text-slate-600 font-medium leading-relaxed">
                        {q.explanation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-8 md:p-10 bg-slate-50 border-t border-slate-100 text-center">
                <button 
                  onClick={() => setViewState('exam-setup')}
                  className="w-full md:w-auto px-8 md:px-12 py-4 md:py-5 bg-brand-blue text-white font-black text-lg md:text-xl rounded-2xl hover:bg-slate-800 transition-all shadow-2xl shadow-blue-100 inline-flex items-center justify-center gap-3"
                >
                  <PlayCircle size={24} />
                  এখনই পরীক্ষা দিন
                </button>
              </div>
            </div>
          </motion.div>
        )}
        {viewState === 'pdf' && (
          <motion.div 
            key="pdf"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-white p-12 rounded-[3rem] border-2 border-slate-100 text-center">
              <div className="w-20 h-20 bg-brand-blue/10 text-brand-blue rounded-3xl flex items-center justify-center mx-auto mb-6">
                <FileText size={40} />
              </div>
              <h2 className="text-3xl font-black text-brand-blue mb-4">PDF লাইব্রেরি</h2>
              <p className="text-slate-500 font-bold mb-8">শীঘ্রই আসছে! আমরা আপনার জন্য সেরা লেকচার শিট ও নোট তৈরি করছি।</p>
              <button 
                onClick={() => setViewState('explorer')}
                className="px-8 py-4 bg-brand-blue text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-blue-100"
              >
                ফিরে যান
              </button>
            </div>
          </motion.div>
        )}

        {viewState === 'dashboard' && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-white p-12 rounded-[3rem] border-2 border-slate-100 text-center">
              <div className="w-20 h-20 bg-brand-red/10 text-brand-red rounded-3xl flex items-center justify-center mx-auto mb-6">
                <LayoutGrid size={40} />
              </div>
              <h2 className="text-3xl font-black text-brand-blue mb-4">ড্যাশবোর্ড</h2>
              <p className="text-slate-500 font-bold mb-8">আপনার পড়াশোনার বিস্তারিত পরিসংখ্যান এখানে দেখতে পাবেন। শীঘ্রই আসছে!</p>
              <button 
                onClick={() => setViewState('explorer')}
                className="px-8 py-4 bg-brand-blue text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-blue-100"
              >
                ফিরে যান
              </button>
            </div>
          </motion.div>
        )}

        {viewState === 'leaderboard' && (
          <motion.div 
            key="leaderboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto"
          >
            <Leaderboard />
          </motion.div>
        )}

        {viewState === 'profile' && (
          <motion.div 
            key="profile"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto"
          >
            <div className="bg-white rounded-[2.5rem] md:rounded-[3rem] border-2 border-slate-100 overflow-hidden shadow-2xl">
              <div className="bg-brand-blue p-8 md:p-12 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32" />
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-10">
                  <div className="w-24 h-24 md:w-32 md:h-32 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center border-2 border-white/30">
                    <UserIcon size={48} className="md:w-16 md:h-16" />
                  </div>
                  <div className="text-center md:text-left">
                    <h2 className="text-3xl md:text-5xl font-black mb-2">{currentUser?.name}</h2>
                    <p className="text-white/70 font-bold text-lg">{currentUser?.institution || 'শিক্ষা প্রতিষ্ঠানের নাম নেই'}</p>
                    <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 rounded-full text-sm font-bold border border-white/20">
                      <Hash size={16} />
                      {currentUser?.mobile}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 md:p-12">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-12">
                  {[
                    { label: 'মোট স্কোর', val: (JSON.parse(localStorage.getItem('allResults') || '[]') as ExamResult[]).reduce((acc, r) => acc + r.score, 0).toFixed(2), icon: <Trophy className="text-brand-red" /> },
                    { label: 'পরীক্ষা দিয়েছেন', val: (JSON.parse(localStorage.getItem('allResults') || '[]') as ExamResult[]).length, icon: <FileText className="text-brand-blue" /> },
                    { label: 'সঠিক উত্তর', val: (JSON.parse(localStorage.getItem('allResults') || '[]') as ExamResult[]).reduce((acc, r) => acc + r.correct, 0), icon: <CheckCircle2 className="text-green-500" /> },
                  ].map((stat, i) => (
                    <div key={i} className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                      <div className="flex items-center gap-2 text-slate-400 mb-2 font-bold text-xs uppercase tracking-wider">
                        {stat.icon}
                        {stat.label}
                      </div>
                      <div className="text-2xl md:text-3xl font-black text-brand-blue">{stat.val}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-8">
                  <div>
                    <h3 className="text-xl font-black text-brand-blue mb-6 flex items-center gap-3">
                      <List className="text-brand-red" />
                      সাম্প্রতিক পরীক্ষার ফলাফল
                    </h3>
                    <div className="space-y-4">
                      {(JSON.parse(localStorage.getItem('allResults') || '[]') as ExamResult[])
                        .filter(res => res.studentName === currentUser?.name)
                        .slice().reverse().map((res, i) => (
                        <div key={i} className="bg-white p-6 rounded-2xl border-2 border-slate-50 hover:border-brand-blue transition-all group">
                          <div className="flex flex-col md:flex-row justify-between gap-4">
                            <div>
                              <div className="text-xs font-black text-brand-red uppercase tracking-widest mb-1">{res.date}</div>
                              <h4 className="text-lg font-black text-brand-blue group-hover:text-brand-red transition-colors">
                                {res.examName}
                              </h4>
                              <p className="text-sm text-slate-500 font-bold">{res.className}</p>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="text-center">
                                <div className="text-[10px] text-slate-400 font-bold uppercase">স্কোর</div>
                                <div className="text-xl font-black text-brand-blue">{res.score.toFixed(2)}</div>
                              </div>
                              <div className="text-center">
                                <div className="text-[10px] text-slate-400 font-bold uppercase">সঠিক</div>
                                <div className="text-xl font-black text-green-600">{res.correct}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      {(JSON.parse(localStorage.getItem('allResults') || '[]') as ExamResult[])
                        .filter(res => res.studentName === currentUser?.name).length === 0 && (
                        <div className="text-center py-12 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                          <p className="text-slate-400 font-bold">এখনো কোনো পরীক্ষা দেওয়া হয়নি</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                      <h3 className="text-xl font-black text-brand-blue mb-6">সম্পন্ন টাস্ক</h3>
                      <div className="space-y-4">
                        {[
                          { label: 'প্রোফাইল সেটআপ', done: true },
                          { label: 'প্রথম পরীক্ষা সম্পন্ন', done: (JSON.parse(localStorage.getItem('allResults') || '[]') as ExamResult[]).filter(res => res.studentName === currentUser?.name).length > 0 },
                          { label: '৫টি পরীক্ষা সম্পন্ন', done: (JSON.parse(localStorage.getItem('allResults') || '[]') as ExamResult[]).filter(res => res.studentName === currentUser?.name).length >= 5 },
                        ].map((task, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <div className={cn(
                              "w-6 h-6 rounded-full flex items-center justify-center",
                              task.done ? "bg-green-500 text-white" : "bg-slate-200 text-slate-400"
                            )}>
                              <CheckCircle2 size={14} />
                            </div>
                            <span className={cn("font-bold", task.done ? "text-slate-700" : "text-slate-400")}>{task.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                      <h3 className="text-xl font-black text-brand-blue mb-6">পারফরম্যান্স সামারি</h3>
                      <div className="space-y-6">
                        <div>
                          <div className="flex justify-between text-sm font-bold mb-2">
                            <span className="text-slate-600">সঠিক উত্তরের হার</span>
                            <span className="text-brand-blue">
                              {(() => {
                                const results = (JSON.parse(localStorage.getItem('allResults') || '[]') as ExamResult[])
                                  .filter(res => res.studentName === currentUser?.name);
                                if (results.length === 0) return '0%';
                                const totalCorrect = results.reduce((acc, r) => acc + r.correct, 0);
                                const totalQuestions = results.reduce((acc, r) => acc + r.totalQuestions || 0, 0);
                                if (totalQuestions === 0) return '0%';
                                return Math.round((totalCorrect / totalQuestions) * 100) + '%';
                              })()}
                            </span>
                          </div>
                          <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-brand-blue rounded-full" 
                              style={{ width: (() => {
                                const results = (JSON.parse(localStorage.getItem('allResults') || '[]') as ExamResult[])
                                  .filter(res => res.studentName === currentUser?.name);
                                if (results.length === 0) return '0%';
                                const totalCorrect = results.reduce((acc, r) => acc + r.correct, 0);
                                const totalQuestions = results.reduce((acc, r) => acc + r.totalQuestions || 0, 0);
                                if (totalQuestions === 0) return '0%';
                                return Math.round((totalCorrect / totalQuestions) * 100) + '%';
                              })() }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 text-center">
                <button 
                  onClick={() => setViewState('explorer')}
                  className="px-10 py-4 bg-brand-blue text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-blue-100"
                >
                  পরীক্ষা দিতে ফিরে যান
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col items-center gap-6">
        <a
          href="https://wa.me/8801581844681"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-8 py-4 bg-green-500 text-white font-black rounded-2xl hover:bg-green-600 transition-all shadow-xl shadow-green-100 group"
        >
          <MessageCircle size={24} className="group-hover:scale-110 transition-transform" />
          সাপোর্ট সেন্টার (এডমিন)
        </a>
        <p className="text-slate-400 font-bold text-sm text-center">
          যেকোনো প্রয়োজনে আমাদের সাথে যোগাযোগ করুন
        </p>
      </div>

      {/* Custom Confirmation Modal */}
      <AnimatePresence>
        {showConfirmExit && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl border-2 border-slate-100 text-center"
            >
              <div className="w-16 h-16 bg-brand-red/10 text-brand-red rounded-2xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={32} />
              </div>
              <h3 className="text-xl font-black text-brand-blue mb-4">পরীক্ষা থেকে বেরিয়ে যাবেন?</h3>
              <p className="text-slate-500 font-bold mb-8">আপনি কি নিশ্চিত যে আপনি পরীক্ষা থেকে বেরিয়ে যেতে চান? আপনার অগ্রগতি মুছে যাবে।</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowConfirmExit(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-all"
                >
                  না, ফিরে যাই
                </button>
                <button 
                  onClick={() => {
                    setShowConfirmExit(false);
                    setViewState('exam-setup');
                  }}
                  className="flex-1 py-3 bg-brand-red text-white font-bold rounded-xl hover:bg-red-700 transition-all"
                >
                  হ্যাঁ, বের হবো
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
