import { supabase, getMonthRange, getQuarterRange, isValidARN, ARN_EXCEPTIONS, FORM_3B_EXCEPTIONS } from './supabase';
import {
  GSTR1Form3BInsert,
  GSTR1Form3BRow,
  GSTR9_9CInsert,
  GSTR9_9CRow,
  CMP08Insert,
  CMP08Row,
  GSTR4Insert,
  GSTR4Row,
  MasterDataForm,
} from '@/types/database';

// =========================================
// GSTR1 & Form 3B Operations
// =========================================

export async function addNewDataToGSTR1(formData: MasterDataForm): Promise<{
  success: boolean;
  message: string;
  gstr1Added: boolean;
  gstr9Added: boolean;
}> {
  const { name, gst_no, user_id, password, concern_person, contact_no, email_id, periodicity, start_month, end_month } = formData;

  // Validate required fields
  if (!name || !gst_no || !user_id || !password || !concern_person || !contact_no || !email_id || !periodicity || !start_month || !end_month) {
    return { success: false, message: 'Please fill all fields.', gstr1Added: false, gstr9Added: false };
  }

  // Generate month range
  const monthList = getMonthRange(start_month, end_month);
  if (monthList.length === 0) {
    return { success: false, message: 'Invalid From/To month format.', gstr1Added: false, gstr9Added: false };
  }

  // Check for duplicates in GSTR1
  const { data: existingGSTR1 } = await supabase
    .from('gstr1_form3b')
    .select('gst_no')
    .eq('gst_no', gst_no)
    .limit(1);

  const isDuplicateGSTR1 = existingGSTR1 && existingGSTR1.length > 0;

  // Check for duplicates in GSTR9
  const { data: existingGSTR9 } = await supabase
    .from('gstr9_9c')
    .select('gst_no')
    .eq('gst_no', gst_no)
    .limit(1);

  const isDuplicateGSTR9 = existingGSTR9 && existingGSTR9.length > 0;

  let gstr1Added = false;
  let gstr9Added = false;

  // Insert into GSTR1 if not duplicate
  if (!isDuplicateGSTR1) {
    const gstr1Records: GSTR1Form3BInsert[] = monthList.map((month) => ({
      name,
      gst_no,
      user_id,
      password,
      concern_person,
      contact_no,
      email_id,
      periodicity,
      month,
    }));

    const { error } = await supabase.from('gstr1_form3b').insert(gstr1Records);
    if (!error) gstr1Added = true;
  }

  // Insert into GSTR9 if not duplicate
  if (!isDuplicateGSTR9) {
    const gstr9Record: GSTR9_9CInsert = {
      name,
      gst_no,
      user_id,
      password,
      concern_person,
      contact_no,
      email_id,
      periodicity,
    };

    const { error } = await supabase.from('gstr9_9c').insert([gstr9Record]);
    if (!error) gstr9Added = true;
  }

  // Determine message
  if (gstr1Added && gstr9Added) {
    return { success: true, message: 'New data entered successfully in both sheets.', gstr1Added, gstr9Added };
  } else if (gstr1Added) {
    return { success: true, message: 'Data entered in GSTR1 & Form 3B only. GST No. already exists in GSTR9.', gstr1Added, gstr9Added };
  } else if (gstr9Added) {
    return { success: true, message: 'Data entered in GSTR9 & 9C only. GST No. already exists in GSTR1.', gstr1Added, gstr9Added };
  } else {
    return { success: false, message: 'This GST No. already exists in both sheets.', gstr1Added, gstr9Added };
  }
}

export async function searchMasterData(gst_no: string): Promise<{
  success: boolean;
  data: Partial<GSTR1Form3BRow> | null;
  message: string;
}> {
  if (!gst_no) {
    return { success: false, data: null, message: 'Please enter a GST number.' };
  }

  // Search in GSTR1
  const { data: gstr1Data } = await supabase
    .from('gstr1_form3b')
    .select('name, gst_no, user_id, password, concern_person, contact_no, email_id, periodicity')
    .ilike('gst_no', gst_no)
    .limit(1);

  if (gstr1Data && gstr1Data.length > 0) {
    return { success: true, data: gstr1Data[0], message: 'Data found.' };
  }

  // Search in GSTR9
  const { data: gstr9Data } = await supabase
    .from('gstr9_9c')
    .select('name, gst_no, user_id, password, concern_person, contact_no, email_id, periodicity')
    .ilike('gst_no', gst_no)
    .limit(1);

  if (gstr9Data && gstr9Data.length > 0) {
    return { success: true, data: gstr9Data[0], message: 'Data found.' };
  }

  return { success: false, data: null, message: 'GST number not found in either sheet.' };
}

