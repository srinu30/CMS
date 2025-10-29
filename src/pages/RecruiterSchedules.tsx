import { useState, useEffect, useMemo } from "react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { useData } from "@/contexts/DataContext";
import { Card } from "@/components/ui/card";
import { User, Clock } from "lucide-react";

export default function RecruiterSchedules() {
  const { recruiters, candidates } = useData();
  const [selectedRecruiter, setSelectedRecruiter] = useState<string>("");
  const [backendSchedules, setBackendSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch schedules from backend
  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:5000/api/schedules");
        const data = await res.json();
        setBackendSchedules(data);
      } catch (error) {
        console.error("Error fetching backend schedules:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedules();
  }, []);

  // ✅ Combine local + backend schedules
  const allSchedules = useMemo(() => {
    // Format backend data
    const formattedBackend = backendSchedules.map((item) => ({
      id: item._id,
      name: item.candidate,
      recruiter: item.recruiter,
      status: item.status,
      interviewDate: item.interviewDate,
    }));

    // Format local context data
    const formattedLocal = candidates.map((c) => {
      const recruiterName =
        recruiters.find((r) => r.id === c.recruiterId)?.name || "Unknown";
      return {
        id: c.id,
        name: c.name,
        recruiter: recruiterName,
        status: c.status,
        interviewDate: c.interviewDate,
      };
    });

    return [...formattedBackend, ...formattedLocal];
  }, [backendSchedules, recruiters, candidates]);

  // ✅ Get unique recruiter list (merge backend + local)
  const allRecruiters = useMemo(() => {
    const namesFromContext = recruiters.map((r) => r.name);
    const namesFromBackend = [
      ...new Set(backendSchedules.map((s) => s.recruiter)),
    ];
    return Array.from(new Set([...namesFromContext, ...namesFromBackend]));
  }, [recruiters, backendSchedules]);

  // ✅ Filter schedules by selected recruiter
  const filteredSchedules = useMemo(() => {
    if (!selectedRecruiter) return [];
    return allSchedules.filter(
      (c) =>
        c.recruiter === selectedRecruiter &&
        ["L1 Interview", "L2 Interview", "Interview"].includes(c.status)
    );
  }, [selectedRecruiter, allSchedules]);

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 overflow-y-auto p-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Recruiter Schedules</h1>
          <p className="text-muted-foreground">
            View interview schedules of each recruiter.
          </p>
        </div>

        {/* Recruiter Selector */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-3">Select Recruiter</h2>
          <select
            value={selectedRecruiter}
            onChange={(e) => setSelectedRecruiter(e.target.value)}
            className="w-full md:w-1/2 border p-2 rounded-md bg-background"
          >
            <option value="">-- Select Recruiter --</option>
            {allRecruiters.map((name, i) => (
              <option key={i} value={name}>
                {name}
              </option>
            ))}
          </select>
        </Card>

        {/* Schedule Table */}
        {selectedRecruiter && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">
              Interview Schedules for {selectedRecruiter}
            </h2>

            {loading ? (
              <p>Loading schedules...</p>
            ) : filteredSchedules.length > 0 ? (
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-800">
                    <th className="p-2 border text-left">Candidate</th>
                    <th className="p-2 border text-left">Status</th>
                    <th className="p-2 border text-left">Interview Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSchedules.map((c, i) => (
                    <tr key={i} className="hover:bg-accent/50 border-b">
                      <td className="p-2 border flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        {c.name}
                      </td>
                      <td className="p-2 border capitalize">{c.status}</td>
                      <td className="p-2 border flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        {c.interviewDate
                          ? new Date(c.interviewDate).toLocaleString()
                          : "Not Scheduled"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-center text-muted-foreground mt-4">
                No interviews scheduled for this recruiter.
              </p>
            )}
          </Card>
        )}
      </main>
    </div>
  );
}
