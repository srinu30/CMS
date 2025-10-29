import { DashboardSidebar } from '@/components/DashboardSidebar';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useData } from '@/contexts/DataContext';
import { Search, Filter, Download } from 'lucide-react';
import { useEffect, useState } from 'react';

type ExportValue = string | number | boolean | string[] | null | undefined;

// ✅ Helper function: Converts JSON to CSV & triggers download
const exportToCSV = (data: Record<string, ExportValue>[], filename: string) => {
  if (!data || data.length === 0) return;

  const csvRows: string[] = [];
  const headers = Object.keys(data[0]);
  csvRows.push(headers.join(','));

  for (const row of data) {
    const values = headers.map((header) => {
      let val = row[header] ?? '';
      if (Array.isArray(val)) val = val.join('; ');
      if (typeof val === 'string') {
        val = `"${val.replace(/"/g, '""')}"`; // Escape quotes
      }
      return val;
    });
    csvRows.push(values.join(','));
  }

  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export default function AdminCandidates() {
  // const { candidates } = useData();
  const [candidates, setCandidates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/candidates');
        const data = await response.json();
        setCandidates(data);
      } catch (error) {
        console.error('Error fetching candidates:', error);
      }
    };

    fetchCandidates();
  }, []);

  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.client?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // ✅ Extended color palette for all statuses
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Submitted':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'Pending':
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
      case 'L1 Interview':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'L2 Interview':
        return 'bg-pink-500/10 text-pink-500 border-pink-500/20';
      case 'Interview':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'Offer':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'Joined':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'Rejected':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  // ✅ Prepare export data
  const handleExport = () => {
    if (filteredCandidates.length === 0) {
      alert('No candidate data available to export.');
      return;
    }

    const exportData = filteredCandidates.map((c) => ({
      Name: c.name,
      Position: c.position || '',
      Client: c.client || '',
      Skills: c.skills ? c.skills.join(', ') : '',
      Contact: c.contact || '',
      Email: c.email || '',
      Recruiter: c.recruiterName || '',
      Status: c.status || '',
      Remarks: c.notes || '',
    }));

    exportToCSV(exportData, 'candidates_data.csv');
  };

  return (
    <div className='flex min-h-screen bg-background'>
      <DashboardSidebar />
      <div className='flex-1 p-8'>
        <div className='max-w-7xl mx-auto space-y-6 animate-fade-in'>
          <div className='flex justify-between items-center'>
            <div>
              <h1 className='text-4xl font-bold text-foreground'>Candidate Database</h1>
              <p className='text-muted-foreground mt-2'>
                View and manage all candidates across recruiters
              </p>
            </div>
            <Button onClick={handleExport} className='gap-2'>
              <Download className='h-4 w-4' />
              Export Data
            </Button>
          </div>

          <Card>
            <CardHeader>
              <div className='flex flex-col md:flex-row gap-4'>
                <div className='relative flex-1'>
                  <Search className='absolute left-3 top-3 h-4 w-4 text-muted-foreground' />
                  <Input
                    placeholder='Search candidates...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className='pl-10'
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className='w-full md:w-[180px]'>
                    <Filter className='h-4 w-4 mr-2' />
                    <SelectValue placeholder='Filter by status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Status</SelectItem>
                    <SelectItem value='Submitted'>Submitted</SelectItem>
                    <SelectItem value='Pending'>Pending</SelectItem>
                    <SelectItem value='L1 Interview'>L1 Interview</SelectItem>
                    <SelectItem value='L2 Interview'>L2 Interview</SelectItem>
                    <SelectItem value='Interview'>Interview</SelectItem>
                    <SelectItem value='Offer'>Offer</SelectItem>
                    <SelectItem value='Joined'>Joined</SelectItem>
                    <SelectItem value='Rejected'>Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent>
              <div className='rounded-lg border overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Position</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Skills</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Recruiter</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Remarks</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {filteredCandidates.length > 0 ? (
                      filteredCandidates.map((candidate) => (
                        <TableRow
                          key={candidate.id}
                          className='hover:bg-muted/50 transition-colors'
                        >
                          <TableCell className='font-medium'>{candidate.name}</TableCell>
                          <TableCell>{candidate.position}</TableCell>
                          <TableCell>{candidate.client}</TableCell>
                          <TableCell>
                            <div className='flex flex-wrap gap-1'>
                              {candidate.skills.slice(0, 3).map((skill: string) => (
                                <Badge
                                  key={skill}
                                  variant='outline'
                                  className='text-xs border-primary/30 text-primary'
                                >
                                  {skill}
                                </Badge>
                              ))}
                              {candidate.skills.length > 3 && (
                                <Badge variant='outline' className='text-xs'>
                                  +{candidate.skills.length - 3}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{candidate.contact}</TableCell>
                          <TableCell>{candidate.email}</TableCell>
                          <TableCell className='text-muted-foreground'>
                            {candidate.recruiterName}
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(candidate.status)}>
                              {candidate.status}
                            </Badge>
                          </TableCell>
                          <TableCell className='text-sm text-muted-foreground'>
                            {candidate.notes || '-'}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={9} className='text-center py-6 text-muted-foreground'>
                          No candidates found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

