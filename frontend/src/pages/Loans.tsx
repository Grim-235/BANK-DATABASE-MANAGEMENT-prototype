import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Calculator, Plus } from 'lucide-react';

export default function Loans() {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [type, setType] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEMIDialog, setShowEMIDialog] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<any>(null);
  const [emiResult, setEmiResult] = useState<any>(null);
  const [schedule, setSchedule] = useState<any>(null);
  const [customers, setCustomers] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loanStats, setLoanStats] = useState<any>(null);
  const [formData, setFormData] = useState({
    customer_id: '', account_id: '', loan_type: 'personal', principal_amount: '', tenure_months: '', purpose: ''
  });
  const [emiCalc, setEmiCalc] = useState({ principal_amount: '', tenure_months: '', loan_type: 'personal' });

  const fetchLoans = async () => {
    setLoading(true);
    try {
      const data = await api.loans.list({ page, limit: 10, status: status !== 'all' ? status : undefined, type: type !== 'all' ? type : undefined });
      setLoans(data.loans || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching loans:', error);
      } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLoans(); }, [page, status, type]);

  useEffect(() => {
    const fetchData = async () => {
      const [c, a, s] = await Promise.all([
        api.customers.list({ limit: 100 }),
        api.accounts.list({ limit: 100 }),
        api.loans.stats()
      ]);
      setCustomers(c.customers || []);
      setAccounts(a.accounts || []);
      setLoanStats(s);
    };
    fetchData();
  }, []);

  const handleSubmit = async () => {
    try {
      await api.loans.create({ ...formData, principal_amount: parseFloat(formData.principal_amount), tenure_months: parseInt(formData.tenure_months) });
      setShowCreateDialog(false);
      setFormData({ customer_id: '', account_id: '', loan_type: 'personal', principal_amount: '', tenure_months: '', purpose: '' });
      fetchLoans();
    } catch (error) {
      console.error('Error creating loan:', error);
      }
  };

  const handleCalculateEMI = async () => {
    const result = await api.loans.calculateEMI({ ...emiCalc, principal_amount: parseFloat(emiCalc.principal_amount), tenure_months: parseInt(emiCalc.tenure_months) });
    setEmiResult(result);
  };

  const handleViewSchedule = async (loanId: number) => {
    const data = await api.loans.getEMISchedule(loanId);
    setSchedule(data);
    setShowScheduleDialog(true);
  };

  const handleStatusChange = async (loanId: number, newStatus: string) => {
    await api.loans.updateStatus(loanId, newStatus);
    fetchLoans();
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Loans</h1>
          <p className="text-gray-500">Manage loan applications and EMI</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowEMIDialog(true)}><Calculator className="w-4 h-4 mr-2" /> EMI Calculator</Button>
          <Button onClick={() => setShowCreateDialog(true)}><Plus className="w-4 h-4 mr-2" /> New Loan</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-6"><p className="text-sm text-gray-500">Total Loans</p><p className="text-2xl font-bold">{loanStats?.total_loans || 0}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-sm text-gray-500">Active Loans</p><p className="text-2xl font-bold text-emerald-600">{loanStats?.active_loans || 0}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-sm text-gray-500">Total Disbursed</p><p className="text-2xl font-bold">{formatCurrency(loanStats?.total_disbursed || 0)}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-sm text-gray-500">Total Outstanding</p><p className="text-2xl font-bold text-red-600">{formatCurrency(loanStats?.total_outstanding || 0)}</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="disbursed">Disbursed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="home">Home</SelectItem>
                <SelectItem value="vehicle">Vehicle</SelectItem>
                <SelectItem value="education">Education</SelectItem>
                <SelectItem value="gold">Gold</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow><TableHead>ID</TableHead><TableHead>Customer</TableHead><TableHead>Type</TableHead><TableHead>Principal</TableHead><TableHead>EMI</TableHead><TableHead>Tenure</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => <TableRow key={i}>{[...Array(8)].map((_, j) => <TableCell key={j}><div className="h-4 bg-gray-200 rounded animate-pulse" /></TableCell>)}</TableRow>)
              ) : loans.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-gray-500">No loans found</TableCell></TableRow>
              ) : loans.map((loan) => (
                <TableRow key={loan.loan_id}>
                  <TableCell className="font-mono text-xs">LN{loan.loan_id}</TableCell>
                  <TableCell>{loan.customer?.first_name} {loan.customer?.last_name}</TableCell>
                  <TableCell className="capitalize">{loan.loan_type}</TableCell>
                  <TableCell>{formatCurrency(loan.principal_amount)}</TableCell>
                  <TableCell>{formatCurrency(loan.emi_amount)}</TableCell>
                  <TableCell>{loan.tenure_months} months</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${loan.status === 'disbursed' ? 'bg-emerald-100 text-emerald-700' : loan.status === 'approved' ? 'bg-blue-100 text-blue-700' : loan.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {loan.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleViewSchedule(loan.loan_id)}>Schedule</Button>
                      <Select value={loan.status} onValueChange={(v) => handleStatusChange(loan.loan_id, v)}>
                        <SelectTrigger className="h-8 w-28"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="applied">Applied</SelectItem>
                          <SelectItem value="under_review">Under Review</SelectItem>
                          <SelectItem value="approved">Approved</SelectItem>
                          <SelectItem value="disbursed">Disbursed</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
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

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Create New Loan</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2 col-span-2">
              <Label>Customer</Label>
              <Select value={formData.customer_id} onValueChange={(v) => setFormData({...formData, customer_id: v})}>
                <SelectTrigger><SelectValue placeholder="Select Customer" /></SelectTrigger>
                <SelectContent>
                  {customers.map((c) => <SelectItem key={c.customer_id} value={c.customer_id}>{c.first_name} {c.last_name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Loan Type</Label>
              <Select value={formData.loan_type} onValueChange={(v) => setFormData({...formData, loan_type: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="home">Home</SelectItem>
                  <SelectItem value="vehicle">Vehicle</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="gold">Gold</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Account (Optional)</Label>
              <Select value={formData.account_id} onValueChange={(v) => setFormData({...formData, account_id: v})}>
                <SelectTrigger><SelectValue placeholder="Select Account" /></SelectTrigger>
                <SelectContent>
                  {accounts.map((a) => <SelectItem key={a.account_id} value={a.account_id}>{a.account_number}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Principal Amount</Label>
              <Input type="number" value={formData.principal_amount} onChange={(e) => setFormData({...formData, principal_amount: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Tenure (months)</Label>
              <Input type="number" value={formData.tenure_months} onChange={(e) => setFormData({...formData, tenure_months: e.target.value})} />
            </div>
            <div className="space-y-2 col-span-2">
              <Label>Purpose</Label>
              <Input value={formData.purpose} onChange={(e) => setFormData({...formData, purpose: e.target.value})} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Create Loan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEMIDialog} onOpenChange={setShowEMIDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>EMI Calculator</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Loan Type</Label>
              <Select value={emiCalc.loan_type} onValueChange={(v) => setEmiCalc({...emiCalc, loan_type: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal (12%)</SelectItem>
                  <SelectItem value="home">Home (8.5%)</SelectItem>
                  <SelectItem value="vehicle">Vehicle (10%)</SelectItem>
                  <SelectItem value="education">Education (9%)</SelectItem>
                  <SelectItem value="gold">Gold (10.5%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Principal Amount</Label>
              <Input type="number" value={emiCalc.principal_amount} onChange={(e) => setEmiCalc({...emiCalc, principal_amount: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Tenure (months)</Label>
              <Input type="number" value={emiCalc.tenure_months} onChange={(e) => setEmiCalc({...emiCalc, tenure_months: e.target.value})} />
            </div>
            <Button onClick={handleCalculateEMI} className="w-full">Calculate</Button>
            {emiResult && (
              <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                <p className="flex justify-between"><span>Monthly EMI:</span><span className="font-bold">{formatCurrency(emiResult.emi_amount)}</span></p>
                <p className="flex justify-between"><span>Total Payable:</span><span className="font-bold">{formatCurrency(emiResult.total_payable)}</span></p>
                <p className="flex justify-between"><span>Total Interest:</span><span className="font-bold text-red-600">{formatCurrency(emiResult.total_interest)}</span></p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>EMI Schedule</DialogTitle></DialogHeader>
          {schedule && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>No.</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>EMI</TableHead>
                  <TableHead>Principal</TableHead>
                  <TableHead>Interest</TableHead>
                  <TableHead>Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedule.schedule?.map((s: any) => (
                  <TableRow key={s.emi_number}>
                    <TableCell>{s.emi_number}</TableCell>
                    <TableCell>{new Date(s.due_date).toLocaleDateString()}</TableCell>
                    <TableCell>{formatCurrency(s.emi_amount)}</TableCell>
                    <TableCell>{formatCurrency(s.principal_component)}</TableCell>
                    <TableCell>{formatCurrency(s.interest_component)}</TableCell>
                    <TableCell>{formatCurrency(s.outstanding_balance)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}