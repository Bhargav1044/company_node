import { createClient, SupabaseClient } from '@supabase/supabase-js';

// ============================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
// ============================================

// Lazy initialization to avoid errors during build
let _supabase: SupabaseClient | null = null;

export const getSupabase = (): SupabaseClient => {
  if (!_supabase) {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      throw new Error('Supabase credentials not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.');
    }
    _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return _supabase;
};

// For backwards compatibility with existing code
export const supabase = {
  from: (table: string) => getSupabase().from(table),
};

// Admin password for protected operations
export const ADMIN_PASSWORD = 'Amit';

// ARN Exception values
export const ARN_EXCEPTIONS = [
  'Filed by client',
  'The client has exited',
  'GST No. Cancelled',
  'NA',
];

export const FORM_3B_EXCEPTIONS = [
  'Credit',
  'Challan saved',
  'Nil',
  'Filed by client',
  'The client has exited',
  'GST No. Cancelled',
  'NA',
];

// Validate ARN format (15 alphanumeric characters)
export const isValidARN = (arn: string, exceptions: string[] = ARN_EXCEPTIONS): boolean => {
  if (exceptions.includes(arn)) return true;
  return /^[A-Za-z0-9]{15}$/.test(arn);
};

// Format date to dd-MMMM-yyyy
export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const day = d.getDate().toString().padStart(2, '0');
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

// Parse month-year string (e.g., "January 2025")
export const parseMonthYear = (value: string): Date | null => {
  if (!value) return null;
  const parts = value.trim().split(' ');
  if (parts.length !== 2) return null;
  const [monthName, yearStr] = parts;
  const date = new Date(`${monthName} 1, ${yearStr}`);
  if (isNaN(date.getTime())) return null;
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

// Generate month range
export const getMonthRange = (fromMonthStr: string, toMonthStr: string): string[] => {
  const fromDate = parseMonthYear(fromMonthStr);
  const toDate = parseMonthYear(toMonthStr);
  const months: string[] = [];

  if (!fromDate || !toDate || fromDate > toDate) return months;

  const current = new Date(fromDate);
  while (current <= toDate) {
    const monthName = current.toLocaleString('default', { month: 'long' });
    const year = current.getFullYear();
    months.push(`${monthName} ${year}`);
    current.setMonth(current.getMonth() + 1);
  }

  return months;
};

// All quarters for CMP-08
export const ALL_QUARTERS = [
  'April to June',
  'July to September',
  'October to December',
  'January to March',
];

// Parse quarter string (e.g., "April to June 2025")
export const parseQuarter = (quarterStr: string): { index: number; year: number; name: string } | null => {
  const match = quarterStr.match(/^(.*) (\d{4})$/);
  if (!match) return null;
  const name = match[1].trim();
  let year = parseInt(match[2]);
  if (name === 'January to March') {
    year = year - 1;
  }
  return { index: ALL_QUARTERS.indexOf(name), year, name };
};

// Generate quarter range
export const getQuarterRange = (fromQuarter: string, toQuarter: string): string[] => {
  const from = parseQuarter(fromQuarter);
  const to = parseQuarter(toQuarter);

  if (!from || !to) return [];

  const quarters: string[] = [];
  let currentYear = from.year;
  let currentIndex = from.index;

  while (currentYear < to.year || (currentYear === to.year && currentIndex <= to.index)) {
    const labelYear = ALL_QUARTERS[currentIndex] === 'January to March' ? currentYear + 1 : currentYear;
    const quarterLabel = `${ALL_QUARTERS[currentIndex]} ${labelYear}`;
    quarters.push(quarterLabel);
    currentIndex++;
    if (currentIndex === ALL_QUARTERS.length) {
      currentIndex = 0;
      currentYear++;
    }
  }

  return quarters;
};

// Generate months list for dropdown
export const generateMonthsList = (startYear: number = 2020, years: number = 10): string[] => {
  const months: string[] = [];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  for (let year = startYear; year <= startYear + years; year++) {
    for (const month of monthNames) {
      months.push(`${month} ${year}`);
    }
  }

  return months;
};

// Generate quarters list for dropdown
export const generateQuartersList = (startYear: number = 2020, years: number = 10): string[] => {
  const quarters: string[] = [];

  for (let year = startYear; year <= startYear + years; year++) {
    quarters.push(`April to June ${year}`);
    quarters.push(`July to September ${year}`);
    quarters.push(`October to December ${year}`);
    quarters.push(`January to March ${year + 1}`);
  }

  return quarters;
};
