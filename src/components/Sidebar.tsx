'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FileText,
  FilePlus,
  Search,
  ClipboardEdit,
  Database,
  Calendar,
  LayoutDashboard,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  {
    name: 'GSTR1 & Form 3B',
    children: [
      { name: 'Add New Data', href: '/gstr1/add', icon: FilePlus },
      { name: 'Update GSTR1 ARN', href: '/gstr1/arn', icon: ClipboardEdit },
      { name: 'Update Form 3B ARN', href: '/gstr1/form3b', icon: ClipboardEdit },
      { name: 'Search & Update', href: '/gstr1/search', icon: Search },
      { name: 'View Data', href: '/gstr1/view', icon: Database },
    ],
  },
  {
    name: 'GSTR9 & 9C',
    children: [
      { name: 'Update ARN', href: '/gstr9/arn', icon: ClipboardEdit },
      { name: 'View Data', href: '/gstr9/view', icon: Database },
    ],
  },
  {
    name: 'CMP-08',
    children: [
      { name: 'Add New Data', href: '/cmp08/add', icon: FilePlus },
      { name: 'Update ARN', href: '/cmp08/arn', icon: ClipboardEdit },
      { name: 'Search & Update', href: '/cmp08/search', icon: Search },
      { name: 'View Data', href: '/cmp08/view', icon: Database },
    ],
  },
  {
    name: 'GSTR4',
    children: [
      { name: 'Update ARN', href: '/gstr4/arn', icon: ClipboardEdit },
      { name: 'View Data', href: '/gstr4/view', icon: Database },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen flex-shrink-0">
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6" />
          GST Manager
        </h1>
      </div>
      <nav className="p-4">
        {navigation.map((item) => (
          <div key={item.name} className="mb-4">
            {item.href ? (
              <Link
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium ${
                  pathname === item.href
                    ? 'bg-gray-800 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                {item.icon && <item.icon className="w-5 h-5" />}
                {item.name}
              </Link>
            ) : (
              <>
                <div className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-gray-400 uppercase tracking-wider">
                  {item.name}
                </div>
                <div className="ml-2 space-y-1">
                  {item.children?.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm ${
                        pathname === child.href
                          ? 'bg-gray-800 text-white'
                          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                      }`}
                    >
                      <child.icon className="w-4 h-4" />
                      {child.name}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
}
