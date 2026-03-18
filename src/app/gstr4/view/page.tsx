'use client';

import GSTR4Table from '@/components/GSTR4Table';

export default function ViewGSTR4Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">GSTR4 ARN Data</h1>
      <GSTR4Table />
    </div>
  );
}
