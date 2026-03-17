import React from 'react';
import { Trophy, Clock, CheckCircle2, XCircle, Hash, Calendar, Building2, User } from 'lucide-react';
import { ExamResult } from '../types';
import { cn } from '../lib/utils'; // Assuming cn exists or I'll define it

export const Leaderboard: React.FC = () => {
  const results: ExamResult[] = JSON.parse(localStorage.getItem('allResults') || '[]');

  // Sort by score (desc), then correct (desc), then time (asc), then date (desc)
  const sortedResults = [...results].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correct !== a.correct) return b.correct - a.correct;
    if (a.timeTaken !== b.timeTaken) return a.timeTaken - b.timeTaken;
    return b.timestamp - a.timestamp;
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('bn-BD', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {sortedResults.length === 0 ? (
        <div className="bg-white p-12 rounded-[2.5rem] border-2 border-slate-100 text-center">
          <p className="text-slate-400 font-bold italic">এখনো কোনো পরীক্ষার ফলাফল নেই।</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {sortedResults.map((result, index) => (
            <div 
              key={result.id}
              className="bg-white p-6 rounded-3xl border-2 border-slate-100 hover:border-brand-red transition-all shadow-sm group relative overflow-hidden"
            >
              {index < 3 && (
                <div className={cn(
                  "absolute top-0 right-0 w-16 h-16 flex items-center justify-center text-white font-black text-xl rotate-45 translate-x-6 -translate-y-6",
                  index === 0 ? "bg-yellow-400" : index === 1 ? "bg-slate-300" : "bg-orange-400"
                )}>
                  #{index + 1}
                </div>
              )}
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-brand-blue shrink-0 font-black text-xl">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-brand-blue flex items-center gap-2">
                      <User size={18} className="text-slate-400" />
                      {result.studentName}
                    </h3>
                    <p className="text-slate-500 font-bold flex items-center gap-2 text-sm">
                      <Building2 size={14} className="text-slate-400" />
                      {result.institutionName}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-8">
                  <div className="text-center">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">স্কোর</div>
                    <div className="text-xl font-black text-brand-red">{result.score}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">সঠিক</div>
                    <div className="text-xl font-black text-green-600 flex items-center justify-center gap-1">
                      <CheckCircle2 size={16} />
                      {result.correct}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">সময়</div>
                    <div className="text-xl font-black text-brand-blue flex items-center justify-center gap-1">
                      <Clock size={16} />
                      {formatTime(result.timeTaken)}
                    </div>
                  </div>
                  <div className="text-center hidden sm:block">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">পরীক্ষা</div>
                    <div className="text-sm font-bold text-slate-600 truncate max-w-[100px]">{result.examName}</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between text-[10px] text-slate-400 font-bold">
                <div className="flex items-center gap-2">
                  <Calendar size={12} />
                  {formatDate(result.timestamp)}
                </div>
                <div className="flex items-center gap-2">
                  <Hash size={12} />
                  {result.className}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
