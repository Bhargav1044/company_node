'use client';

import { useState } from 'react';
import AddCMP08DataForm from '@/components/AddCMP08DataForm';
import CMP08Table from '@/components/CMP08Table';

export default function AddCMP08Page() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Add New Data to CMP-08</h1>
      <AddCMP08DataForm onSuccess={handleSuccess} />
      <CMP08Table refreshTrigger={refreshTrigger} />
    </div>
  );
}
