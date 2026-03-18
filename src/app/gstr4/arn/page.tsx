'use client';

import { useState } from 'react';
import UpdateGSTR4ARNForm from '@/components/UpdateGSTR4ARNForm';
import GSTR4Table from '@/components/GSTR4Table';

export default function UpdateGSTR4ARNPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Update GSTR4 ARN No. & Date</h1>
      <UpdateGSTR4ARNForm onSuccess={handleSuccess} />
      <GSTR4Table refreshTrigger={refreshTrigger} />
    </div>
  );
}
