-- GST Manager Database Schema
-- Run this SQL in your Supabase SQL Editor to create all required tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- GSTR1 & Form 3B ARN Table
-- ==========================================
CREATE TABLE IF NOT EXISTS gstr1_form3b (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    gst_no VARCHAR(50) NOT NULL,
    user_id VARCHAR(100) NOT NULL,
    password VARCHAR(100) NOT NULL,
    concern_person VARCHAR(255) NOT NULL,
    contact_no VARCHAR(50) NOT NULL,
    email_id VARCHAR(255) NOT NULL,
    periodicity VARCHAR(50) NOT NULL DEFAULT 'Monthly',
    month VARCHAR(50) NOT NULL,
    gstr1_arn_no VARCHAR(100),
    gstr1_filing_date VARCHAR(50),
    form3b_arn_no VARCHAR(100),
    form3b_filing_date VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster GST No. lookups
CREATE INDEX IF NOT EXISTS idx_gstr1_form3b_gst_no ON gstr1_form3b(gst_no);
CREATE INDEX IF NOT EXISTS idx_gstr1_form3b_month ON gstr1_form3b(month);

-- ==========================================
-- GSTR9 & 9C ARN Table
-- ==========================================
CREATE TABLE IF NOT EXISTS gstr9_9c (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    gst_no VARCHAR(50) NOT NULL UNIQUE,
    user_id VARCHAR(100) NOT NULL,
    password VARCHAR(100) NOT NULL,
    concern_person VARCHAR(255) NOT NULL,
    contact_no VARCHAR(50) NOT NULL,
    email_id VARCHAR(255) NOT NULL,
    periodicity VARCHAR(50) NOT NULL DEFAULT 'Monthly',
    gstr9_arn_no VARCHAR(100),
    gstr9_filing_date VARCHAR(50),
    gstr9c_arn_no VARCHAR(100),
    gstr9c_filing_date VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster GST No. lookups
CREATE INDEX IF NOT EXISTS idx_gstr9_9c_gst_no ON gstr9_9c(gst_no);

-- ==========================================
-- CMP-08 Table
-- ==========================================
CREATE TABLE IF NOT EXISTS cmp08 (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    gst_no VARCHAR(50) NOT NULL,
    user_id VARCHAR(100) NOT NULL,
    password VARCHAR(100) NOT NULL,
    concern_person VARCHAR(255) NOT NULL,
    contact_no VARCHAR(50) NOT NULL,
    email_id VARCHAR(255) NOT NULL,
    periodicity VARCHAR(50) NOT NULL DEFAULT 'Quarterly',
    quarter VARCHAR(50) NOT NULL,
    cmp08_arn_no VARCHAR(100),
    cmp08_filing_date VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster GST No. lookups
CREATE INDEX IF NOT EXISTS idx_cmp08_gst_no ON cmp08(gst_no);
CREATE INDEX IF NOT EXISTS idx_cmp08_quarter ON cmp08(quarter);

-- ==========================================
-- GSTR4 ARN Table
-- ==========================================
CREATE TABLE IF NOT EXISTS gstr4 (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    gst_no VARCHAR(50) NOT NULL UNIQUE,
    user_id VARCHAR(100) NOT NULL,
    password VARCHAR(100) NOT NULL,
    concern_person VARCHAR(255) NOT NULL,
    contact_no VARCHAR(50) NOT NULL,
    email_id VARCHAR(255) NOT NULL,
    periodicity VARCHAR(50) NOT NULL DEFAULT 'Quarterly',
    gstr4_arn_no VARCHAR(100),
    gstr4_filing_date VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster GST No. lookups
CREATE INDEX IF NOT EXISTS idx_gstr4_gst_no ON gstr4(gst_no);

-- ==========================================
-- Updated At Trigger Function
-- ==========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_gstr1_form3b_updated_at ON gstr1_form3b;
CREATE TRIGGER update_gstr1_form3b_updated_at
    BEFORE UPDATE ON gstr1_form3b
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_gstr9_9c_updated_at ON gstr9_9c;
CREATE TRIGGER update_gstr9_9c_updated_at
    BEFORE UPDATE ON gstr9_9c
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_cmp08_updated_at ON cmp08;
CREATE TRIGGER update_cmp08_updated_at
    BEFORE UPDATE ON cmp08
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_gstr4_updated_at ON gstr4;
CREATE TRIGGER update_gstr4_updated_at
    BEFORE UPDATE ON gstr4
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ==========================================
-- Row Level Security (RLS) Policies
-- ==========================================
-- Enable RLS on all tables
ALTER TABLE gstr1_form3b ENABLE ROW LEVEL SECURITY;
ALTER TABLE gstr9_9c ENABLE ROW LEVEL SECURITY;
ALTER TABLE cmp08 ENABLE ROW LEVEL SECURITY;
ALTER TABLE gstr4 ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations for authenticated users
-- For anonymous access (using anon key), create public policies

-- GSTR1 Form3B Policies
DROP POLICY IF EXISTS "Allow all operations on gstr1_form3b" ON gstr1_form3b;
CREATE POLICY "Allow all operations on gstr1_form3b"
    ON gstr1_form3b
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- GSTR9 9C Policies
DROP POLICY IF EXISTS "Allow all operations on gstr9_9c" ON gstr9_9c;
CREATE POLICY "Allow all operations on gstr9_9c"
    ON gstr9_9c
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- CMP08 Policies
DROP POLICY IF EXISTS "Allow all operations on cmp08" ON cmp08;
CREATE POLICY "Allow all operations on cmp08"
    ON cmp08
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- GSTR4 Policies
DROP POLICY IF EXISTS "Allow all operations on gstr4" ON gstr4;
CREATE POLICY "Allow all operations on gstr4"
    ON gstr4
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- ==========================================
-- Grant Permissions
-- ==========================================
GRANT ALL ON gstr1_form3b TO anon, authenticated;
GRANT ALL ON gstr9_9c TO anon, authenticated;
GRANT ALL ON cmp08 TO anon, authenticated;
GRANT ALL ON gstr4 TO anon, authenticated;

-- ==========================================
-- Success Message
-- ==========================================
DO $$
BEGIN
    RAISE NOTICE 'GST Manager database schema created successfully!';
    RAISE NOTICE 'Tables created: gstr1_form3b, gstr9_9c, cmp08, gstr4';
END $$;
