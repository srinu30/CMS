import { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { motion } from "framer-motion";
import { Bell, CalendarDays, Clock, UserRound, UsersRound, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Candidate } from "@/types";

interface Schedule {
  id: string;
  recruiterId: string;
  recruiterName: string;
  candidateName: string;
  time: string; // ISO
}

export default function Schedules() {
  const { user } = useAuth();
  const { candidates, recruiters } = useData();

  const [filteredCandidates, setFilteredCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState("");
  const [interviewDate, setInterviewDate] = useState<Date[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  // ✅ Load schedules from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("schedules");
    if (saved) setSchedules(JSON.parse(saved));
  }, []);

  // ✅ Load candidates based on role
  useEffect(() => {
    if (user?.role === "admin") {
      setFilteredCandidates(candidates);
    } else if (user?.role === "recruiter") {
      const myCandidates = candidates.filter((c) => c.recruiterId === user.id);
      setFilteredCandidates(myCandidates);
    }
  }, [user, candidates]);

  // ✅ Save to localStorage whenever updated
  useEffect(() => {
    localStorage.setItem("schedules", JSON.stringify(schedules));
  }, [schedules]);

  // ✅ Handle schedule creation
  const handleSchedule = () => {
    if (!selectedCandidate || interviewDate.length === 0) {
      alert("Please select a candidate and interview date/time.");
      return;
    }

    const candidateObj = filteredCandidates.find((c) => c.id === selectedCandidate);
    if (!candidateObj) return;

    const newSchedule: Schedule = {
      id: Date.now().toString(),
      recruiterId: user?.id || "",
      recruiterName: user?.name || "",
      candidateName: candidateObj.name,
      time: interviewDate[0].toISOString(),
    };

    setSchedules((prev) => [...prev, newSchedule]);
    setSelectedCandidate("");
    setInterviewDate([]);
  };

  // ✅ Delete schedule
  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this schedule?")) {
      setSchedules((prev) => prev.filter((s) => s.id !== id));
    }
  };

  // ✅ Notification 30 minutes before interview
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      schedules.forEach((s) => {
        const interviewTime = new Date(s.time).getTime();
        const diffMinutes = (interviewTime - now) / (1000 * 60);
        if (diffMinutes > 29 && diffMinutes < 31) {
          new Notification("Interview Reminder", {
            body: `Interview with ${s.candidateName} (${s.recruiterName}) in 30 minutes.`,
          });
        }
      });
    }, 60000);
    return () => clearInterval(interval);
  }, [schedules]);

  // ✅ Ask for Notification permission
  useEffect(() => {
    if (Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  // ✅ Get visible schedules for this user
  const visibleSchedules =
    user?.role === "admin"
      ? schedules.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime())
      : schedules
          .filter((s) => s.recruiterId === user?.id)
          .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 transition-all">
      {/* Sidebar */}
      <DashboardSidebar />

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-6xl mx-auto bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 p-8"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <CalendarDays className="w-9 h-9 text-blue-600 dark:text-blue-400" />
              <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">
                {user?.role === "admin"
                  ? "Admin - Interview Schedules"
                  : "Recruiter - Interview Schedules"}
              </h1>
            </div>
          </div>

          {/* Schedule Form (only recruiters can add) */}
          {user?.role === "recruiter" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid md:grid-cols-2 gap-6 mb-10"
            >
              {/* Candidate Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Select Candidate
                </label>
                <div className="relative">
                  <UserRound className="absolute left-3 top-3 text-gray-400" />
                  <select
                    value={selectedCandidate}
                    onChange={(e) => setSelectedCandidate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 text-gray-700 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition-all"
                  >
                    <option value="">-- Choose Candidate --</option>
                    {filteredCandidates.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.position})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date Picker */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Select Interview Time
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-3 text-gray-400" />
                  <DatePicker
                    selected={interviewDate.length > 0 ? interviewDate[0] : null}
                    onChange={(date: Date | null) => setInterviewDate(date ? [date] : [])}
                    showTimeSelect
                    timeIntervals={15}
                    dateFormat="MMMM d, yyyy h:mm aa"
                    minDate={new Date()}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 text-gray-700 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition-all"
                  />
                </div>
              </div>

              <div className="md:col-span-2 flex justify-end">
                <Button
                  onClick={handleSchedule}
                  className="px-8 py-3 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold shadow-lg transition-all duration-300"
                >
                  Schedule Interview
                </Button>
              </div>
            </motion.div>
          )}

          {/* Upcoming Interviews */}
          <div>
            <h2 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-6 flex items-center space-x-2">
              <Clock className="w-5 h-5 text-blue-500" />
              <span>Upcoming Interviews</span>
            </h2>

            {visibleSchedules.length === 0 ? (
              <p className="text-gray-500 text-sm italic text-center py-6">
                No upcoming interviews.
              </p>
            ) : (
              <div className="space-y-4">
                {visibleSchedules.map((s, index) => (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="relative bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between shadow-md hover:shadow-lg transition-all"
                  >
                    <div>
                      <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                        {s.candidateName}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(s.time).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                        <UsersRound className="w-4 h-4 text-blue-400" />
                        {s.recruiterName}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      <Trash2
                        onClick={() => handleDelete(s.id)}
                        className="w-5 h-5 text-red-500 hover:text-red-600 cursor-pointer"
                      />
                    </div>

                    <span className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-blue-500 to-indigo-500 rounded-l-xl"></span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