export async function updateMasterData(formData: MasterDataForm): Promise<{
  success: boolean;
  message: string;
}> {
  const { gst_no, name, user_id, password, concern_person, contact_no, email_id, periodicity } = formData;

  if (!gst_no) {
    return { success: false, message: 'Please enter a GST number.' };
  }

  let matchFound = false;

  // Update GSTR1
  const { data: gstr1Updated, error: gstr1Error } = await supabase
    .from('gstr1_form3b')
    .update({ name, user_id, password, concern_person, contact_no, email_id, periodicity })
    .ilike('gst_no', gst_no)
    .select();

  if (gstr1Updated && gstr1Updated.length > 0) matchFound = true;

  // Update GSTR9
  const { data: gstr9Updated, error: gstr9Error } = await supabase
    .from('gstr9_9c')
    .update({ name, user_id, password, concern_person, contact_no, email_id, periodicity })
    .ilike('gst_no', gst_no)
    .select();

  if (gstr9Updated && gstr9Updated.length > 0) matchFound = true;

  if (matchFound) {
    return { success: true, message: 'Data updated successfully.' };
  } else {
    return { success: false, message: 'GST number not found in either sheet.' };
  }
}

// =========================================
// CMP-08 & GSTR4 Operations
// =========================================

export async function addNewDataToCMP08(formData: MasterDataForm): Promise<{
  success: boolean;
  message: string;
  cmp08Added: boolean;
  gstr4Added: boolean;
}> {
  const { name, gst_no, user_id, password, concern_person, contact_no, email_id, periodicity, start_quarter, end_quarter } = formData;

  // Validate required fields
  if (!name || !gst_no || !user_id || !password || !concern_person || !contact_no || !email_id || !periodicity || !start_quarter || !end_quarter) {
    return { success: false, message: 'Please fill all fields.', cmp08Added: false, gstr4Added: false };
  }

  // Generate quarter range
  const quarterList = getQuarterRange(start_quarter, end_quarter);
  if (quarterList.length === 0) {
    return { success: false, message: 'Invalid quarter format.', cmp08Added: false, gstr4Added: false };
  }

  // Check for duplicates in CMP-08
  const { data: existingCMP08 } = await supabase
    .from('cmp08')
    .select('gst_no')
    .eq('gst_no', gst_no)
    .limit(1);

  const isDuplicateCMP08 = existingCMP08 && existingCMP08.length > 0;

  // Check for duplicates in GSTR4
  const { data: existingGSTR4 } = await supabase
    .from('gstr4')
    .select('gst_no')
    .eq('gst_no', gst_no)
    .limit(1);

  const isDuplicateGSTR4 = existingGSTR4 && existingGSTR4.length > 0;

  let cmp08Added = false;
  let gstr4Added = false;

  // Insert into CMP-08 if not duplicate
  if (!isDuplicateCMP08) {
    const cmp08Records: CMP08Insert[] = quarterList.map((quarter) => ({
      name,
      gst_no,
      user_id,
      password,
      concern_person,
      contact_no,
      email_id,
      periodicity,
      quarter,
    }));

    const { error } = await supabase.from('cmp08').insert(cmp08Records);
    if (!error) cmp08Added = true;
  }

  // Insert into GSTR4 if not duplicate
  if (!isDuplicateGSTR4) {
    const gstr4Record: GSTR4Insert = {
      name,
      gst_no,
      user_id,
      password,
      concern_person,
      contact_no,
      email_id,
      periodicity,
    };

    const { error } = await supabase.from('gstr4').insert([gstr4Record]);
    if (!error) gstr4Added = true;
  }

  // Determine message
  if (cmp08Added && gstr4Added) {
    return { success: true, message: 'New data entered successfully in both sheets.', cmp08Added, gstr4Added };
  } else if (cmp08Added) {
    return { success: true, message: 'Data entered in CMP-08 only. GSTIN already exists in GSTR4.', cmp08Added, gstr4Added };
  } else if (gstr4Added) {
    return { success: true, message: 'Data entered in GSTR4 only. GSTIN already exists in CMP-08.', cmp08Added, gstr4Added };
  } else {
    return { success: false, message: 'This GSTIN already exists in both sheets.', cmp08Added, gstr4Added };
  }
}

