export interface User {
  name: string;
  institution: string;
  mobile: string;
  isLoggedIn: boolean;
}

export interface ExamResult {
  id: string;
  studentName: string;
  institutionName: string;
  className: string;
  examName: string;
  score: number;
  correct: number;
  wrong: number;
  unanswered?: number;
  totalQuestions?: number;
  timeTaken: number; // in seconds
  timestamp: number;
  date?: string;
}

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}
