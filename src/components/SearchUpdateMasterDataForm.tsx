'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { searchMasterData, updateMasterData } from '@/lib/database';
import { MasterDataForm } from '@/types/database';
import { Search, Save } from 'lucide-react';

interface SearchUpdateMasterDataFormProps {
  onSuccess?: () => void;
}

export default function SearchUpdateMasterDataForm({ onSuccess }: SearchUpdateMasterDataFormProps) {
  const [loading, setLoading] = useState(false);
  const [searchGST, setSearchGST] = useState('');
  const [formData, setFormData] = useState<MasterDataForm>({
    name: '',
    gst_no: '',
    user_id: '',
    password: '',
    concern_person: '',
    contact_no: '',
    email_id: '',
    periodicity: '',
  });
  const [dataFound, setDataFound] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSearch = async () => {
    if (!searchGST) {
      toast.error('Please enter a GST number');
      return;
    }

    setLoading(true);
    try {
      const result = await searchMasterData(searchGST);
      if (result.success && result.data) {
        setFormData({
          name: result.data.name || '',
          gst_no: result.data.gst_no || '',
          user_id: result.data.user_id || '',
          password: result.data.password || '',
          concern_person: result.data.concern_person || '',
          contact_no: result.data.contact_no || '',
          email_id: result.data.email_id || '',
          periodicity: result.data.periodicity || '',
        });
        setDataFound(true);
        toast.success('Data found');
      } else {
        toast.error(result.message);
        setDataFound(false);
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updateMasterData(formData);
      if (result.success) {
        toast.success(result.message);
        setFormData({
          name: '',
          gst_no: '',
          user_id: '',
          password: '',
          concern_person: '',
          contact_no: '',
          email_id: '',
          periodicity: '',
        });
        setSearchGST('');
        setDataFound(false);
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
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
        Update Master Data (GSTR1 / GSTR9)
      </h2>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">Search by GST No</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={searchGST}
            onChange={(e) => setSearchGST(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter GST No to search"
          />
          <button
            type="button"
            onClick={handleSearch}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 text-white font-medium rounded-md hover:bg-gray-700 disabled:bg-gray-400 flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            Search
          </button>
        </div>
      </div>

      {dataFound && (
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">GST No</label>
              <input
                type="text"
                name="gst_no"
                value={formData.gst_no}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                readOnly
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ID</label>
              <input
                type="text"
                name="user_id"
                value={formData.user_id}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="text"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Concern Person</label>
              <input
                type="text"
                name="concern_person"
                value={formData.concern_person}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact No.</label>
              <input
                type="text"
                name="contact_no"
                value={formData.contact_no}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email ID</label>
              <input
                type="email"
                name="email_id"
                value={formData.email_id}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Periodicity</label>
              <select
                name="periodicity"
                value={formData.periodicity}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
              </select>
            </div>
          </div>
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto px-6 py-2 bg-amber-600 text-white font-medium rounded-md hover:bg-amber-700 disabled:bg-amber-400 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {loading ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