export async function searchCMP08Data(gst_no: string): Promise<{
  success: boolean;
  data: Partial<CMP08Row> | null;
  message: string;
}> {
  if (!gst_no) {
    return { success: false, data: null, message: 'Please enter a GST number.' };
  }

  // Search in CMP-08
  const { data: cmp08Data } = await supabase
    .from('cmp08')
    .select('name, gst_no, user_id, password, concern_person, contact_no, email_id, periodicity')
    .ilike('gst_no', gst_no)
    .limit(1);

  if (cmp08Data && cmp08Data.length > 0) {
    return { success: true, data: cmp08Data[0], message: 'Data found.' };
  }

  // Search in GSTR4
  const { data: gstr4Data } = await supabase
    .from('gstr4')
    .select('name, gst_no, user_id, password, concern_person, contact_no, email_id, periodicity')
    .ilike('gst_no', gst_no)
    .limit(1);

  if (gstr4Data && gstr4Data.length > 0) {
    return { success: true, data: gstr4Data[0], message: 'Data found.' };
  }

  return { success: false, data: null, message: 'GST number not found in CMP-08 or GSTR4 sheets.' };
}

export async function updateCMP08Data(formData: MasterDataForm): Promise<{
  success: boolean;
  message: string;
}> {
  const { gst_no, name, user_id, password, concern_person, contact_no, email_id, periodicity } = formData;

  if (!gst_no) {
    return { success: false, message: 'Please enter a GST number.' };
  }

  let matchFound = false;

  // Update CMP-08
  const { data: cmp08Updated } = await supabase
    .from('cmp08')
    .update({ name, user_id, password, concern_person, contact_no, email_id, periodicity })
    .ilike('gst_no', gst_no)
    .select();

  if (cmp08Updated && cmp08Updated.length > 0) matchFound = true;

  // Update GSTR4
  const { data: gstr4Updated } = await supabase
    .from('gstr4')
    .update({ name, user_id, password, concern_person, contact_no, email_id, periodicity })
    .ilike('gst_no', gst_no)
    .select();

  if (gstr4Updated && gstr4Updated.length > 0) matchFound = true;

  if (matchFound) {
    return { success: true, message: 'Data updated successfully.' };
  } else {
    return { success: false, message: 'GST number not found in CMP-08 or GSTR4 for update.' };
  }
}

// =========================================
// ARN Update Operations
// =========================================

export async function updateGSTR1ARN(
  gst_no: string,
  month: string,
  arn_no: string,
  filing_date: string
): Promise<{ success: boolean; message: string; requiresPassword: boolean }> {
  if (!gst_no || !month || !arn_no || !filing_date) {
    return { success: false, message: 'Please fill all fields.', requiresPassword: false };
  }

  // Validate ARN format
  if (!isValidARN(arn_no)) {
    return { success: false, message: 'ARN No. is not valid.', requiresPassword: false };
  }

  // Check if GST No. exists
  const { data: gstExists } = await supabase
    .from('gstr1_form3b')
    .select('id')
    .ilike('gst_no', gst_no)
    .limit(1);

  if (!gstExists || gstExists.length === 0) {
    return { success: false, message: 'This GST No. does not exist.', requiresPassword: false };
  }

  // Check for duplicate ARN (excluding exceptions)
  if (!ARN_EXCEPTIONS.includes(arn_no)) {
    const { data: duplicateARN } = await supabase
      .from('gstr1_form3b')
      .select('id')
      .eq('gstr1_arn_no', arn_no)
      .limit(1);

    if (duplicateARN && duplicateARN.length > 0) {
      return { success: false, message: 'This ARN number already exists in the ARN Sheet.', requiresPassword: false };
    }
  }

  // Find matching row
  const { data: matchingRow } = await supabase
    .from('gstr1_form3b')
    .select('id, gstr1_arn_no, gstr1_filing_date')
    .ilike('gst_no', gst_no)
    .eq('month', month)
    .limit(1);

  if (!matchingRow || matchingRow.length === 0) {
    return { success: false, message: 'Matching GST No. and Month not found.', requiresPassword: false };
  }

  const row = matchingRow[0];

  // Check if data already exists (requires password)
  if (row.gstr1_arn_no && row.gstr1_filing_date) {
    return { success: false, message: 'Data already exists. Password required.', requiresPassword: true };
  }

  // Update the record
  const { error } = await supabase
    .from('gstr1_form3b')
    .update({ gstr1_arn_no: arn_no, gstr1_filing_date: filing_date })
    .eq('id', row.id);

  if (error) {
    return { success: false, message: 'Failed to update data.', requiresPassword: false };
  }

  return { success: true, message: 'Data has been saved successfully.', requiresPassword: false };
}

