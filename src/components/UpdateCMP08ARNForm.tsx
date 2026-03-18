'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { ARN_EXCEPTIONS, generateQuartersList } from '@/lib/supabase';
import { updateCMP08ARN, updateCMP08ARNWithPassword, getQuartersForGST } from '@/lib/database';
import PasswordModal from './PasswordModal';

interface UpdateCMP08ARNFormProps {
  onSuccess?: () => void;
}

export default function UpdateCMP08ARNForm({ onSuccess }: UpdateCMP08ARNFormProps) {
  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [availableQuarters, setAvailableQuarters] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    gst_no: '',
    quarter: '',
    arn_no: '',
    filing_date: '',
  });

  const allQuarters = generateQuartersList(2020, 10);

  const handleGSTNoBlur = async () => {
    if (formData.gst_no) {
      const quarters = await getQuartersForGST(formData.gst_no);
      setAvailableQuarters(quarters);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updateCMP08ARN(
        formData.gst_no,
        formData.quarter,
        formData.arn_no,
        formData.filing_date
      );

      if (result.requiresPassword) {
        setShowPasswordModal(true);
      } else if (result.success) {
        toast.success(result.message);
        setFormData({ gst_no: '', quarter: '', arn_no: '', filing_date: '' });
        setAvailableQuarters([]);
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
      const result = await updateCMP08ARNWithPassword(
        formData.gst_no,
        formData.quarter,
        formData.arn_no,
        formData.filing_date
      );

      if (result.success) {
        toast.success(result.message);
        setFormData({ gst_no: '', quarter: '', arn_no: '', filing_date: '' });
        setAvailableQuarters([]);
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
          Update CMP-08 ARN No. & Date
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Quarter</label>
              <select
                name="quarter"
                value={formData.quarter}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Quarter</option>
                {(availableQuarters.length > 0 ? availableQuarters : allQuarters).map((quarter) => (
                  <option key={quarter} value={quarter}>
                    {quarter}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CMP-08 ARN No.</label>
              <input
                type="text"
                name="arn_no"
                value={formData.arn_no}
                onChange={handleChange}
                list="cmp08-arn-exceptions"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <datalist id="cmp08-arn-exceptions">
                {ARN_EXCEPTIONS.map((ex) => (
                  <option key={ex} value={ex} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CMP-08 Filing Date</label>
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
              className="w-full md:w-auto px-6 py-2 bg-orange-600 text-white font-medium rounded-md hover:bg-orange-700 disabled:bg-orange-400 disabled:cursor-not-allowed"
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
