'use client';

import { useState } from 'react';
import SearchUpdateCMP08DataForm from '@/components/SearchUpdateCMP08DataForm';
import CMP08Table from '@/components/CMP08Table';

export default function SearchUpdateCMP08Page() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Search & Update CMP-08 Master Data</h1>
      <SearchUpdateCMP08DataForm onSuccess={handleSuccess} />
      <CMP08Table refreshTrigger={refreshTrigger} />
    </div>
  );
}
