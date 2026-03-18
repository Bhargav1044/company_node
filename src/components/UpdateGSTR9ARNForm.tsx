'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { ARN_EXCEPTIONS } from '@/lib/supabase';
import { updateGSTR9ARN, updateGSTR9ARNWithPassword } from '@/lib/database';
import PasswordModal from './PasswordModal';

interface UpdateGSTR9ARNFormProps {
  onSuccess?: () => void;
}

export default function UpdateGSTR9ARNForm({ onSuccess }: UpdateGSTR9ARNFormProps) {
  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [formData, setFormData] = useState({
    gst_no: '',
    gstr9_arn_no: '',
    gstr9_filing_date: '',
    gstr9c_arn_no: '',
    gstr9c_filing_date: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updateGSTR9ARN(
        formData.gst_no,
        formData.gstr9_arn_no || null,
        formData.gstr9_filing_date || null,
        formData.gstr9c_arn_no || null,
        formData.gstr9c_filing_date || null
      );

      if (result.requiresPassword) {
        setShowPasswordModal(true);
      } else if (result.success) {
        toast.success(result.message);
        setFormData({
          gst_no: '',
          gstr9_arn_no: '',
          gstr9_filing_date: '',
          gstr9c_arn_no: '',
          gstr9c_filing_date: '',
        });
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
      const result = await updateGSTR9ARNWithPassword(
        formData.gst_no,
        formData.gstr9_arn_no || null,
        formData.gstr9_filing_date || null,
        formData.gstr9c_arn_no || null,
        formData.gstr9c_filing_date || null
      );

      if (result.success) {
        toast.success(result.message);
        setFormData({
          gst_no: '',
          gstr9_arn_no: '',
          gstr9_filing_date: '',
          gstr9c_arn_no: '',
          gstr9c_filing_date: '',
        });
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
          Update GSTR9 & 9C ARN No. & Date
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">GST No</label>
              <input
                type="text"
                name="gst_no"
                value={formData.gst_no}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div className="border-t pt-4 mt-4">
            <h3 className="text-lg font-medium text-gray-700 mb-3">GSTR-9</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">GSTR9 ARN No.</label>
                <input
                  type="text"
                  name="gstr9_arn_no"
                  value={formData.gstr9_arn_no}
                  onChange={handleChange}
                  list="gstr9-arn-exceptions"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <datalist id="gstr9-arn-exceptions">
                  {ARN_EXCEPTIONS.map((ex) => (
                    <option key={ex} value={ex} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">GSTR9 Filing Date</label>
                <input
                  type="date"
                  name="gstr9_filing_date"
                  value={formData.gstr9_filing_date}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-4 mt-4">
            <h3 className="text-lg font-medium text-gray-700 mb-3">GSTR-9C</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">GSTR9C ARN No.</label>
                <input
                  type="text"
                  name="gstr9c_arn_no"
                  value={formData.gstr9c_arn_no}
                  onChange={handleChange}
                  list="gstr9c-arn-exceptions"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <datalist id="gstr9c-arn-exceptions">
                  {ARN_EXCEPTIONS.map((ex) => (
                    <option key={ex} value={ex} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">GSTR9C Filing Date</label>
                <input
                  type="date"
                  name="gstr9c_filing_date"
                  value={formData.gstr9c_filing_date}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto px-6 py-2 bg-teal-600 text-white font-medium rounded-md hover:bg-teal-700 disabled:bg-teal-400 disabled:cursor-not-allowed"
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
        title="Existing Data Found"
      />
    </>
  );
}
