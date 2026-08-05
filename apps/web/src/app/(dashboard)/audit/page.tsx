import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Clock, FileText, User } from 'lucide-react';
import { format } from 'date-fns';

export default async function AuditLogsPage() {
  const supabase = createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect('/auth/login');
  }

  // Fetch user profile to verify role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single();

  const isAuthorized = profile?.role === 'SUPER_ADMIN' || profile?.role === 'OPERATIONS_MANAGER';

  if (!isAuthorized) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-center space-y-4">
          <ShieldCheck className="mx-auto h-12 w-12 text-rose-500" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Access Restricted</h2>
          <p className="text-slate-500 max-w-sm mx-auto">
            You need Super Admin or Operations Manager privileges to view the Audit Logs.
          </p>
        </div>
      </div>
    );
  }

  // Fetch logs
  const { data: logs, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100); // Fetch top 100 for now

  const getActionBadge = (action: string) => {
    switch (action.toUpperCase()) {
      case 'CREATE': return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">CREATE</Badge>;
      case 'UPDATE': return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">UPDATE</Badge>;
      case 'DELETE': return <Badge className="bg-rose-500/10 text-rose-600 border-rose-500/20">DELETE</Badge>;
      case 'TRANSFER': return <Badge className="bg-purple-500/10 text-purple-600 border-purple-500/20">TRANSFER</Badge>;
      default: return <Badge variant="outline">{action}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="h-8 w-8 text-blue-600" /> Audit & Activity Logs
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Monitor sensitive operations and track user activities across the platform.
        </p>
      </div>

      <Card className="glass-panel border-white/20 shadow-xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-white/5">
          <CardTitle className="text-lg">Recent Activities</CardTitle>
          <CardDescription>Showing the last 100 logged actions.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100/50 dark:bg-slate-800/50 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">User</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Entity</th>
                  <th className="p-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {logs && logs.length > 0 ? (
                  logs.map((log: any) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 whitespace-nowrap text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3" />
                          {format(new Date(log.created_at), 'MMM d, yyyy HH:mm')}
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
                            <User className="w-3 h-3" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-slate-200">{log.user_email}</p>
                            <p className="text-[10px] text-slate-500 uppercase">{log.role.replace('_', ' ')}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        {getActionBadge(log.action_type)}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <Badge variant="outline" className="text-[10px]">{log.entity}</Badge>
                      </td>
                      <td className="p-4 min-w-[250px]">
                        <p className="text-slate-700 dark:text-slate-300 font-medium">
                          {log.description}
                        </p>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">
                      {error ? `Error loading logs: ${error.message}` : 'No audit logs found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