export async function updateGSTR1ARNWithPassword(
  gst_no: string,
  month: string,
  arn_no: string,
  filing_date: string
): Promise<{ success: boolean; message: string }> {
  const { data: matchingRow } = await supabase
    .from('gstr1_form3b')
    .select('id')
    .ilike('gst_no', gst_no)
    .eq('month', month)
    .limit(1);

  if (!matchingRow || matchingRow.length === 0) {
    return { success: false, message: 'Record not found.' };
  }

  const { error } = await supabase
    .from('gstr1_form3b')
    .update({ gstr1_arn_no: arn_no, gstr1_filing_date: filing_date })
    .eq('id', matchingRow[0].id);

  if (error) {
    return { success: false, message: 'Failed to update data.' };
  }

  return { success: true, message: 'Data has been saved successfully.' };
}

export async function updateForm3BARN(
  gst_no: string,
  month: string,
  arn_no: string,
  filing_date: string
): Promise<{ success: boolean; message: string; requiresPassword: boolean }> {
  if (!gst_no || !month || !arn_no || !filing_date) {
    return { success: false, message: 'Please fill all fields.', requiresPassword: false };
  }

  // Validate ARN format
  if (!isValidARN(arn_no, FORM_3B_EXCEPTIONS)) {
    return { success: false, message: 'ARN No. is not valid.', requiresPassword: false };
  }

  // Find matching row
  const { data: matchingRow } = await supabase
    .from('gstr1_form3b')
    .select('id, form3b_arn_no, form3b_filing_date')
    .ilike('gst_no', gst_no)
    .eq('month', month)
    .limit(1);

  if (!matchingRow || matchingRow.length === 0) {
    return { success: false, message: 'This GST No. does not exist.', requiresPassword: false };
  }

  const row = matchingRow[0];

  // Check for duplicate ARN
  if (!FORM_3B_EXCEPTIONS.includes(arn_no)) {
    const { data: duplicateARN } = await supabase
      .from('gstr1_form3b')
      .select('id')
      .eq('form3b_arn_no', arn_no)
      .limit(1);

    if (duplicateARN && duplicateARN.length > 0) {
      return { success: false, message: 'This ARN number already exists in the ARN Sheet.', requiresPassword: false };
    }
  }

  // Check if data already exists
  if (row.form3b_arn_no && row.form3b_filing_date) {
    return { success: false, message: 'Data already exists. Password required.', requiresPassword: true };
  }

  // Update the record
  const { error } = await supabase
    .from('gstr1_form3b')
    .update({ form3b_arn_no: arn_no, form3b_filing_date: filing_date })
    .eq('id', row.id);

  if (error) {
    return { success: false, message: 'Failed to update data.', requiresPassword: false };
  }

  return { success: true, message: 'Data has been saved successfully.', requiresPassword: false };
}

export async function updateForm3BARNWithPassword(
  gst_no: string,
  month: string,
  arn_no: string,
  filing_date: string
): Promise<{ success: boolean; message: string }> {
  const { data: matchingRow } = await supabase
    .from('gstr1_form3b')
    .select('id')
    .ilike('gst_no', gst_no)
    .eq('month', month)
    .limit(1);

  if (!matchingRow || matchingRow.length === 0) {
    return { success: false, message: 'Record not found.' };
  }

  const { error } = await supabase
    .from('gstr1_form3b')
    .update({ form3b_arn_no: arn_no, form3b_filing_date: filing_date })
    .eq('id', matchingRow[0].id);

  if (error) {
    return { success: false, message: 'Failed to update data.' };
  }

  return { success: true, message: 'Data has been saved successfully.' };
}

