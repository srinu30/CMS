import { useState } from 'react';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { CandidateStatus, Candidate } from '@/types';
import { useToast } from '@/hooks/use-toast';

export default function RecruiterCandidates() {
  const { candidates, addCandidate, updateCandidate, deleteCandidate } = useData();
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    position: '',
    skills: '',
    client: '',
    contact: '',
    email: '',
    status: 'Submitted' as CandidateStatus,
    notes: '',
  });

  const myCandidates = candidates.filter(c => c.recruiterId === user?.id);

  const filteredCandidates = myCandidates.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.skills.some((s: string) => s.toLowerCase().includes(searchTerm.toLowerCase())) ||
    c.client?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    if (!formData.name || !formData.position || !formData.skills || !formData.client || !formData.contact || !formData.email) {
      toast({
        title: 'Missing fields',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    addCandidate({
      name: formData.name,
      position: formData.position,
      skills: formData.skills.split(',').map(s => s.trim()),
      client: formData.client,
      contact: formData.contact,
      email: formData.email,
      status: formData.status,
      recruiterId: user?.id || '',
      recruiterName: user?.name || '',
      createdAt: new Date().toISOString().split('T')[0],
      notes: formData.notes,
    });

    toast({
      title: 'Candidate added',
      description: `${formData.name} has been added successfully`,
    });

    setIsAddDialogOpen(false);
    setFormData({
      name: '',
      position: '',
      skills: '',
      client: '',
      contact: '',
      email: '',
      status: 'Submitted',
      notes: '',
    });
  };

  const handleEdit = () => {
    if (!selectedCandidate) return;

    updateCandidate(selectedCandidate, {
      name: formData.name,
      position: formData.position,
      skills: formData.skills.split(',').map(s => s.trim()),
      client: formData.client,
      contact: formData.contact,
      email: formData.email,
      status: formData.status,
      notes: formData.notes,
    });

    toast({
      title: 'Candidate updated',
      description: 'Changes saved successfully',
    });

    setIsEditDialogOpen(false);
    setSelectedCandidate(null);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      deleteCandidate(id);
      toast({
        title: 'Candidate deleted',
        description: `${name} has been removed`,
      });
    }
  };

  const openEditDialog = (candidate: Candidate) => {
    setSelectedCandidate(candidate.id);
    setFormData({
      name: candidate.name,
      position: candidate.position,
      skills: candidate.skills.join(', '),
      client: candidate.client || '',
      contact: candidate.contact || '',
      email: candidate.email || '',
      status: candidate.status,
      notes: candidate.notes || '',
    });
    setIsEditDialogOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="p-8 space-y-6">
          <div className="flex items-center justify-between animate-fade-in">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">My Candidates</h1>
              <p className="text-muted-foreground">Manage and track your candidate pipeline</p>
            </div>
            <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Candidate
            </Button>
          </div>

          <Card className="p-6 glass-effect border-none shadow-md animate-scale-in">
            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search candidates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium">Candidate</th>
                    <th className="text-left py-3 px-4 font-medium">Position</th>
                    <th className="text-left py-3 px-4 font-medium">Client</th>
                    <th className="text-left py-3 px-4 font-medium">Skills</th>
                    <th className="text-left py-3 px-4 font-medium">Contact</th>
                    <th className="text-left py-3 px-4 font-medium">Email</th>
                    <th className="text-left py-3 px-4 font-medium">Status</th>
                    <th className="text-left py-3 px-4 font-medium">Remarks</th>
                    <th className="text-right py-3 px-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCandidates.map((candidate) => (
                    <tr key={candidate.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                      <td className="py-3 px-4 font-medium">{candidate.name}</td>
                      <td className="py-3 px-4">{candidate.position}</td>
                      <td className="py-3 px-4">{candidate.client}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {candidate.skills.map((skill: string, idx: number) => (
                            <span key={idx} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">{candidate.contact}</td>
                      <td className="py-3 px-4">{candidate.email}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                          ${candidate.status === 'Submitted' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : ''}
                          ${candidate.status === 'Interview' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : ''}
                          ${candidate.status === 'Offer' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : ''}
                          ${candidate.status === 'Joined' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : ''}
                          ${candidate.status === 'Rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' : ''}
                          ${candidate.status === 'L1 Interview' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' : ''}
                          ${candidate.status === 'L2 Interview' ? 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200' : ''}
                          ${candidate.status === 'Pending' ? 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200' : ''}
                        `}
                        >
                          {candidate.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">{candidate.notes || '-'}</td>
                      <td className="text-right py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => openEditDialog(candidate)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(candidate.id, candidate.name)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </main>

      {/* -------------------- ADD CANDIDATE DIALOG -------------------- */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Candidate</DialogTitle>
            <DialogDescription>Enter candidate details to add to your pipeline</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
            <Label>Candidate Information</Label>
            <Input placeholder="Name *" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            <Input placeholder="Position *" value={formData.position} onChange={(e) => setFormData({ ...formData, position: e.target.value })} />
            <Input placeholder="Client *" value={formData.client} onChange={(e) => setFormData({ ...formData, client: e.target.value })} />
            <Input placeholder="Skills (comma separated) *" value={formData.skills} onChange={(e) => setFormData({ ...formData, skills: e.target.value })} />
            <Input placeholder="Contact *" value={formData.contact} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} />
            <Input placeholder="Email *" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(value: CandidateStatus) => setFormData({ ...formData, status: value })}>
                <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Submitted">Submitted</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="L1 Interview">L1 Interview</SelectItem>
                  <SelectItem value="L2 Interview">L2 Interview</SelectItem>
                  <SelectItem value="Interview">Interview</SelectItem>
                  <SelectItem value="Offer">Offer</SelectItem>
                  <SelectItem value="Joined">Joined</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Input
                id="remarks"
                placeholder="Add remarks or additional info..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Add Candidate</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* -------------------- EDIT CANDIDATE DIALOG -------------------- */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Candidate</DialogTitle>
            <DialogDescription>Update candidate details and remarks</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
            <Input placeholder="Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            <Input placeholder="Position" value={formData.position} onChange={(e) => setFormData({ ...formData, position: e.target.value })} />
            <Input placeholder="Client" value={formData.client} onChange={(e) => setFormData({ ...formData, client: e.target.value })} />
            <Input placeholder="Skills (comma separated)" value={formData.skills} onChange={(e) => setFormData({ ...formData, skills: e.target.value })} />
            <Input placeholder="Contact" value={formData.contact} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} />
            <Input placeholder="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(value: CandidateStatus) => setFormData({ ...formData, status: value })}>
                <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Submitted">Submitted</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="L1 Interview">L1 Interview</SelectItem>
                  <SelectItem value="L2 Interview">L2 Interview</SelectItem>
                  <SelectItem value="Interview">Interview</SelectItem>
                  <SelectItem value="Offer">Offer</SelectItem>
                  <SelectItem value="Joined">Joined</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-remarks">Remarks</Label>
              <Input
                id="edit-remarks"
                placeholder="Add remarks about candidate status"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
