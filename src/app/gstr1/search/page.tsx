'use client';

import { useState } from 'react';
import SearchUpdateMasterDataForm from '@/components/SearchUpdateMasterDataForm';
import GSTR1Table from '@/components/GSTR1Table';

export default function SearchUpdateGSTR1Page() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Search & Update Master Data</h1>
      <SearchUpdateMasterDataForm onSuccess={handleSuccess} />
      <GSTR1Table refreshTrigger={refreshTrigger} />
    </div>
  );
}
