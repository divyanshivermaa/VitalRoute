/**
 * Hospital Bed Management Component
 * Allows hospitals to track and update bed availability
 */

import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { hospitalService } from '../services/api';

export const BedManagement = ({ hospital, onUpdate }) => {
  const [beds, setBeds] = useState({
    availableBeds: hospital?.availableBeds || 0,
    totalBeds: hospital?.totalBeds || 0
  });

  const [bedBreakdown, setBedBreakdown] = useState({
    generalWards: hospital?.bedBreakdown?.generalWards || 0,
    privateWards: hospital?.bedBreakdown?.privateWards || 0,
    icuBeds: hospital?.bedBreakdown?.icuBeds || 0,
    icuAvailable: hospital?.bedBreakdown?.icuAvailable || 0
  });

  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (hospital) {
      setBeds({
        availableBeds: hospital.availableBeds || 0,
        totalBeds: hospital.totalBeds || 0
      });
      if (hospital.bedBreakdown) {
        setBedBreakdown(hospital.bedBreakdown);
      }
    }
  }, [hospital]);

  const occupiedBeds = beds.totalBeds - beds.availableBeds;
  const occupancyPercentage = beds.totalBeds > 0 ? ((occupiedBeds / beds.totalBeds) * 100).toFixed(1) : 0;

  const handleBedChange = (e) => {
    const { name, value } = e.target;
    const numValue = Math.max(0, parseInt(value) || 0);
    setBeds(prev => ({
      ...prev,
      [name]: numValue
    }));
  };

  const handleBreakdownChange = (e) => {
    const { name, value } = e.target;
    const numValue = Math.max(0, parseInt(value) || 0);
    setBedBreakdown(prev => ({
      ...prev,
      [name]: numValue
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (beds.availableBeds > beds.totalBeds) {
      toast.error('Available beds cannot exceed total beds');
      return;
    }

    setLoading(true);
    try {
      await hospitalService.updateBedCount({
        ...beds,
        bedBreakdown
      });
      toast.success('Bed information updated successfully!');
      setEditMode(false);
      onUpdate({ ...hospital, ...beds, bedBreakdown });
    } catch (error) {
      console.error('Error updating bed count:', error);
      toast.error(error.response?.data?.message || 'Failed to update bed information');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 mb-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Bed Management</h2>
        <button
          onClick={() => setEditMode(!editMode)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          {editMode ? 'Cancel' : 'Edit'}
        </button>
      </div>

      {!editMode ? (
        // View Mode
        <div>
          {/* Bed Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {/* Total Beds */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
              <div className="text-sm font-medium text-blue-600 mb-1">Total Beds</div>
              <div className="text-3xl font-bold text-blue-900">{beds.totalBeds}</div>
            </div>

            {/* Available Beds */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
              <div className="text-sm font-medium text-green-600 mb-1">Available Beds</div>
              <div className="text-3xl font-bold text-green-900">{beds.availableBeds}</div>
            </div>

            {/* Occupied Beds */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
              <div className="text-sm font-medium text-orange-600 mb-1">Occupied Beds</div>
              <div className="text-3xl font-bold text-orange-900">{occupiedBeds}</div>
            </div>
          </div>

          {/* Occupancy Rate */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Occupancy Rate</span>
              <span className="text-2xl font-bold text-[#00C2A8]">{occupancyPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#00C2A8] to-teal-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${occupancyPercentage}%` }}
              />
            </div>
          </div>

          {/* Bed Breakdown */}
          {bedBreakdown.generalWards > 0 || bedBreakdown.privateWards > 0 || bedBreakdown.icuBeds > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {bedBreakdown.generalWards > 0 && (
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-sm text-gray-600">General Wards</div>
                  <div className="text-2xl font-bold text-gray-900">{bedBreakdown.generalWards}</div>
                </div>
              )}
              {bedBreakdown.privateWards > 0 && (
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-sm text-gray-600">Private Wards</div>
                  <div className="text-2xl font-bold text-gray-900">{bedBreakdown.privateWards}</div>
                </div>
              )}
              {bedBreakdown.icuBeds > 0 && (
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-sm text-gray-600">ICU Beds</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {bedBreakdown.icuAvailable || 0} / {bedBreakdown.icuBeds}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      ) : (
        // Edit Mode
        <form onSubmit={handleSubmit}>
          {/* Total and Available Beds */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Beds *
              </label>
              <input
                type="number"
                name="totalBeds"
                value={beds.totalBeds}
                onChange={handleBedChange}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Beds *
              </label>
              <input
                type="number"
                name="availableBeds"
                value={beds.availableBeds}
                onChange={handleBedChange}
                min="0"
                max={beds.totalBeds}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
                required
              />
            </div>
          </div>

          {/* Bed Breakdown Section */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-semibold text-gray-800 mb-4">Bed Breakdown (Optional)</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  General Wards
                </label>
                <input
                  type="number"
                  name="generalWards"
                  value={bedBreakdown.generalWards}
                  onChange={handleBreakdownChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Private Wards
                </label>
                <input
                  type="number"
                  name="privateWards"
                  value={bedBreakdown.privateWards}
                  onChange={handleBreakdownChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ICU Beds (Total)
                </label>
                <input
                  type="number"
                  name="icuBeds"
                  value={bedBreakdown.icuBeds}
                  onChange={handleBreakdownChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ICU Beds (Available)
                </label>
                <input
                  type="number"
                  name="icuAvailable"
                  value={bedBreakdown.icuAvailable}
                  onChange={handleBreakdownChange}
                  min="0"
                  max={bedBreakdown.icuBeds}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-[#00C2A8] text-white rounded hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Updating...' : 'Save Bed Information'}
            </button>
            <button
              type="button"
              onClick={() => setEditMode(false)}
              className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default BedManagement;
