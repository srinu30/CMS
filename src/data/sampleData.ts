import { User, Candidate } from '@/types';

// -----------------------------
// Define Client type
// -----------------------------
interface Client {
  id: string;
  companyName: string;
  position: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
}

// -----------------------------
// Define Recruiter type for stats
// -----------------------------
interface RecruiterSample {
  id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  profileImage?: string;
  specialization?: string;
  experience?: string;
  bio?: string;
  stats: {
    totalSubmissions: number;
    interviews: number;
    offers: number;
    joined?: number;
  };
}

// -----------------------------
// Users Data
// -----------------------------
export const users: User[] = [
  { id: 'admin-1', username: 'admin', password: 'admin123', role: 'admin', name: 'Administrator' },
  { id: 'rec-1', username: 'sandeep', password: 'pass123', role: 'recruiter', name: 'Sandeep Kumar' },
  { id: 'rec-2', username: 'alice', password: 'pass123', role: 'recruiter', name: 'Alice Johnson' },
  { id: 'rec-3', username: 'lisa', password: 'pass123', role: 'recruiter', name: 'Lisa Chen' },
  { id: 'rec-4', username: 'john', password: 'pass123', role: 'recruiter', name: 'John Smith' },
  { id: 'rec-5', username: 'rahul', password: 'pass123', role: 'recruiter', name: 'Rahul Sharma' },
  { id: 'rec-6', username: 'priya', password: 'pass123', role: 'recruiter', name: 'Priya Patel' },
  { id: 'rec-7', username: 'mohan', password: 'pass123', role: 'recruiter', name: 'Mohan Das' },
  { id: 'rec-8', username: 'anita', password: 'pass123', role: 'recruiter', name: 'Anita Roy' },
  { id: 'rec-9', username: 'rohit', password: 'pass123', role: 'recruiter', name: 'Rohit Verma' },
  { id: 'rec-10', username: 'kavya', password: 'pass123', role: 'recruiter', name: 'Kavya Menon' },
];

// -----------------------------
// Clients Data (typed)
// -----------------------------
export const client: Client[] = [
  { id: 'client-1', companyName: 'TechNova Solutions', position: 'Java Developer', contactName: 'Arjun Mehta', contactEmail: 'arjun@technova.com', contactPhone: '+91 9876543210' },
  { id: 'client-2', companyName: 'PixelCraft Studios', position: 'UI/UX Designer', contactName: 'Meera Kapoor', contactEmail: 'meera@pixelcraft.com', contactPhone: '+91 9123456780' },
  { id: 'client-3', companyName: 'DataMinds Analytics', position: 'Data Analyst', contactName: 'Ravi Iyer', contactEmail: 'ravi@dataminds.com', contactPhone: '+91 9988776655' },
  { id: 'client-4', companyName: 'CloudSphere Ltd.', position: 'DevOps Engineer', contactName: 'Neha Reddy', contactEmail: 'neha@cloudsphere.com', contactPhone: '+91 9090909090' },
  { id: 'client-5', companyName: 'InnoSoft Global', position: 'Full Stack Developer', contactName: 'Vikas Singh', contactEmail: 'vikas@innosoft.com', contactPhone: '+91 9345678912' },
  { id: 'client-6', companyName: 'BrightEdge Systems', position: 'QA Engineer', contactName: 'Sonia Das', contactEmail: 'sonia@brightedge.com', contactPhone: '+91 9012345678' },
  { id: 'client-7', companyName: 'FinTrack Corp.', position: 'Business Analyst', contactName: 'Kunal Sharma', contactEmail: 'kunal@fintrack.com', contactPhone: '+91 9321456789' },
  { id: 'client-8', companyName: 'AlphaWorks Pvt Ltd.', position: 'Backend Developer', contactName: 'Ananya Gupta', contactEmail: 'ananya@alphaworks.com', contactPhone: '+91 9567890123' },
  { id: 'client-9', companyName: 'NextGen Products', position: 'Product Manager', contactName: 'Rohit Nair', contactEmail: 'rohit@nextgen.com', contactPhone: '+91 9876123456' },
  { id: 'client-10', companyName: 'Visionary Labs', position: 'Frontend Developer', contactName: 'Sneha Kulkarni', contactEmail: 'sneha@visionarylabs.com', contactPhone: '+91 9234567890' },
];

