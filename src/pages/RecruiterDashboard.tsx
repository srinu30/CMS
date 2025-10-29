import { useState, useMemo, ChangeEvent } from 'react';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { StatCard } from '@/components/StatCard';
import { Users, Award } from 'lucide-react';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { useNavigate } from 'react-router-dom';
import { Candidate } from '@/types';

export default function RecruiterDashboard() {
  const { candidates } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const statuses = [
    'Submitted',
    'Pending',
    'L1 Interview',
    'L2 Interview',
    'Interview',
    'Offer',
    'Joined',
    'Rejected',
  ];

  // 🔹 Recruiter’s candidates
  const myCandidates = useMemo(
    () => candidates.filter((c) => c.recruiterId === user?.id),
    [candidates, user?.id]
  );

  // 🔹 Apply date filter
  const filteredCandidates = useMemo(() => {
    return myCandidates
      .filter((c) => {
        const date = new Date(c.createdAt);
        const afterStart = startDate ? date >= startDate : true;
        const beforeEnd = endDate ? date <= endDate : true;
        return afterStart && beforeEnd;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [myCandidates, startDate, endDate]);

  // 🔹 Status counts
  const statusCounts: Record<string, number> = {};
  statuses.forEach((status) => {
    statusCounts[status] = filteredCandidates.filter((c) => c.status === status).length;
  });

  const totalCandidates = filteredCandidates.length;
  const successRate =
    totalCandidates > 0 ? ((statusCounts['Joined'] / totalCandidates) * 100).toFixed(2) : '0';

  // 🔹 Charts
  const pipelineData = [
    {
      name: 'Pipeline',
      Submitted: statusCounts['Submitted'],
      Interview:
        statusCounts['Interview'] +
        statusCounts['L1 Interview'] +
        statusCounts['L2 Interview'],
      Offer: statusCounts['Offer'],
      Joined: statusCounts['Joined'],
      Rejected: statusCounts['Rejected'],
    },
  ];

  const pieData = statuses.map((status, i) => ({
    name: status,
    value: statusCounts[status],
    color: `hsl(var(--chart-${(i % 5) + 1}))`,
  }));

  // 🔹 Filter candidates for modal (status + search)
  const displayedCandidates = useMemo(() => {
    let list = statusFilter
      ? filteredCandidates.filter((c) => c.status === statusFilter)
      : filteredCandidates;

    if (searchTerm.trim()) {
      const lower = searchTerm.toLowerCase();
      list = list.filter(
        (c) =>
          c.name?.toLowerCase().includes(lower) ||
          c.email?.toLowerCase().includes(lower) ||
          c.position?.toLowerCase().includes(lower)
      );
    }
    return list;
  }, [filteredCandidates, statusFilter, searchTerm]);

  // 🔹 Pagination logic
  const totalPages = Math.ceil(displayedCandidates.length / itemsPerPage);
  const currentCandidates = displayedCandidates.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleStatCardClick = (status: string | null) => {
    setStatusFilter(status);
    setSearchTerm('');
    setCurrentPage(1);
    setModalOpen(true);
  };

  const handleView = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setViewModalOpen(true);
  };

  const handleEdit = (candidate: Candidate) => {
    setModalOpen(false);
    navigate(`/candidates/edit/${candidate.id}`);
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground overflow-hidden transition-colors duration-300">
      <DashboardSidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="p-6 md:p-8 space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 animate-fade-in">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Recruiter Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome back, {user?.name}! Here's your recruiting overview.
              </p>
            </div>

            {/* Date Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="date"
                className="border border-border bg-background text-foreground rounded px-3 py-2 dark:bg-gray-800 dark:text-gray-100"
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setStartDate(e.target.value ? new Date(e.target.value) : null)
                }
              />
              <input
                type="date"
                className="border border-border bg-background text-foreground rounded px-3 py-2 dark:bg-gray-800 dark:text-gray-100"
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setEndDate(e.target.value ? new Date(e.target.value) : null)
                }
              />
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            <StatCard
              title="Total Candidates"
              value={totalCandidates}
              icon={Users}
              onClick={() => handleStatCardClick(null)}
            />
            {statuses.map((status) => (
              <StatCard
                key={status}
                title={status}
                value={statusCounts[status]}
                icon={Users}
                onClick={() => handleStatCardClick(status)}
              />
            ))}
            <StatCard
              title="Success Rate"
              value={`${successRate}%`}
              icon={Award}
              onClick={() =>
                alert(
                  `Success Rate = (Joined / Total) × 100\nJoined = ${statusCounts['Joined']}\nTotal = ${totalCandidates}`
                )
              }
            />
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6 border border-border shadow-md bg-card dark:bg-gray-900 animate-scale-in">
              <h3 className="text-lg font-semibold mb-4">Candidate Pipeline</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={pipelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                  <XAxis dataKey="name" stroke="currentColor" />
                  <YAxis stroke="currentColor" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Submitted" fill="#6366f1" />
                  <Bar dataKey="Interview" fill="#22c55e" />
                  <Bar dataKey="Offer" fill="#eab308" />
                  <Bar dataKey="Joined" fill="#06b6d4" />
                  <Bar dataKey="Rejected" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-6 border border-border shadow-md bg-card dark:bg-gray-900 animate-scale-in">
              <h3 className="text-lg font-semibold mb-4">Status Breakdown</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* 🔹 Candidate List Modal */}
          <Dialog open={modalOpen} onClose={() => setModalOpen(false)} className="fixed inset-0 z-[9999] flex items-center justify-center">
            <DialogBackdrop className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
            <div className="relative z-[10000] w-full max-w-6xl p-4">
              <DialogPanel className="bg-card dark:bg-gray-900 rounded-lg shadow-xl p-6 overflow-hidden flex flex-col max-h-[90vh] text-foreground">
                <DialogTitle className="text-xl font-bold mb-4">
                  {statusFilter ? `${statusFilter} Candidates` : 'All Candidates'}
                </DialogTitle>

                <div className="mb-4 flex justify-between items-center gap-4">
                  <input
                    type="text"
                    placeholder="Search by name, email, or position..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border border-border bg-background text-foreground px-3 py-2 rounded w-full md:w-1/2 dark:bg-gray-800 dark:text-gray-100"
                  />
                </div>

                <div className="overflow-y-auto border border-border rounded-lg flex-1">
                  <table className="w-full border-collapse">
                    <thead className="sticky top-0 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 z-10">
                      <tr>
                        <th className="p-3 text-left">Name</th>
                        <th className="p-3 text-left">Position</th>
                        <th className="p-3 text-left">Status</th>
                        <th className="p-3 text-left">Email</th>
                        <th className="p-3 text-left">Date Added</th>
                        <th className="p-3 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentCandidates.map((c) => (
                        <tr key={c.id} className="border-b border-border hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                          <td className="p-3">{c.name}</td>
                          <td className="p-3">{c.position || '-'}</td>
                          <td className="p-3">{c.status}</td>
                          <td className="p-3">{c.email}</td>
                          <td className="p-3">
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="p-3 flex gap-2">
                            <Button size="sm" variant="ghost" onClick={() => handleView(c)}>
                              View
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleEdit(c)}>
                              Edit
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex justify-between items-center mt-4 text-foreground">
                  <div>
                    Page {currentPage} of {totalPages || 1}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                      Previous
                    </Button>
                    <Button size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
                      Next
                    </Button>
                  </div>
                </div>

                <div className="mt-6 text-right">
                  <Button onClick={() => setModalOpen(false)}>Close</Button>
                </div>
              </DialogPanel>
            </div>
          </Dialog>

          {/* 🔹 Candidate View Modal */}
          {selectedCandidate && (
            <Dialog open={viewModalOpen} onClose={() => setViewModalOpen(false)} className="fixed inset-0 z-[10000] flex items-center justify-center">
              <DialogBackdrop className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
              <div className="relative z-[10001] w-full max-w-lg p-4">
                <DialogPanel className="bg-card dark:bg-gray-900 rounded-lg shadow-xl p-6 text-foreground">
                  <DialogTitle className="text-xl font-bold mb-4">Candidate Details</DialogTitle>
                  <div className="space-y-2">
                    <p><strong>Name:</strong> {selectedCandidate.name}</p>
                    <p><strong>Email:</strong> {selectedCandidate.email}</p>
                    <p><strong>Position:</strong> {selectedCandidate.position || '-'}</p>
                    <p><strong>Status:</strong> {selectedCandidate.status}</p>
                    <p><strong>Created At:</strong> {new Date(selectedCandidate.createdAt).toLocaleString()}</p>
                    <p><strong>Recruiter ID:</strong> {selectedCandidate.recruiterId || '-'}</p>
                    {selectedCandidate.phone && <p><strong>Phone:</strong> {selectedCandidate.phone}</p>}
                    {selectedCandidate.experience && <p><strong>Experience:</strong> {selectedCandidate.experience} years</p>}
                  </div>
                  <div className="mt-6 text-right">
                    <Button variant="outline" onClick={() => setViewModalOpen(false)}>Close</Button>
                  </div>
                </DialogPanel>
              </div>
            </Dialog>
          )}
        </div>
      </main>
    </div>
  );
}
