import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Candidate, CandidateStatus } from '@/types';
import { initialCandidates, sampleRecruiters } from '@/data/sampleData';

interface Message {
  id: string;
  from: string;
  to: string;
  subject: string;
  content: string;
  timestamp: string;
  read: boolean;
}

interface Notification {
  id: string;
  to: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface Recruiter {
  id: string;
  name: string;
  email: string;
  phone: string;
  username?: string;
  password?: string;
  role?: string;
  profileImage?: string;
  specialization?: string;
  experience?: string;
  bio?: string;
  stats?: {
    totalSubmissions: number;
    interviews: number;
    offers: number;
    joined?: number;
  };
}

interface DataContextType {
  candidates: Candidate[];
  recruiters: Recruiter[];
  setRecruiters: React.Dispatch<React.SetStateAction<Recruiter[]>>;
  messages: Message[];
  notifications: Notification[];
  addCandidate: (candidate: Omit<Candidate, 'id'>) => void;
  updateCandidate: (id: string, updates: Partial<Candidate>) => void;
  deleteCandidate: (id: string) => void;
  sendMessage: (message: Omit<Message, 'id' | 'read'>) => void;
  markNotificationAsRead: (id: string) => void;
  deleteNotification: (id: string) => void;
  updateCandidateStatus: (id: string, status: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [recruiters, setRecruiters] = useState<Recruiter[]>(sampleRecruiters || []);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      from: 'admin',
      to: 'sandeep',
      subject: 'Welcome to RecruiterHub',
      content: 'Welcome to the team! Please review the new hiring guidelines.',
      timestamp: new Date().toISOString(),
      read: false,
    },
  ]);

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      to: 'sandeep',
      type: 'info',
      title: 'New System Update',
      message: 'The system has been updated with new features. Check them out!',
      timestamp: new Date().toISOString(),
      read: false,
    },
  ]);

  // Load candidates from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('candidates');
    if (saved) {
      setCandidates(JSON.parse(saved));
    } else {
      setCandidates(initialCandidates);
      localStorage.setItem('candidates', JSON.stringify(initialCandidates));
    }
  }, []);

  // ✅ Candidate CRUD
  const addCandidate = (candidate: Omit<Candidate, 'id'>) => {
    const newCandidate: Candidate = {
      ...candidate,
      id: `cand-${Date.now()}`,
    };
    const updated = [...candidates, newCandidate];
    setCandidates(updated);
    localStorage.setItem('candidates', JSON.stringify(updated));
  };

  const updateCandidate = (id: string, updates: Partial<Candidate>) => {
    const updated = candidates.map(c => (c.id === id ? { ...c, ...updates } : c));
    setCandidates(updated);
    localStorage.setItem('candidates', JSON.stringify(updated));
  };

  const deleteCandidate = (id: string) => {
    const updated = candidates.filter(c => c.id !== id);
    setCandidates(updated);
    localStorage.setItem('candidates', JSON.stringify(updated));
  };

  // ✅ Real-time Status Update
  const updateCandidateStatus = (id: string, status: CandidateStatus) => {
    updateCandidate(id, { status });
  };

  // ✅ Messaging & Notifications
  const sendMessage = (message: Omit<Message, 'id' | 'read'>) => {
    const newMessage: Message = {
      ...message,
      id: Date.now().toString(),
      read: false,
    };
    setMessages(prev => [newMessage, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <DataContext.Provider
      value={{
        candidates,
        recruiters,
        setRecruiters,
        messages,
        notifications,
        addCandidate,
        updateCandidate,
        deleteCandidate,
        sendMessage,
        markNotificationAsRead,
        deleteNotification,
        updateCandidateStatus,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
}
