import { useState, useMemo } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { StatCard } from '@/components/StatCard';
import { Users, UserCheck, Calendar, TrendingUp } from 'lucide-react';
import { useData } from '@/contexts/DataContext';
import { Card } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import clsx from 'clsx';

export default function AdminDashboard() {
  const { candidates, recruiters } = useData();
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);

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

  interface LabelProps {
    cx: number;
    cy: number;
    midAngle: number;
    innerRadius: number;
    outerRadius: number;
    percent: number;
    name: string;
  }

  // ✅ Filter candidates by date
  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const candidateDate = new Date(c.createdAt);
      const afterStart = startDate ? candidateDate >= startDate : true;
      const beforeEnd = endDate ? candidateDate <= endDate : true;
      return afterStart && beforeEnd;
    });
  }, [candidates, startDate, endDate]);

  // ✅ Status Counts
  const statusCounts: Record<string, number> = {};
  statuses.forEach((status) => {
    statusCounts[status] = filteredCandidates.filter((c) => c.status === status).length;
  });

  const totalCandidates = filteredCandidates.length;
  const totalInterviews = filteredCandidates.filter((c) =>
    ['L1 Interview', 'L2 Interview', 'Interview'].includes(c.status)
  ).length;
  const successRate =
    totalCandidates > 0
      ? ((statusCounts['Joined'] / totalCandidates) * 100).toFixed(2)
      : '0';

  // ✅ Recruiter Stats
  const recruiterStats = useMemo(() => {
    return recruiters.map((rec) => {
      const recCandidates = filteredCandidates.filter((c) => c.recruiterId === rec.id);
      return {
        name: rec.name.split(' ')[0],
        submissions: recCandidates.length,
        interviews: recCandidates.filter((c) =>
          ['L1 Interview', 'L2 Interview', 'Interview'].includes(c.status)
        ).length,
        offers: recCandidates.filter((c) => c.status === 'Offer').length,
        joined: recCandidates.filter((c) => c.status === 'Joined').length,
        rejected: recCandidates.filter((c) => c.status === 'Rejected').length,
        pending: recCandidates.filter((c) => c.status === 'Pending').length,
        l1: recCandidates.filter((c) => c.status === 'L1 Interview').length,
        l2: recCandidates.filter((c) => c.status === 'L2 Interview').length,
      };
    });
  }, [filteredCandidates, recruiters]);

  const statusData = statuses.map((status, index) => ({
    name: status,
    value: statusCounts[status],
    color: `hsl(var(--chart-${(index % 5) + 1}))`,
  }));

  const displayedCandidates = statusFilter
    ? filteredCandidates.filter((c) => c.status === statusFilter)
    : filteredCandidates;

  // ✅ Donut Chart Labels
  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
    name,
  }: LabelProps) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const percentage = (percent * 100).toFixed(1);

    if (percentage === '0.0') return null;
    return (
      <text
        x={x}
        y={y}
        fill="currentColor"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="text-xs md:text-sm font-semibold"
      >
        {`${name} ${percentage}%`}
      </text>
    );
  };

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 space-y-8">
          {/* ✅ Header */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Admin Dashboard</h1>
              <p className="text-muted-foreground">
                Overview of recruiting operations and real-time performance metrics
              </p>
            </div>

            {/* ✅ Date Filters */}
            <div className="flex items-center gap-2">
              <DatePicker
                selected={startDate}
                onChange={(date: Date) => setStartDate(date)}
                selectsStart
                startDate={startDate}
                endDate={endDate}
                placeholderText="Start Date"
                className="border rounded px-3 py-2"
              />
              <DatePicker
                selected={endDate}
                onChange={(date: Date) => setEndDate(date)}
                selectsEnd
                startDate={startDate}
                endDate={endDate}
                minDate={startDate}
                placeholderText="End Date"
                className="border rounded px-3 py-2"
              />
            </div>
          </div>

          {/* ✅ Stat Cards */}
          <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
            <StatCard
              title="Total Candidates"
              value={totalCandidates}
              icon={Users}
              onClick={() => {
                setStatusFilter(null);
                setModalOpen(true);
              }}
            />
            <StatCard title="Active Recruiters" value={recruiters.length} icon={UserCheck} />
            <StatCard title="Interviews" value={totalInterviews} icon={Calendar} />
            <StatCard
              title="Success Rate"
              value={`${successRate}%`}
              icon={TrendingUp}
              onClick={() =>
                alert(
                  `Success Rate = Joined / Total Candidates * 100\nJoined = ${statusCounts['Joined']}\nTotal = ${totalCandidates}`
                )
              }
            />
            {statuses.map((status) => (
              <StatCard
                key={status}
                title={status}
                value={statusCounts[status]}
                icon={Users}
                onClick={() => {
                  setStatusFilter(status);
                  setModalOpen(true);
                }}
              />
            ))}
          </div>

          {/* ✅ Charts Section */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Bar Chart */}
            <Card className="p-6 shadow-md">
              <h3 className="text-lg font-semibold mb-4">Recruiter Performance</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={recruiterStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="submissions" fill="hsl(var(--chart-1))" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="joined" fill="hsl(var(--chart-2))" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="offers" fill="hsl(var(--chart-3))" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="rejected" fill="hsl(var(--chart-4))" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Donut Chart */}
            <Card className="p-6 shadow-md">
              <h3 className="text-lg font-semibold mb-4 text-center">
                Candidate Status Breakdown
              </h3>
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={120}
                    paddingAngle={3}
                    dataKey="value"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    onMouseEnter={(data) => setHoveredSlice(data.name)}
                    onMouseLeave={() => setHoveredSlice(null)}
                  >
                    {statusData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        stroke="none"
                        style={{
                          filter:
                            hoveredSlice === entry.name
                              ? 'brightness(1.2)'
                              : 'brightness(1)',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* ✅ Recruiter Table */}
          <Card className="p-6 shadow-md">
            <h3 className="text-lg font-semibold mb-4">Recruiter Details</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Recruiter</th>
                    {statuses.map((status) => (
                      <th key={status} className="text-right py-3 px-4">
                        {status}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recruiterStats.map((stat, index) => (
                    <tr key={index} className="border-b hover:bg-accent/50">
                      <td className="py-3 px-4 font-medium">{stat.name}</td>
                      {statuses.map((status) => {
                        const value =
                          status === 'Submitted'
                            ? stat.submissions
                            : status === 'Interview'
                            ? stat.interviews
                            : status === 'Offer'
                            ? stat.offers
                            : status === 'Joined'
                            ? stat.joined
                            : status === 'Rejected'
                            ? stat.rejected
                            : status === 'Pending'
                            ? stat.pending
                            : status === 'L1 Interview'
                            ? stat.l1
                            : stat.l2;
                        return (
                          <td key={status} className="text-right py-3 px-4">
                            {value}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* ✅ Modal */}
          <Dialog open={modalOpen} onClose={() => setModalOpen(false)} className="relative z-50">
            <DialogBackdrop className="fixed inset-0 bg-black/50" />
            <div className="fixed inset-0 flex items-center justify-center p-4">
              <DialogPanel className="relative bg-white dark:bg-gray-900 rounded-lg w-full max-w-4xl p-6 shadow-lg overflow-auto max-h-[80vh]">
                <DialogTitle className="text-xl font-bold mb-4 text-foreground">
                  {statusFilter ? `${statusFilter} Candidates` : 'All Candidates'}
                </DialogTitle>
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-gray-800">
                      <th className="p-2 border">Name</th>
                      <th className="p-2 border">Recruiter</th>
                      <th className="p-2 border">Status</th>
                      <th className="p-2 border">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedCandidates.map((c, i) => (
                      <tr
                        key={i}
                        className={clsx(
                          'hover:bg-gray-200 dark:hover:bg-gray-700',
                          i % 2 === 0 && 'bg-gray-50 dark:bg-gray-800'
                        )}
                      >
                        <td className="p-2 border">{c.name}</td>
                        <td className="p-2 border">
                          {recruiters.find((u) => u.id === c.recruiterId)?.name || 'N/A'}
                        </td>
                        <td className="p-2 border">{c.status}</td>
                        <td className="p-2 border">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-4 text-right">
                  <button
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                  >
                    Close
                  </button>
                </div>
              </DialogPanel>
            </div>
          </Dialog>
        </div>
      </main>
    </div>
  );
}
