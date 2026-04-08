import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { UserCog, Plus, Search } from 'lucide-react';

export default function Employees() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showDialog, setShowDialog] = useState(false);
  const [showBranchDialog, setShowBranchDialog] = useState(false);
  const [branches, setBranches] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', email: '', phone: '', role: 'cashier', branch_id: '', salary: '', joining_date: '', username: '', password: ''
  });
  const [branchForm, setBranchForm] = useState({ branch_name: '', address: '', city: '', state: '', contact_number: '', manager_name: '' });

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const data = await api.employees.list({ page, limit: 10, search, role: role !== 'all' ? role : undefined });
      setEmployees(data.employees || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching employees:', error);
      } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEmployees(); }, [page, search, role]);

  useEffect(() => {
    const fetchBranches = async () => {
      const data = await api.employees.branches.list({ limit: 100 });
      setBranches(data.branches || []);
    };
    fetchBranches();
  }, []);

  const handleSubmit = async () => {
    try {
      await api.employees.create({ ...formData, salary: parseFloat(formData.salary), branch_id: formData.branch_id || null });
      setShowDialog(false);
      setFormData({ first_name: '', last_name: '', email: '', phone: '', role: 'cashier', branch_id: '', salary: '', joining_date: '', username: '', password: '' });
      fetchEmployees();
    } catch (error) {
      console.error('Error creating employee:', error);
      }
  };

  const handleBranchSubmit = async () => {
    try {
      await api.employees.branches.create(branchForm);
      setShowBranchDialog(false);
      setBranchForm({ branch_name: '', address: '', city: '', state: '', contact_number: '', manager_name: '' });
      const data = await api.employees.branches.list({ limit: 100 });
      setBranches(data.branches || []);
    } catch (error) {
      console.error('Error creating branch:', error);
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employees & Branches</h1>
          <p className="text-gray-500">Manage employees and bank branches</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowBranchDialog(true)}><Plus className="w-4 h-4 mr-2" /> Add Branch</Button>
          <Button onClick={() => setShowDialog(true)}><Plus className="w-4 h-4 mr-2" /> Add Employee</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {branches.slice(0, 3).map((branch) => (
          <Card key={branch.branch_id}>
            <CardContent className="p-6">
              <h3 className="font-bold text-lg">{branch.branch_name}</h3>
              <p className="text-sm text-gray-500 mt-1">{branch.city}, {branch.state}</p>
              <p className="text-sm mt-2">IFSC: {branch.ifsc_code}</p>
              <p className="text-sm">Manager: {branch.manager_name}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="Search by name, code, email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Role" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
                <SelectItem value="cashier">Cashier</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => <TableRow key={i}>{[...Array(7)].map((_, j) => <TableCell key={j}><div className="h-4 bg-gray-200 rounded animate-pulse" /></TableCell>)}</TableRow>)
              ) : employees.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-gray-500">No employees found</TableCell></TableRow>
              ) : employees.map((emp) => (
                <TableRow key={emp.employee_id}>
                  <TableCell className="font-mono text-xs">{emp.employee_code}</TableCell>
                  <TableCell className="font-medium">{emp.first_name} {emp.last_name}</TableCell>
                  <TableCell>{emp.email}</TableCell>
                  <TableCell>{emp.phone}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      emp.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                      emp.role === 'manager' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {emp.role}
                    </span>
                  </TableCell>
                  <TableCell>{emp.branch?.branch_name || '-'}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${emp.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}`}>
                      {emp.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</Button>
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Add New Employee</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2"><Label>First Name</Label><Input value={formData.first_name} onChange={(e) => setFormData({...formData, first_name: e.target.value})} /></div>
            <div className="space-y-2"><Label>Last Name</Label><Input value={formData.last_name} onChange={(e) => setFormData({...formData, last_name: e.target.value})} /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} /></div>
            <div className="space-y-2"><Label>Role</Label><Select value={formData.role} onValueChange={(v) => setFormData({...formData, role: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="admin">Admin</SelectItem><SelectItem value="manager">Manager</SelectItem><SelectItem value="cashier">Cashier</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Branch</Label><Select value={formData.branch_id} onValueChange={(v) => setFormData({...formData, branch_id: v})}><SelectTrigger><SelectValue placeholder="Select Branch" /></SelectTrigger><SelectContent>{branches.map((b) => <SelectItem key={b.branch_id} value={b.branch_id}>{b.branch_name}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Salary</Label><Input type="number" value={formData.salary} onChange={(e) => setFormData({...formData, salary: e.target.value})} /></div>
            <div className="space-y-2"><Label>Joining Date</Label><Input type="date" value={formData.joining_date} onChange={(e) => setFormData({...formData, joining_date: e.target.value})} /></div>
            <div className="space-y-2"><Label>Username</Label><Input value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} /></div>
            <div className="space-y-2"><Label>Password</Label><Input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleSubmit}>Create Employee</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showBranchDialog} onOpenChange={setShowBranchDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New Branch</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Branch Name</Label><Input value={branchForm.branch_name} onChange={(e) => setBranchForm({...branchForm, branch_name: e.target.value})} /></div>
            <div className="space-y-2"><Label>Address</Label><Input value={branchForm.address} onChange={(e) => setBranchForm({...branchForm, address: e.target.value})} /></div>
            <div className="space-y-2"><Label>City</Label><Input value={branchForm.city} onChange={(e) => setBranchForm({...branchForm, city: e.target.value})} /></div>
            <div className="space-y-2"><Label>State</Label><Input value={branchForm.state} onChange={(e) => setBranchForm({...branchForm, state: e.target.value})} /></div>
            <div className="space-y-2"><Label>Contact Number</Label><Input value={branchForm.contact_number} onChange={(e) => setBranchForm({...branchForm, contact_number: e.target.value})} /></div>
            <div className="space-y-2"><Label>Manager Name</Label><Input value={branchForm.manager_name} onChange={(e) => setBranchForm({...branchForm, manager_name: e.target.value})} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowBranchDialog(false)}>Cancel</Button><Button onClick={handleBranchSubmit}>Create Branch</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}