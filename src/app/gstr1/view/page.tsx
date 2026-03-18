'use client';

import GSTR1Table from '@/components/GSTR1Table';

export default function ViewGSTR1Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">GSTR1 & Form 3B ARN Data</h1>
      <GSTR1Table />
    </div>
  );
}
