export interface Database {
  public: {
    Tables: {
      gstr1_form3b: {
        Row: GSTR1Form3BRow;
        Insert: GSTR1Form3BInsert;
        Update: Partial<GSTR1Form3BInsert>;
      };
      gstr9_9c: {
        Row: GSTR9_9CRow;
        Insert: GSTR9_9CInsert;
        Update: Partial<GSTR9_9CInsert>;
      };
      cmp08: {
        Row: CMP08Row;
        Insert: CMP08Insert;
        Update: Partial<CMP08Insert>;
      };
      gstr4: {
        Row: GSTR4Row;
        Insert: GSTR4Insert;
        Update: Partial<GSTR4Insert>;
      };
    };
  };
}

// GSTR1 & Form 3B ARN table
export interface GSTR1Form3BRow {
  id: string;
  name: string;
  gst_no: string;
  user_id: string;
  password: string;
  concern_person: string;
  contact_no: string;
  email_id: string;
  periodicity: string;
  month: string;
  gstr1_arn_no: string | null;
  gstr1_filing_date: string | null;
  form3b_arn_no: string | null;
  form3b_filing_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface GSTR1Form3BInsert {
  name: string;
  gst_no: string;
  user_id: string;
  password: string;
  concern_person: string;
  contact_no: string;
  email_id: string;
  periodicity: string;
  month: string;
  gstr1_arn_no?: string | null;
  gstr1_filing_date?: string | null;
  form3b_arn_no?: string | null;
  form3b_filing_date?: string | null;
}

// GSTR9 & 9C ARN table
export interface GSTR9_9CRow {
  id: string;
  name: string;
  gst_no: string;
  user_id: string;
  password: string;
  concern_person: string;
  contact_no: string;
  email_id: string;
  periodicity: string;
  gstr9_arn_no: string | null;
  gstr9_filing_date: string | null;
  gstr9c_arn_no: string | null;
  gstr9c_filing_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface GSTR9_9CInsert {
  name: string;
  gst_no: string;
  user_id: string;
  password: string;
  concern_person: string;
  contact_no: string;
  email_id: string;
  periodicity: string;
  gstr9_arn_no?: string | null;
  gstr9_filing_date?: string | null;
  gstr9c_arn_no?: string | null;
  gstr9c_filing_date?: string | null;
}

// CMP-08 table
export interface CMP08Row {
  id: string;
  name: string;
  gst_no: string;
  user_id: string;
  password: string;
  concern_person: string;
  contact_no: string;
  email_id: string;
  periodicity: string;
  quarter: string;
  cmp08_arn_no: string | null;
  cmp08_filing_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CMP08Insert {
  name: string;
  gst_no: string;
  user_id: string;
  password: string;
  concern_person: string;
  contact_no: string;
  email_id: string;
  periodicity: string;
  quarter: string;
  cmp08_arn_no?: string | null;
  cmp08_filing_date?: string | null;
}

// GSTR4 ARN table
export interface GSTR4Row {
  id: string;
  name: string;
  gst_no: string;
  user_id: string;
  password: string;
  concern_person: string;
  contact_no: string;
  email_id: string;
  periodicity: string;
  gstr4_arn_no: string | null;
  gstr4_filing_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface GSTR4Insert {
  name: string;
  gst_no: string;
  user_id: string;
  password: string;
  concern_person: string;
  contact_no: string;
  email_id: string;
  periodicity: string;
  gstr4_arn_no?: string | null;
  gstr4_filing_date?: string | null;
}

// Form data types for the input forms
export interface MasterDataForm {
  name: string;
  gst_no: string;
  user_id: string;
  password: string;
  concern_person: string;
  contact_no: string;
  email_id: string;
  periodicity: string;
  start_month?: string;
  end_month?: string;
  start_quarter?: string;
  end_quarter?: string;
}

export interface ARNUpdateForm {
  gst_no: string;
  month?: string;
  quarter?: string;
  arn_no: string;
  filing_date: string;
}

export interface SearchUpdateForm {
  name: string;
  gst_no: string;
  user_id: string;
  password: string;
  concern_person: string;
  contact_no: string;
  email_id: string;
  periodicity: string;
}
