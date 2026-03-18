'use client';

import { useState } from 'react';
import UpdateGSTR1ARNForm from '@/components/UpdateGSTR1ARNForm';
import GSTR1Table from '@/components/GSTR1Table';

export default function UpdateGSTR1ARNPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Update GSTR1 ARN No. & Date</h1>
      <UpdateGSTR1ARNForm onSuccess={handleSuccess} />
      <GSTR1Table refreshTrigger={refreshTrigger} />
    </div>
  );
}
