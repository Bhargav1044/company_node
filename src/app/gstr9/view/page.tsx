'use client';

import GSTR9Table from '@/components/GSTR9Table';

export default function ViewGSTR9Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">GSTR9 & 9C ARN Data</h1>
      <GSTR9Table />
    </div>
  );
}
