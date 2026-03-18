'use client';

import { useState } from 'react';
import UpdateForm3BARNForm from '@/components/UpdateForm3BARNForm';
import GSTR1Table from '@/components/GSTR1Table';

export default function UpdateForm3BARNPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Update Form 3B ARN No. & Date</h1>
      <UpdateForm3BARNForm onSuccess={handleSuccess} />
      <GSTR1Table refreshTrigger={refreshTrigger} />
    </div>
  );
}
