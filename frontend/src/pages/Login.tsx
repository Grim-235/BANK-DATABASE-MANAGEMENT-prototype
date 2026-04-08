import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Landmark } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const success = await login(username, password);
    if (success) {
      navigate('/');
    } else {
      setError('Invalid username or password');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-navy-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy-800 to-navy-900" />
        <div className="relative z-10 flex flex-col justify-center items-center w-full p-12">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
              <Landmark className="w-12 h-12 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Bank CMS</h1>
              <p className="text-navy-300">Management System</p>
            </div>
          </div>
          <div className="max-w-md text-center">
            <p className="text-xl text-navy-200 mb-4">
              Secure. Reliable. Professional.
            </p>
            <p className="text-navy-400">
              Welcome to your complete banking solution with real-time transactions, 
              customer management, and comprehensive reporting.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-3 gap-6 text-center">
            <div className="p-4 bg-white/5 rounded-lg backdrop-blur-sm">
              <p className="text-2xl font-bold text-white">24/7</p>
              <p className="text-sm text-navy-300">Support</p>
            </div>
            <div className="p-4 bg-white/5 rounded-lg backdrop-blur-sm">
              <p className="text-2xl font-bold text-white">256-bit</p>
              <p className="text-sm text-navy-300">Encryption</p>
            </div>
            <div className="p-4 bg-white/5 rounded-lg backdrop-blur-sm">
              <p className="text-2xl font-bold text-white">99.9%</p>
              <p className="text-sm text-navy-300">Uptime</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center gap-2 mb-4 lg:hidden">
              <Landmark className="w-8 h-8 text-navy-800" />
              <span className="text-2xl font-bold text-navy-800">Bank CMS</span>
            </div>
            <CardTitle className="text-2xl text-center">Sign in</CardTitle>
            <CardDescription className="text-center">
              Enter your credentials to access the dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
              <div className="mt-4 text-center text-sm">
                Don't have an account?{' '}
                <Link to="/signup" className="text-navy-600 hover:underline">
                  Sign up
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}