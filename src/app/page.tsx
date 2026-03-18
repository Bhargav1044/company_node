'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { FileText, Users, Calendar, CheckCircle } from 'lucide-react';

interface Stats {
  gstr1Count: number;
  gstr9Count: number;
  cmp08Count: number;
  gstr4Count: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    gstr1Count: 0,
    gstr9Count: 0,
    cmp08Count: 0,
    gstr4Count: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [gstr1, gstr9, cmp08, gstr4] = await Promise.all([
          supabase.from('gstr1_form3b').select('id', { count: 'exact', head: true }),
          supabase.from('gstr9_9c').select('id', { count: 'exact', head: true }),
          supabase.from('cmp08').select('id', { count: 'exact', head: true }),
          supabase.from('gstr4').select('id', { count: 'exact', head: true }),
        ]);

        setStats({
          gstr1Count: gstr1.count || 0,
          gstr9Count: gstr9.count || 0,
          cmp08Count: cmp08.count || 0,
          gstr4Count: gstr4.count || 0,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'GSTR1 & Form 3B Records',
      value: stats.gstr1Count,
      icon: FileText,
      color: 'bg-blue-500',
    },
    {
      title: 'GSTR9 & 9C Records',
      value: stats.gstr9Count,
      icon: Users,
      color: 'bg-green-500',
    },
    {
      title: 'CMP-08 Records',
      value: stats.cmp08Count,
      icon: Calendar,
      color: 'bg-orange-500',
    },
    {
      title: 'GSTR4 Records',
      value: stats.gstr4Count,
      icon: CheckCircle,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => (
          <div key={card.title} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {loading ? '...' : card.value}
                </p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Getting Started</h2>
        <div className="space-y-4 text-gray-600">
          <p>Welcome to the GST Manager application. This system helps you manage GST filing data including:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>GSTR1 & Form 3B:</strong> Add new records, update ARN numbers, and manage filing data</li>
            <li><strong>GSTR9 & 9C:</strong> Manage annual return filings</li>
            <li><strong>CMP-08:</strong> Track quarterly composition scheme filings</li>
            <li><strong>GSTR4:</strong> Handle annual composition returns</li>
          </ul>
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="font-semibold text-yellow-800">Configuration Required</h3>
            <p className="text-yellow-700 mt-2">
              Before using this application, please configure your Supabase connection:
            </p>
            <ol className="list-decimal list-inside mt-2 text-yellow-700 space-y-1">
              <li>Create a <code className="bg-yellow-100 px-1 rounded">.env.local</code> file in the project root</li>
              <li>Add your Supabase URL: <code className="bg-yellow-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_URL=your_url</code></li>
              <li>Add your Supabase Anon Key: <code className="bg-yellow-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key</code></li>
              <li>Run the SQL migration in your Supabase dashboard</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
