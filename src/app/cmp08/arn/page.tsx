'use client';

import { useState } from 'react';
import UpdateCMP08ARNForm from '@/components/UpdateCMP08ARNForm';
import CMP08Table from '@/components/CMP08Table';

export default function UpdateCMP08ARNPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Update CMP-08 ARN No. & Date</h1>
      <UpdateCMP08ARNForm onSuccess={handleSuccess} />
      <CMP08Table refreshTrigger={refreshTrigger} />
    </div>
  );
}
