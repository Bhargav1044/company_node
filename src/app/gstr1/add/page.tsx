'use client';

import { useState } from 'react';
import AddNewDataForm from '@/components/AddNewDataForm';
import GSTR1Table from '@/components/GSTR1Table';

export default function AddGSTR1Page() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Add New Data to GSTR1 & Form 3B</h1>
      <AddNewDataForm onSuccess={handleSuccess} />
      <GSTR1Table refreshTrigger={refreshTrigger} />
    </div>
  );
}