export async function updateCMP08ARN(
  gst_no: string,
  quarter: string,
  arn_no: string,
  filing_date: string
): Promise<{ success: boolean; message: string; requiresPassword: boolean }> {
  if (!gst_no || !quarter || !arn_no || !filing_date) {
    return { success: false, message: 'Please fill all fields.', requiresPassword: false };
  }

  // Validate ARN format
  if (!isValidARN(arn_no)) {
    return { success: false, message: 'ARN No. is not valid.', requiresPassword: false };
  }

  // Check for duplicate ARN
  if (!ARN_EXCEPTIONS.includes(arn_no)) {
    const { data: duplicateARN } = await supabase
      .from('cmp08')
      .select('id')
      .eq('cmp08_arn_no', arn_no)
      .limit(1);

    if (duplicateARN && duplicateARN.length > 0) {
      return { success: false, message: 'This ARN number already exists in the ARN Sheet.', requiresPassword: false };
    }
  }

  // Check if GST No. exists
  const { data: gstExists } = await supabase
    .from('cmp08')
    .select('id')
    .ilike('gst_no', gst_no)
    .limit(1);

  if (!gstExists || gstExists.length === 0) {
    return { success: false, message: 'This GST No. does not exist.', requiresPassword: false };
  }

  // Find matching row
  const { data: matchingRow } = await supabase
    .from('cmp08')
    .select('id, cmp08_arn_no, cmp08_filing_date')
    .ilike('gst_no', gst_no)
    .eq('quarter', quarter)
    .limit(1);

  if (!matchingRow || matchingRow.length === 0) {
    return { success: false, message: 'Quarter does not match for this GST No.', requiresPassword: false };
  }

  const row = matchingRow[0];

  // Check if data already exists
  if (row.cmp08_arn_no && row.cmp08_filing_date) {
    return { success: false, message: 'Data already exists. Password required.', requiresPassword: true };
  }

  // Update the record
  const { error } = await supabase
    .from('cmp08')
    .update({ cmp08_arn_no: arn_no, cmp08_filing_date: filing_date })
    .eq('id', row.id);

  if (error) {
    return { success: false, message: 'Failed to update data.', requiresPassword: false };
  }

  return { success: true, message: 'Data has been saved successfully.', requiresPassword: false };
}

export async function updateCMP08ARNWithPassword(
  gst_no: string,
  quarter: string,
  arn_no: string,
  filing_date: string
): Promise<{ success: boolean; message: string }> {
  const { data: matchingRow } = await supabase
    .from('cmp08')
    .select('id')
    .ilike('gst_no', gst_no)
    .eq('quarter', quarter)
    .limit(1);

  if (!matchingRow || matchingRow.length === 0) {
    return { success: false, message: 'Record not found.' };
  }

  const { error } = await supabase
    .from('cmp08')
    .update({ cmp08_arn_no: arn_no, cmp08_filing_date: filing_date })
    .eq('id', matchingRow[0].id);

  if (error) {
    return { success: false, message: 'Failed to update data.' };
  }

  return { success: true, message: 'Data has been saved successfully.' };
}

