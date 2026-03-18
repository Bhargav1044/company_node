'use client';

import { useEffect, useState } from 'react';
import { fetchCMP08Data } from '@/lib/database';
import { CMP08Row } from '@/types/database';
import { RefreshCw } from 'lucide-react';

interface CMP08TableProps {
  refreshTrigger?: number;
}

export default function CMP08Table({ refreshTrigger }: CMP08TableProps) {
  const [data, setData] = useState<CMP08Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    setLoading(true);
    const result = await fetchCMP08Data();
    setData(result);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [refreshTrigger]);

  const filteredData = data.filter((row) =>
    row.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.gst_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.quarter.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">CMP-08</h2>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3 py-2 bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200 disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">GST No</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Password</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Concern Person</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact No.</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Periodicity</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quarter</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CMP-08 ARN No.</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CMP-08 Filing Date</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={11} className="px-4 py-8 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-4 py-8 text-center text-gray-500">
                  No data found
                </td>
              </tr>
            ) : (
              filteredData.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.gst_no}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.user_id}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.password}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.concern_person}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.contact_no}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.email_id}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.periodicity}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.quarter}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.cmp08_arn_no || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{row.cmp08_filing_date || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 text-sm text-gray-500">
        Showing {filteredData.length} of {data.length} records
      </div>
    </div>
  );
}
