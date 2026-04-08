import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { CreditCard, Search, Plus, Eye } from 'lucide-react';

export default function Accounts() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showDialog, setShowDialog] = useState(false);
  const [showStatement, setShowStatement] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [statement, setStatement] = useState<any>(null);
  const [branches, setBranches] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    customer_id: '', branch_id: '', account_type: 'savings', initial_deposit: '', nominee_name: '', nominee_relationship: '', tenure_months: ''
  });

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const data = await api.accounts.list({ page, limit: 10, search, type: type !== 'all' ? type : undefined, status: status !== 'all' ? status : undefined });
      setAccounts(data.accounts || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching accounts:', error);
      } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAccounts(); }, [page, search, type, status]);

  useEffect(() => {
    const fetchData = async () => {
      const [b, c] = await Promise.all([api.employees.branches.list({ limit: 100 }), api.customers.list({ limit: 100 })]);
      setBranches(b.branches || []);
      setCustomers(c.customers || []);
    };
    fetchData();
  }, []);

  const handleSubmit = async () => {
    try {
      await api.accounts.create(formData);
      setShowDialog(false);
      setFormData({ customer_id: '', branch_id: '', account_type: 'savings', initial_deposit: '', nominee_name: '', nominee_relationship: '', tenure_months: '' });
      fetchAccounts();
    } catch (error) {
      console.error('Error creating account:', error);
      }
  };

  const handleViewStatement = async (accountId: number) => {
    const data = await api.accounts.statement(accountId, 30);
    setStatement(data);
    setShowStatement(true);
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Accounts</h1>
          <p className="text-gray-500">Manage customer accounts</p>
        </div>
        <Button onClick={() => setShowDialog(true)}><Plus className="w-4 h-4 mr-2" /> Create Account</Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="Search by account number..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="savings">Savings</SelectItem>
                <SelectItem value="current">Current</SelectItem>
                <SelectItem value="fixed_deposit">Fixed Deposit</SelectItem>
                <SelectItem value="recurring_deposit">Recurring Deposit</SelectItem>
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="dormant">Dormant</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account No.</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Interest Rate</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => <TableRow key={i}>{[...Array(8)].map((_, j) => <TableCell key={j}><div className="h-4 bg-gray-200 rounded animate-pulse" /></TableCell>)}</TableRow>)
              ) : accounts.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-gray-500">No accounts found</TableCell></TableRow>
              ) : accounts.map((account) => (
                <TableRow key={account.account_id}>
                  <TableCell className="font-mono text-xs">{account.account_number}</TableCell>
                  <TableCell>{account.customer?.first_name} {account.customer?.last_name}</TableCell>
                  <TableCell className="capitalize">{account.account_type?.replace('_', ' ')}</TableCell>
                  <TableCell>{account.branch?.branch_name}</TableCell>
                  <TableCell className="font-medium">{formatCurrency(account.balance)}</TableCell>
                  <TableCell>{account.interest_rate}%</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${account.status === 'active' ? 'bg-emerald-100 text-emerald-700' : account.status === 'dormant' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'}`}>
                      {account.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => handleViewStatement(account.account_id)}><Eye className="w-4 h-4" /></Button>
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
          <DialogHeader><DialogTitle>Create New Account</DialogTitle></DialogHeader>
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
              <Label>Branch</Label>
              <Select value={formData.branch_id} onValueChange={(v) => setFormData({...formData, branch_id: v})}>
                <SelectTrigger><SelectValue placeholder="Select Branch" /></SelectTrigger>
                <SelectContent>
                  {branches.map((b) => <SelectItem key={b.branch_id} value={b.branch_id}>{b.branch_name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Account Type</Label>
              <Select value={formData.account_type} onValueChange={(v) => setFormData({...formData, account_type: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="savings">Savings</SelectItem>
                  <SelectItem value="current">Current</SelectItem>
                  <SelectItem value="fixed_deposit">Fixed Deposit</SelectItem>
                  <SelectItem value="recurring_deposit">Recurring Deposit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Initial Deposit</Label><Input type="number" value={formData.initial_deposit} onChange={(e) => setFormData({...formData, initial_deposit: e.target.value})} /></div>
            {(formData.account_type === 'fixed_deposit' || formData.account_type === 'recurring_deposit') && (
              <div className="space-y-2"><Label>Tenure (months)</Label><Input type="number" value={formData.tenure_months} onChange={(e) => setFormData({...formData, tenure_months: e.target.value})} /></div>
            )}
            <div className="space-y-2"><Label>Nominee Name</Label><Input value={formData.nominee_name} onChange={(e) => setFormData({...formData, nominee_name: e.target.value})} /></div>
            <div className="space-y-2"><Label>Relationship</Label><Input value={formData.nominee_relationship} onChange={(e) => setFormData({...formData, nominee_relationship: e.target.value})} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Create Account</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showStatement} onOpenChange={setShowStatement}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Account Statement (Last 30 Days)</DialogTitle></DialogHeader>
          {statement && (
            <div>
              <div className="p-4 bg-gray-50 rounded-lg mb-4">
                <p className="font-bold">{statement.account?.account_number}</p>
                <p className="text-sm text-gray-600">{statement.account?.customer?.first_name} {statement.account?.customer?.last_name}</p>
                <p className="font-medium mt-2">Current Balance: {formatCurrency(statement.account?.balance)}</p>
              </div>
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Date</TableHead><TableHead>Type</TableHead><TableHead>Amount</TableHead><TableHead>Balance After</TableHead><TableHead>Ref No.</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {statement.transactions?.map((t: any) => (
                    <TableRow key={t.transaction_id}>
                      <TableCell>{new Date(t.transaction_date).toLocaleDateString()}</TableCell>
                      <TableCell className="capitalize">{t.transaction_type}</TableCell>
                      <TableCell className={t.transaction_type === 'deposit' ? 'text-emerald-600' : 'text-red-600'}>{t.transaction_type === 'deposit' ? '+' : '-'}{formatCurrency(t.amount)}</TableCell>
                      <TableCell>{formatCurrency(t.balance_after)}</TableCell>
                      <TableCell className="font-mono text-xs">{t.reference_number}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}