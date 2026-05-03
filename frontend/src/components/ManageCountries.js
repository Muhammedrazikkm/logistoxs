import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-toastify';
import { Plus } from 'lucide-react';
import Select from 'react-select';
import countryList from 'react-select-country-list';
import api from '../api/api';

const ManageCountries = () => {
  const [countries, setCountries] = useState([]);
  const [newCountry, setNewCountry] = useState(null);
  const [loading, setLoading] = useState(true);

  const options = useMemo(() => countryList().getData(), []);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      const { data } = await api.get('/countries');
      setCountries(data);
    } catch (error) {
      toast.error("Failed to load countries");
    } finally {
      setLoading(false);
    }
  };

  const handleAddCountry = async (e) => {
    e.preventDefault();
    if (!newCountry) {
      toast.error("Please select a country");
      return;
    }
    
    try {
      await api.post('/countries', { name: newCountry.label });
      toast.success("Country added successfully");
      setNewCountry(null);
      fetchCountries();
    } catch (error) {
      toast.error(error.response?.data?.msg || "Failed to add country");
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      await api.put(`/countries/${id}`, { isActive: !currentStatus });
      toast.success(`Country ${!currentStatus ? 'enabled' : 'disabled'}`);
      fetchCountries();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  // Custom styles for react-select to match glassmorphism theme
  const customStyles = {
    control: (provided, state) => ({
      ...provided,
      background: 'rgba(15, 23, 42, 0.5)',
      border: state.isFocused ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '0.2rem',
      boxShadow: state.isFocused ? '0 0 0 3px rgba(99, 102, 241, 0.2)' : 'none',
      cursor: 'pointer',
    }),
    singleValue: (provided) => ({
      ...provided,
      color: 'var(--text-main)',
    }),
    input: (provided) => ({
      ...provided,
      color: 'var(--text-main)',
    }),
    menu: (provided) => ({
      ...provided,
      background: 'rgba(30, 41, 59, 0.95)',
      backdropFilter: 'blur(16px)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      zIndex: 50,
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected 
        ? 'var(--primary-color)' 
        : state.isFocused 
          ? 'rgba(99, 102, 241, 0.2)' 
          : 'transparent',
      color: 'var(--text-main)',
      cursor: 'pointer',
      ':active': {
        backgroundColor: 'var(--primary-color)',
      },
    }),
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Manage Countries</h1>
      </div>

      <div className="grid-layout">
        <div className="glass-panel">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Add New Country</h2>
          <form onSubmit={handleAddCountry}>
            <div className="form-group">
              <label className="form-label">Select Country</label>
              <Select 
                options={options} 
                value={newCountry}
                onChange={setNewCountry}
                styles={customStyles}
                placeholder="Search country..."
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              <Plus size={18} /> Add Country
            </button>
          </form>
        </div>

        <div className="glass-panel">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Saved Countries</h2>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Country Name</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {countries.length === 0 ? (
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'center' }}>No countries found</td>
                    </tr>
                  ) : (
                    countries.map(country => (
                      <tr key={country._id} style={{ opacity: country.isActive ? 1 : 0.6 }}>
                        <td style={{ fontWeight: '500' }}>{country.name}</td>
                        <td>
                          <span className={`badge ${country.isActive ? 'badge-completed' : 'badge-pending'}`}>
                            {country.isActive ? 'Enabled' : 'Disabled'}
                          </span>
                        </td>
                        <td>
                          <button 
                            className={`btn ${country.isActive ? 'btn-danger' : 'btn-primary'}`}
                            style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}
                            onClick={() => toggleStatus(country._id, country.isActive)}
                          >
                            {country.isActive ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageCountries;