export async function updateGSTR9ARN(
  gst_no: string,
  gstr9_arn_no: string | null,
  gstr9_filing_date: string | null,
  gstr9c_arn_no: string | null,
  gstr9c_filing_date: string | null
): Promise<{ success: boolean; message: string; requiresPassword: boolean; requiresPasswordFor: 'gstr9' | 'gstr9c' | 'both' | null }> {
  if (!gst_no) {
    return { success: false, message: 'Please enter GST No.', requiresPassword: false, requiresPasswordFor: null };
  }

  // Find matching row
  const { data: matchingRow } = await supabase
    .from('gstr9_9c')
    .select('*')
    .ilike('gst_no', gst_no)
    .limit(1);

  if (!matchingRow || matchingRow.length === 0) {
    return { success: false, message: 'This GST No. does not exist.', requiresPassword: false, requiresPasswordFor: null };
  }

  const row = matchingRow[0];
  const updates: Partial<GSTR9_9CRow> = {};
  let requiresPasswordFor: 'gstr9' | 'gstr9c' | 'both' | null = null;

  // GSTR9 validation
  if (gstr9_arn_no || gstr9_filing_date) {
    if (!gstr9_arn_no || !gstr9_filing_date) {
      return { success: false, message: 'Both GSTR-9 ARN No. and Filing Date are required.', requiresPassword: false, requiresPasswordFor: null };
    }

    if (!isValidARN(gstr9_arn_no)) {
      return { success: false, message: 'ARN No. for GSTR-9 is not valid.', requiresPassword: false, requiresPasswordFor: null };
    }

    // Check for duplicate ARN
    if (!ARN_EXCEPTIONS.includes(gstr9_arn_no)) {
      const { data: duplicateARN } = await supabase
        .from('gstr9_9c')
        .select('id')
        .eq('gstr9_arn_no', gstr9_arn_no)
        .neq('id', row.id)
        .limit(1);

      if (duplicateARN && duplicateARN.length > 0) {
        return { success: false, message: 'GSTR-9 ARN number already exists.', requiresPassword: false, requiresPasswordFor: null };
      }
    }

    if (row.gstr9_arn_no && row.gstr9_filing_date) {
      requiresPasswordFor = 'gstr9';
    } else {
      updates.gstr9_arn_no = gstr9_arn_no;
      updates.gstr9_filing_date = gstr9_filing_date;
    }
  }

  // GSTR9C validation
  if (gstr9c_arn_no || gstr9c_filing_date) {
    if (!gstr9c_arn_no || !gstr9c_filing_date) {
      return { success: false, message: 'Both GSTR-9C ARN No. and Filing Date are required.', requiresPassword: false, requiresPasswordFor: null };
    }

    if (!isValidARN(gstr9c_arn_no)) {
      return { success: false, message: 'ARN No. for GSTR-9C is not valid.', requiresPassword: false, requiresPasswordFor: null };
    }

    // Check for duplicate ARN
    if (!ARN_EXCEPTIONS.includes(gstr9c_arn_no)) {
      const { data: duplicateARN } = await supabase
        .from('gstr9_9c')
        .select('id')
        .eq('gstr9c_arn_no', gstr9c_arn_no)
        .neq('id', row.id)
        .limit(1);

      if (duplicateARN && duplicateARN.length > 0) {
        return { success: false, message: 'GSTR-9C ARN number already exists.', requiresPassword: false, requiresPasswordFor: null };
      }
    }

    if (row.gstr9c_arn_no && row.gstr9c_filing_date) {
      requiresPasswordFor = requiresPasswordFor === 'gstr9' ? 'both' : 'gstr9c';
    } else {
      updates.gstr9c_arn_no = gstr9c_arn_no;
      updates.gstr9c_filing_date = gstr9c_filing_date;
    }
  }

  if (requiresPasswordFor) {
    return { success: false, message: 'Existing data found. Password required.', requiresPassword: true, requiresPasswordFor };
  }

  if (Object.keys(updates).length === 0) {
    return { success: false, message: 'Please enter data for either GSTR-9 or GSTR-9C.', requiresPassword: false, requiresPasswordFor: null };
  }

  // Update the record
  const { error } = await supabase
    .from('gstr9_9c')
    .update(updates)
    .eq('id', row.id);

  if (error) {
    return { success: false, message: 'Failed to update data.', requiresPassword: false, requiresPasswordFor: null };
  }

  return { success: true, message: 'Data has been saved successfully.', requiresPassword: false, requiresPasswordFor: null };
}

export async function updateGSTR9ARNWithPassword(
  gst_no: string,
  gstr9_arn_no: string | null,
  gstr9_filing_date: string | null,
  gstr9c_arn_no: string | null,
  gstr9c_filing_date: string | null
): Promise<{ success: boolean; message: string }> {
  const { data: matchingRow } = await supabase
    .from('gstr9_9c')
    .select('id')
    .ilike('gst_no', gst_no)
    .limit(1);

  if (!matchingRow || matchingRow.length === 0) {
    return { success: false, message: 'Record not found.' };
  }

  const updates: Record<string, string | null> = {};
  if (gstr9_arn_no) updates.gstr9_arn_no = gstr9_arn_no;
  if (gstr9_filing_date) updates.gstr9_filing_date = gstr9_filing_date;
  if (gstr9c_arn_no) updates.gstr9c_arn_no = gstr9c_arn_no;
  if (gstr9c_filing_date) updates.gstr9c_filing_date = gstr9c_filing_date;

  const { error } = await supabase
    .from('gstr9_9c')
    .update(updates)
    .eq('id', matchingRow[0].id);

  if (error) {
    return { success: false, message: 'Failed to update data.' };
  }

  return { success: true, message: 'Data has been saved successfully.' };
}

