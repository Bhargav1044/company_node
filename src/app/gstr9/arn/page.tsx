'use client';

import { useState } from 'react';
import UpdateGSTR9ARNForm from '@/components/UpdateGSTR9ARNForm';
import GSTR9Table from '@/components/GSTR9Table';

export default function UpdateGSTR9ARNPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Update GSTR9 & 9C ARN No. & Date</h1>
      <UpdateGSTR9ARNForm onSuccess={handleSuccess} />
      <GSTR9Table refreshTrigger={refreshTrigger} />
    </div>
  );
}
