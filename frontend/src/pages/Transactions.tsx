import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeftRight, ArrowDownToLine, ArrowUpFromLine, RefreshCcw, Search } from 'lucide-react';

export default function Transactions() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showTransactionDialog, setShowTransactionDialog] = useState(false);
  const [transactionType, setTransactionType] = useState<'deposit' | 'withdrawal' | 'transfer'>('deposit');
  const [accounts, setAccounts] = useState<any[]>([]);
  const [formData, setFormData] = useState({ account_id: '', amount: '', description: '', to_account_id: '' });
  const [dailySummary, setDailySummary] = useState<any>(null);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const data = await api.transactions.list({ page, limit: 20, type: type !== 'all' ? type : undefined });
      setTransactions(data.transactions || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTransactions(); }, [page, type]);

  useEffect(() => {
    const fetchAccounts = async () => {
      const data = await api.accounts.list({ limit: 100 });
      setAccounts(data.accounts || []);
    };
    fetchAccounts();
    
    const fetchDailySummary = async () => {
      const data = await api.transactions.dailySummary();
      setDailySummary(data);
    };
    fetchDailySummary();
  }, []);

  const handleSubmit = async () => {
    try {
      if (transactionType === 'deposit') await api.transactions.deposit(formData);
      else if (transactionType === 'withdrawal') await api.transactions.withdraw(formData);
      else if (transactionType === 'transfer') await api.transactions.transfer(formData);
      setShowTransactionDialog(false);
      setFormData({ account_id: '', amount: '', description: '', to_account_id: '' });
      fetchTransactions();
      const summary = await api.transactions.dailySummary();
      setDailySummary(summary);
    } catch (error) {
      console.error('Error processing transaction:', error);
      }
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-gray-500">Process and manage transactions</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { setTransactionType('deposit'); setShowTransactionDialog(true); }}>
            <ArrowDownToLine className="w-4 h-4 mr-2" /> Deposit
          </Button>
          <Button variant="outline" onClick={() => { setTransactionType('withdrawal'); setShowTransactionDialog(true); }}>
            <ArrowUpFromLine className="w-4 h-4 mr-2" /> Withdraw
          </Button>
          <Button onClick={() => { setTransactionType('transfer'); setShowTransactionDialog(true); }}>
            <RefreshCcw className="w-4 h-4 mr-2" /> Transfer
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
          <CardContent className="p-6">
            <p className="text-emerald-100 text-sm">Today's Deposits</p>
            <p className="text-2xl font-bold mt-1">{formatCurrency(dailySummary?.total_deposits || 0)}</p>
            <p className="text-xs text-emerald-200 mt-2">{dailySummary?.deposit_count || 0} transactions</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
          <CardContent className="p-6">
            <p className="text-red-100 text-sm">Today's Withdrawals</p>
            <p className="text-2xl font-bold mt-1">{formatCurrency(dailySummary?.total_withdrawals || 0)}</p>
            <p className="text-xs text-red-200 mt-2">{dailySummary?.withdrawal_count || 0} transactions</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardContent className="p-6">
            <p className="text-blue-100 text-sm">Net Flow</p>
            <p className="text-2xl font-bold mt-1">{formatCurrency(dailySummary?.net_flow || 0)}</p>
            <p className="text-xs text-blue-200 mt-2">Today's net</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardContent className="p-6">
            <p className="text-purple-100 text-sm">Total Transactions</p>
            <p className="text-2xl font-bold mt-1">{(dailySummary?.deposit_count || 0) + (dailySummary?.withdrawal_count || 0)}</p>
            <p className="text-xs text-purple-200 mt-2">Today</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="deposit">Deposit</SelectItem>
                <SelectItem value="withdrawal">Withdrawal</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ref No.</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Balance After</TableHead>
                <TableHead>Related Account</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => <TableRow key={i}>{[...Array(8)].map((_, j) => <TableCell key={j}><div className="h-4 bg-gray-200 rounded animate-pulse" /></TableCell>)}</TableRow>)
              ) : transactions.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-gray-500">No transactions found</TableCell></TableRow>
              ) : transactions.map((txn) => (
                <TableRow key={txn.transaction_id}>
                  <TableCell className="font-mono text-xs">{txn.reference_number}</TableCell>
                  <TableCell className="font-mono text-xs">{txn.account?.account_number}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${txn.transaction_type === 'deposit' ? 'bg-emerald-100 text-emerald-700' : txn.transaction_type === 'withdrawal' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                      {txn.transaction_type}
                    </span>
                  </TableCell>
                  <TableCell className={`font-medium ${txn.transaction_type === 'deposit' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {txn.transaction_type === 'deposit' ? '+' : txn.transaction_type === 'withdrawal' ? '-' : ''}{formatCurrency(txn.amount)}
                  </TableCell>
                  <TableCell>{formatCurrency(txn.balance_after)}</TableCell>
                  <TableCell className="font-mono text-xs">{txn.relatedAccount?.account_number || '-'}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${txn.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : txn.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                      {txn.status}
                    </span>
                  </TableCell>
                  <TableCell>{new Date(txn.transaction_date).toLocaleString()}</TableCell>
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

      <Dialog open={showTransactionDialog} onOpenChange={setShowTransactionDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>
            {transactionType === 'deposit' ? 'Cash Deposit' : transactionType === 'withdrawal' ? 'Cash Withdrawal' : 'Transfer Funds'}
          </DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Account</Label>
              <Select value={formData.account_id} onValueChange={(v) => setFormData({...formData, account_id: v})}>
                <SelectTrigger><SelectValue placeholder="Select Account" /></SelectTrigger>
                <SelectContent>
                  {accounts.map((a) => <SelectItem key={a.account_id} value={a.account_id}>{a.account_number} - {a.customer?.first_name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {transactionType === 'transfer' && (
              <div className="space-y-2">
                <Label>To Account</Label>
                <Select value={formData.to_account_id} onValueChange={(v) => setFormData({...formData, to_account_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Select Destination Account" /></SelectTrigger>
                  <SelectContent>
                    {accounts.filter(a => a.account_id !== parseInt(formData.account_id)).map((a) => <SelectItem key={a.account_id} value={a.account_id}>{a.account_number} - {a.customer?.first_name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input type="number" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Description (Optional)</Label>
              <Input value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTransactionDialog(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>
              {transactionType === 'deposit' ? 'Deposit' : transactionType === 'withdrawal' ? 'Withdraw' : 'Transfer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}