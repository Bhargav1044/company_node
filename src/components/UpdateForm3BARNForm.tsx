'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { FORM_3B_EXCEPTIONS, generateMonthsList } from '@/lib/supabase';
import { updateForm3BARN, updateForm3BARNWithPassword, getMonthsForGST } from '@/lib/database';
import PasswordModal from './PasswordModal';

interface UpdateForm3BARNFormProps {
  onSuccess?: () => void;
}

export default function UpdateForm3BARNForm({ onSuccess }: UpdateForm3BARNFormProps) {
  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    gst_no: '',
    month: '',
    arn_no: '',
    filing_date: '',
  });

  const allMonths = generateMonthsList(2020, 10);

  const handleGSTNoBlur = async () => {
    if (formData.gst_no) {
      const months = await getMonthsForGST(formData.gst_no);
      setAvailableMonths(months);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updateForm3BARN(
        formData.gst_no,
        formData.month,
        formData.arn_no,
        formData.filing_date
      );

      if (result.requiresPassword) {
        setShowPasswordModal(true);
      } else if (result.success) {
        toast.success(result.message);
        setFormData({ gst_no: '', month: '', arn_no: '', filing_date: '' });
        setAvailableMonths([]);
        onSuccess?.();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordConfirm = async () => {
    setShowPasswordModal(false);
    setLoading(true);

    try {
      const result = await updateForm3BARNWithPassword(
        formData.gst_no,
        formData.month,
        formData.arn_no,
        formData.filing_date
      );

      if (result.success) {
        toast.success(result.message);
        setFormData({ gst_no: '', month: '', arn_no: '', filing_date: '' });
        setAvailableMonths([]);
        onSuccess?.();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
          Update Form 3B ARN No. & Date
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">GST No</label>
              <input
                type="text"
                name="gst_no"
                value={formData.gst_no}
                onChange={handleChange}
                onBlur={handleGSTNoBlur}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
              <select
                name="month"
                value={formData.month}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Month</option>
                {(availableMonths.length > 0 ? availableMonths : allMonths).map((month) => (
                  <option key={month} value={month}>
                    {month}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Form 3B ARN No.</label>
              <input
                type="text"
                name="arn_no"
                value={formData.arn_no}
                onChange={handleChange}
                list="form3b-arn-exceptions"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <datalist id="form3b-arn-exceptions">
                {FORM_3B_EXCEPTIONS.map((ex) => (
                  <option key={ex} value={ex} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Form 3B Filing Date</label>
              <input
                type="date"
                name="filing_date"
                value={formData.filing_date}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto px-6 py-2 bg-purple-600 text-white font-medium rounded-md hover:bg-purple-700 disabled:bg-purple-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
      <PasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onConfirm={handlePasswordConfirm}
        title="Data Already Exists"
      />
    </>
  );
}