// -----------------------------
// Skill Sets / Random Data
// -----------------------------
const skillSets = [
  ['Java', 'Spring Boot', 'MySQL'],
  ['React', 'TypeScript', 'CSS'],
  ['Python', 'SQL', 'Tableau'],
  ['Figma', 'Adobe XD', 'Sketch'],
  ['Node.js', 'Express', 'MongoDB'],
  ['React', 'Node.js', 'PostgreSQL'],
  ['Docker', 'Kubernetes', 'AWS'],
  ['Selenium', 'Jest', 'Cypress'],
  ['Agile', 'Jira', 'Product Strategy'],
  ['SQL', 'Excel', 'Business Intelligence'],
  ['Angular', 'RxJS', 'NgRx'],
  ['Vue.js', 'Vuex', 'Nuxt'],
  ['Python', 'Django', 'PostgreSQL'],
];

const firstNames = ['John', 'Alice', 'Michael', 'Emma', 'David', 'Sarah', 'James', 'Lisa', 'Robert', 'Maria', 'William', 'Jennifer', 'Richard', 'Linda', 'Thomas'];
const lastNames = ['Doe', 'Brown', 'Smith', 'Wilson', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Garcia', 'Martinez', 'Robinson'];

const statuses: Array<'Submitted' | 'Interview' | 'Offer' | 'Joined'> = ['Submitted', 'Interview', 'Offer', 'Joined'];

// -----------------------------
// Candidate Generator
// -----------------------------
function generateCandidatesForRecruiter(recruiterId: string, recruiterName: string, count: number, startId: number): Candidate[] {
  const candidates: Candidate[] = [];
  let clientIndex = 0;

  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const clientData = client[clientIndex];
    clientIndex = (clientIndex + 1) % client.length;

    const skills = skillSets[Math.floor(Math.random() * skillSets.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 60));

    const interviewDate =
      status === 'Interview' || status === 'Offer' || status === 'Joined'
        ? new Date(date.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        : undefined;

    const candidate: Candidate = {
      id: `cand-${startId + i}`,
      name: `${firstName} ${lastName}`,
      position: clientData.position,
      client: clientData.companyName,
      skills,
      status,
      recruiterId,
      recruiterName,
      contact: clientData.contactPhone,
      email: clientData.contactEmail,
      createdAt: date.toISOString(),
      interviewDate,
      notes: 'Strong candidate with relevant experience',
    };

    candidates.push(candidate);
  }

  return candidates;
}

// -----------------------------
// Initial Candidates
// -----------------------------
export const initialCandidates: Candidate[] = [
  ...generateCandidatesForRecruiter('rec-1', 'Sandeep Kumar', 13, 1),
  ...generateCandidatesForRecruiter('rec-2', 'Alice Johnson', 12, 14),
  ...generateCandidatesForRecruiter('rec-3', 'Lisa Chen', 13, 26),
  ...generateCandidatesForRecruiter('rec-4', 'John Smith', 12, 39),
  ...generateCandidatesForRecruiter('rec-5', 'Rahul Sharma', 13, 51),
  ...generateCandidatesForRecruiter('rec-6', 'Priya Patel', 12, 64),
  ...generateCandidatesForRecruiter('rec-7', 'Mohan Das', 13, 76),
  ...generateCandidatesForRecruiter('rec-8', 'Anita Roy', 12, 89),
  ...generateCandidatesForRecruiter('rec-9', 'Rohit Verma', 13, 101),
  ...generateCandidatesForRecruiter('rec-10', 'Kavya Menon', 12, 114),
];

// -----------------------------
// Recruiter Stats
// -----------------------------
export const sampleRecruiters: RecruiterSample[] = users
  .filter((u) => u.role === 'recruiter')
  .map((u) => {
    const userCandidates = initialCandidates.filter((c) => c.recruiterId === u.id);
    const stats = {
      totalSubmissions: userCandidates.length,
      interviews: userCandidates.filter((c) => c.status === 'Interview').length,
      offers: userCandidates.filter((c) => c.status === 'Offer').length,
      joined: userCandidates.filter((c) => c.status === 'Joined').length,
    };

    return {
      id: u.id,
      username: u.username,
      name: u.name,
      email: `${u.username}@recruiterhub.com`,
      phone: `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`,
      password: u.password,
      role: u.role,
      stats,
    };
  });
