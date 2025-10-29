export type UserRole = 'admin' | 'recruiter';

export type CandidateStatus = 'Submitted' | 'Pending' | 'L1 Interview' | 'L2 Interview' | 'Interview' | 'Offer' | 'Joined' | 'Rejected';

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  name: string;
}

export interface Candidate {
  id: string;
  name: string;
  position?: string;
  skills?: string[];
  client?: string;
  contact?: string;
  email?: string;
  status: CandidateStatus;
  recruiterId: string;
  recruiterName: string;
  createdAt: string;
  interviewDate?: string;
  notes?: string;
}

export interface Recruiter {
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
    joined: number;
  };
}

export interface RecruiterStats {
  recruiterId: string;
  recruiterName: string;
  totalSubmissions: number;
  interviews: number;
  offers: number;
  joined: number;
}