export async function updateGSTR4ARN(
  gst_no: string,
  arn_no: string,
  filing_date: string
): Promise<{ success: boolean; message: string; requiresPassword: boolean }> {
  if (!gst_no) {
    return { success: false, message: 'Please enter GST No.', requiresPassword: false };
  }

  // Find matching row
  const { data: matchingRow } = await supabase
    .from('gstr4')
    .select('*')
    .ilike('gst_no', gst_no)
    .limit(1);

  if (!matchingRow || matchingRow.length === 0) {
    return { success: false, message: 'This GST No. does not exist.', requiresPassword: false };
  }

  const row = matchingRow[0];

  // Validate ARN format
  if (!isValidARN(arn_no)) {
    return { success: false, message: 'ARN No. is not valid.', requiresPassword: false };
  }

  // Check for duplicate ARN
  if (!ARN_EXCEPTIONS.includes(arn_no)) {
    const { data: duplicateARN } = await supabase
      .from('gstr4')
      .select('id')
      .eq('gstr4_arn_no', arn_no)
      .neq('id', row.id)
      .limit(1);

    if (duplicateARN && duplicateARN.length > 0) {
      return { success: false, message: 'This ARN number already exists in the ARN Sheet.', requiresPassword: false };
    }
  }

  // Check if data already exists
  if (row.gstr4_arn_no || row.gstr4_filing_date) {
    return { success: false, message: 'Data already exists. Password required.', requiresPassword: true };
  }

  // Update the record
  const { error } = await supabase
    .from('gstr4')
    .update({ gstr4_arn_no: arn_no, gstr4_filing_date: filing_date })
    .eq('id', row.id);

  if (error) {
    return { success: false, message: 'Failed to update data.', requiresPassword: false };
  }

  return { success: true, message: 'Data has been saved successfully.', requiresPassword: false };
}

export async function updateGSTR4ARNWithPassword(
  gst_no: string,
  arn_no: string,
  filing_date: string
): Promise<{ success: boolean; message: string }> {
  const { data: matchingRow } = await supabase
    .from('gstr4')
    .select('id')
    .ilike('gst_no', gst_no)
    .limit(1);

  if (!matchingRow || matchingRow.length === 0) {
    return { success: false, message: 'Record not found.' };
  }

  const { error } = await supabase
    .from('gstr4')
    .update({ gstr4_arn_no: arn_no, gstr4_filing_date: filing_date })
    .eq('id', matchingRow[0].id);

  if (error) {
    return { success: false, message: 'Failed to update data.' };
  }

  return { success: true, message: 'Data has been saved successfully.' };
}

// =========================================
// Data Fetching Operations
// =========================================

export async function fetchGSTR1Data(): Promise<GSTR1Form3BRow[]> {
  const { data, error } = await supabase
    .from('gstr1_form3b')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching GSTR1 data:', error);
    return [];
  }

  return data || [];
}

export async function fetchGSTR9Data(): Promise<GSTR9_9CRow[]> {
  const { data, error } = await supabase
    .from('gstr9_9c')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching GSTR9 data:', error);
    return [];
  }

  return data || [];
}

export async function fetchCMP08Data(): Promise<CMP08Row[]> {
  const { data, error } = await supabase
    .from('cmp08')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching CMP08 data:', error);
    return [];
  }

  return data || [];
}

export async function fetchGSTR4Data(): Promise<GSTR4Row[]> {
  const { data, error } = await supabase
    .from('gstr4')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching GSTR4 data:', error);
    return [];
  }

  return data || [];
}

// Get months for a specific GST No. (for dropdowns)
export async function getMonthsForGST(gst_no: string): Promise<string[]> {
  const { data } = await supabase
    .from('gstr1_form3b')
    .select('month')
    .ilike('gst_no', gst_no)
    .order('month');

  return data?.map((d) => d.month) || [];
}

// Get quarters for a specific GST No. (for dropdowns)
export async function getQuartersForGST(gst_no: string): Promise<string[]> {
  const { data } = await supabase
    .from('cmp08')
    .select('quarter')
    .ilike('gst_no', gst_no)
    .order('quarter');

  return data?.map((d) => d.quarter) || [];
}
