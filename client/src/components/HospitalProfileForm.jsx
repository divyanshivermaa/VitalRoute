/**
 * Hospital Profile Edit Form Component
 * Allows hospitals to update their information
 */

import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { hospitalService } from '../services/api';

export const HospitalProfileForm = ({ hospital, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: hospital?.name || '',
    address: hospital?.address || '',
    contact: hospital?.contact || '',
    facilities: hospital?.facilities || [],
    specialties: hospital?.specialties || []
  });

  const [facilityInput, setFacilityInput] = useState('');
  const [specialtyInput, setSpecialtyInput] = useState('');
  const [loading, setLoading] = useState(false);

  const commonFacilities = [
    'ICU',
    'Emergency',
    'Surgery',
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'Maternity',
    'Dialysis',
    'Radiology',
    'Pathology',
    'Pharmacy',
    'Ambulance',
    'Blood Bank'
  ];

  const specialties = [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'Obstetrics',
    'General Surgery',
    'Psychiatry',
    'Dermatology',
    'ENT',
    'Oncology',
    'Gastroenterology',
    'Pulmonology',
    'Nephrology',
    'Emergency Medicine'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addFacility = () => {
    if (facilityInput.trim() && !formData.facilities.includes(facilityInput.trim())) {
      setFormData(prev => ({
        ...prev,
        facilities: [...prev.facilities, facilityInput.trim()]
      }));
      setFacilityInput('');
    }
  };

  const removeFacility = (facility) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities.filter(f => f !== facility)
    }));
  };

  const addSpecialty = () => {
    if (specialtyInput && !formData.specialties.includes(specialtyInput)) {
      setFormData(prev => ({
        ...prev,
        specialties: [...prev.specialties, specialtyInput]
      }));
      setSpecialtyInput('');
    }
  };

  const removeSpecialty = (specialty) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter(s => s !== specialty)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.address.trim() || !formData.contact.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await hospitalService.updateProfile(formData);
      toast.success('Hospital information updated successfully!');
      onUpdate(formData);
    } catch (error) {
      console.error('Error updating hospital profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update hospital information');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 mb-6">
      <h2 className="text-xl font-semibold mb-6">Edit Hospital Information</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Hospital Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hospital Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
            required
          />
        </div>

        {/* Contact Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Contact Number *
          </label>
          <input
            type="tel"
            name="contact"
            value={formData.contact}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
            required
          />
        </div>
      </div>

      {/* Address */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Address *
        </label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          rows="3"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
          required
        />
      </div>

      {/* Specialties */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Medical Specialties
        </label>
        <div className="flex gap-2 mb-3">
          <select
            value={specialtyInput}
            onChange={(e) => setSpecialtyInput(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
          >
            <option value="">Select a specialty</option>
            {specialties.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={addSpecialty}
            className="px-4 py-2 bg-[#00C2A8] text-white rounded hover:bg-teal-600 transition-colors"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.specialties.map(specialty => (
            <div
              key={specialty}
              className="px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-sm flex items-center gap-2"
            >
              {specialty}
              <button
                type="button"
                onClick={() => removeSpecialty(specialty)}
                className="text-red-600 hover:text-red-800 font-bold"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Facilities */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Facilities
        </label>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={facilityInput}
            onChange={(e) => setFacilityInput(e.target.value)}
            placeholder="e.g., ICU, Emergency, Surgery"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00C2A8]"
            list="facilities-list"
          />
          <datalist id="facilities-list">
            {commonFacilities.map(facility => (
              <option key={facility} value={facility} />
            ))}
          </datalist>
          <button
            type="button"
            onClick={addFacility}
            className="px-4 py-2 bg-[#00C2A8] text-white rounded hover:bg-teal-600 transition-colors"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.facilities.map(facility => (
            <div
              key={facility}
              className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm flex items-center gap-2"
            >
              {facility}
              <button
                type="button"
                onClick={() => removeFacility(facility)}
                className="text-red-600 hover:text-red-800 font-bold"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full px-4 py-2 bg-[#00C2A8] text-white rounded hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Updating...' : 'Update Hospital Information'}
      </button>
    </form>
  );
};

export default HospitalProfileForm;
