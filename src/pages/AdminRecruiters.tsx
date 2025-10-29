import React, { useState } from "react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useData } from "@/contexts/DataContext";
import { Recruiter } from "@/types";
import {
  UserPlus,
  Search,
  Mail,
  Phone,
  TrendingUp,
  X,
  Download,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// ---- Performance Row Type ----
interface PerformanceRow {
  date: string;
  submissions: number;
  interviews: number;
  offers: number;
}

export default function AdminRecruiters() {
  const { recruiters, setRecruiters } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const [selectedRecruiter, setSelectedRecruiter] = useState<Recruiter | null>(
    null
  );

  const [newRecruiter, setNewRecruiter] = useState({
    name: "",
    email: "",
    phone: "",
    username: "",
    password: "",
  });

  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [performanceData, setPerformanceData] = useState<PerformanceRow[]>([]);

  const filteredRecruiters = recruiters.filter(
    (r: Recruiter) =>
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddRecruiter = () => {
    if (!newRecruiter.name || !newRecruiter.email) {
      alert("Please fill all required fields.");
      return;
    }

    const newEntry: Recruiter = {
      id: `rec-${Date.now()}`,
      name: newRecruiter.name,
      email: newRecruiter.email,
      phone: newRecruiter.phone,
      username: newRecruiter.username,
      password: newRecruiter.password,
      role: "recruiter",
      stats: { totalSubmissions: 0, interviews: 0, offers: 0, joined: 0 },
    };

    setRecruiters([...recruiters, newEntry]);
    setShowModal(false);
    setNewRecruiter({
      name: "",
      email: "",
      phone: "",
      username: "",
      password: "",
    });
  };

  // ---- Mock Performance Data Generator ----
  const generatePerformanceData = (
    recruiter: Recruiter,
    start: string,
    end: string
  ): PerformanceRow[] => {
    const startDt = new Date(start);
    const endDt = new Date(end);
    const data: PerformanceRow[] = [];

    // Loop through each day in the range
    for (
      let d = new Date(startDt);
      d <= endDt;
      d.setDate(d.getDate() + 1)
    ) {
      const dateStr = d.toISOString().split("T")[0];
      data.push({
        date: dateStr,
        submissions: Math.floor(Math.random() * 10 + 1),
        interviews: Math.floor(Math.random() * 5),
        offers: Math.floor(Math.random() * 2),
      });
    }

    return data;
  };

  const handleViewPerformance = (recruiter: Recruiter) => {
    setSelectedRecruiter(recruiter);
    setShowPerformanceModal(true);
    setStartDate("");
    setEndDate("");
    setPerformanceData([]);
  };

  const handleGenerateReport = () => {
    if (!startDate || !endDate || !selectedRecruiter) {
      alert("Please select both start and end dates.");
      return;
    }

    const data = generatePerformanceData(selectedRecruiter, startDate, endDate);
    setPerformanceData(data);
  };

  const downloadPDF = () => {
    if (!selectedRecruiter || performanceData.length === 0) {
      alert("Please generate report before downloading.");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Recruiter Performance Report", 14, 20);
    doc.setFontSize(12);
    doc.text(`Recruiter: ${selectedRecruiter.name}`, 14, 30);
    doc.text(`Email: ${selectedRecruiter.email}`, 14, 36);
    doc.text(`Phone: ${selectedRecruiter.phone}`, 14, 42);
    doc.text(`Period: ${startDate} to ${endDate}`, 14, 48);

    autoTable(doc, {
      startY: 55,
      head: [["Date", "Submissions", "Interviews", "Offers"]],
      body: performanceData.map((d) => [
        d.date,
        d.submissions,
        d.interviews,
        d.offers,
      ]),
    });

    doc.save(`${selectedRecruiter.name}_Performance_${startDate}_to_${endDate}.pdf`);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <div className="flex-1 p-8">
        <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-foreground">Recruiters</h1>
              <p className="text-muted-foreground mt-2">
                Manage your recruitment team
              </p>
            </div>
            <Button className="gap-2" onClick={() => setShowModal(true)}>
              <UserPlus className="h-4 w-4" />
              Add Recruiter
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search recruiters..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Recruiter Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecruiters.map((recruiter: Recruiter, index: number) => (
              <Card
                key={recruiter.username}
                className="hover-scale animate-slide-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{recruiter.name}</CardTitle>
                    <Badge variant="secondary">Active</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    {recruiter.email}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    {recruiter.phone}
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Total Candidates:
                      </span>
                      <span className="font-semibold">
                        {recruiter.stats?.totalSubmissions ?? 0}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Interviews:</span>
                      <span className="font-semibold">
                        {recruiter.stats?.interviews ?? 0}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Offers:</span>
                      <span className="font-semibold text-primary">
                        {recruiter.stats?.offers ?? 0}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Joined:</span>
                      <span className="font-semibold text-green-600">
                        {recruiter.stats?.joined ?? 0}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    onClick={() => handleViewPerformance(recruiter)}
                  >
                    <TrendingUp className="h-4 w-4" />
                    View Performance
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Add Recruiter Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg w-full max-w-md p-6 relative animate-fade-in">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-2xl font-semibold mb-4">Add New Recruiter</h2>
            <div className="space-y-3">
              <Input
                placeholder="Full Name"
                value={newRecruiter.name}
                onChange={(e) =>
                  setNewRecruiter({ ...newRecruiter, name: e.target.value })
                }
              />
              <Input
                placeholder="Email"
                value={newRecruiter.email}
                onChange={(e) =>
                  setNewRecruiter({ ...newRecruiter, email: e.target.value })
                }
              />
              <Input
                placeholder="Phone"
                value={newRecruiter.phone}
                onChange={(e) =>
                  setNewRecruiter({ ...newRecruiter, phone: e.target.value })
                }
              />
              <Input
                placeholder="Username"
                value={newRecruiter.username}
                onChange={(e) =>
                  setNewRecruiter({ ...newRecruiter, username: e.target.value })
                }
              />
              <Input
                type="password"
                placeholder="Password"
                value={newRecruiter.password}
                onChange={(e) =>
                  setNewRecruiter({ ...newRecruiter, password: e.target.value })
                }
              />
              <div className="flex justify-end gap-3 pt-3">
                <Button variant="outline" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddRecruiter}>Add</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recruiter Performance Modal */}
      {showPerformanceModal && selectedRecruiter && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex justify-center items-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg w-full max-w-3xl p-6 relative animate-fade-in overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setShowPerformanceModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-2xl font-bold mb-2 text-center">
              {selectedRecruiter.name} - Performance
            </h2>
            <p className="text-center text-muted-foreground mb-6">
              Select a date range to view performance data
            </p>

            {/* Date Range Selectors */}
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-6">
              <div className="flex flex-col">
                <label className="text-sm mb-1">From</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="flex flex-col">
                <label className="text-sm mb-1">To</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <Button onClick={handleGenerateReport}>Generate</Button>
            </div>

            {/* Table Display */}
            {performanceData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border text-sm">
                  <thead className="bg-gray-100 dark:bg-gray-800">
                    <tr>
                      <th className="p-2 border">Date</th>
                      <th className="p-2 border">Submissions</th>
                      <th className="p-2 border">Interviews</th>
                      <th className="p-2 border">Offers</th>
                    </tr>
                  </thead>
                  <tbody>
                    {performanceData.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="p-2 border text-center">{row.date}</td>
                        <td className="p-2 border text-center">{row.submissions}</td>
                        <td className="p-2 border text-center">{row.interviews}</td>
                        <td className="p-2 border text-center">{row.offers}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-muted-foreground">
                No data available. Please select a date range and click Generate.
              </p>
            )}

            <div className="flex justify-center mt-6 gap-3">
              <Button variant="outline" onClick={() => setShowPerformanceModal(false)}>
                Close
              </Button>
              <Button onClick={downloadPDF} className="gap-2">
                <Download className="h-4 w-4" /> Download PDF
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
