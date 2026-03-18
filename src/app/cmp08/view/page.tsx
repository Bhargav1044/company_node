'use client';

import CMP08Table from '@/components/CMP08Table';

export default function ViewCMP08Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">CMP-08 Data</h1>
      <CMP08Table />
    </div>
  );
}
