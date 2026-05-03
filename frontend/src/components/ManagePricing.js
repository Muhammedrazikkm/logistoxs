import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Save, Edit2, Trash2 } from 'lucide-react';
import api from '../api/api';

const ManagePricing = () => {
  const [countries, setCountries] = useState([]);
  const [pricings, setPricings] = useState([]);
  const [docFee, setDocFee] = useState({ enabled: true, type: 'global', fees: { global: 0, air: 0, sea: 0, road: 0 } });
  const [loading, setLoading] = useState(true);

  // New Pricing State
  const [newPrice, setNewPrice] = useState({
    country: '',
    transportType: 'air',
    weight: '',
    price: ''
  });

  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [countriesRes, pricingRes, docFeeRes] = await Promise.all([
        api.get('/countries'),
        api.get('/pricing'),
        api.get('/document-fee')
      ]);
      setCountries(countriesRes.data);
      setPricings(pricingRes.data);
      if (docFeeRes.data) setDocFee(docFeeRes.data);
    } catch (error) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDocFee = async () => {
    try {
      await api.post('/document-fee', docFee);
      toast.success("Document fees saved");
      fetchData();
    } catch (error) {
      toast.error("Failed to save document fees");
    }
  };

  const handleAddPrice = async (e) => {
    e.preventDefault();
    if (!newPrice.country || !newPrice.weight || !newPrice.price) {
      toast.error("Please fill all fields");
      return;
    }
    
    try {
      await api.post('/pricing', newPrice);
      toast.success("Pricing rule added");
      setNewPrice({ ...newPrice, weight: '', price: '' });
      fetchData();
    } catch (error) {
      toast.error("Failed to add pricing rule");
    }
  };

  const handleUpdatePrice = async (id) => {
    try {
      await api.put(`/pricing/${id}`, { price: editPrice });
      toast.success("Pricing updated");
      setEditingId(null);
      fetchData();
    } catch (error) {
      toast.error("Failed to update pricing");
    }
  };

  const handleDeletePrice = async (id) => {
    if (!window.confirm("Are you sure you want to delete this pricing rule?")) return;
    try {
      await api.delete(`/pricing/${id}`);
      toast.success("Pricing rule deleted");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete pricing rule");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Manage Pricing & Fees</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        {/* Document Fees Section */}
        <div className="glass-panel">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
            Document Fees
            <button className="btn btn-primary" onClick={handleSaveDocFee} style={{ padding: '0.25rem 1rem', fontSize: '0.875rem' }}>
              <Save size={16} /> Save Fees
            </button>
          </h2>
          <div className="grid-4-cols">
            <div className="form-group mb-0">
              <label className="form-label">Enabled</label>
              <select className="form-control" value={docFee.enabled} onChange={(e) => setDocFee({...docFee, enabled: e.target.value === 'true'})}>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div className="form-group mb-0">
              <label className="form-label">Fee Type</label>
              <select className="form-control" value={docFee.type} onChange={(e) => setDocFee({...docFee, type: e.target.value})}>
                <option value="global">Global (All types)</option>
                <option value="per_transport">Per Transport Type</option>
              </select>
            </div>
            
            {docFee.type === 'global' ? (
              <div className="form-group mb-0">
                <label className="form-label">Global Fee (QAR)</label>
                <input type="number" className="form-control" value={docFee.fees.global} onChange={(e) => setDocFee({...docFee, fees: {...docFee.fees, global: Number(e.target.value)}})} />
              </div>
            ) : (
              <>
                <div className="form-group mb-0">
                  <label className="form-label">Air Fee</label>
                  <input type="number" className="form-control" value={docFee.fees.air} onChange={(e) => setDocFee({...docFee, fees: {...docFee.fees, air: Number(e.target.value)}})} />
                </div>
                <div className="form-group mb-0">
                  <label className="form-label">Sea Fee</label>
                  <input type="number" className="form-control" value={docFee.fees.sea} onChange={(e) => setDocFee({...docFee, fees: {...docFee.fees, sea: Number(e.target.value)}})} />
                </div>
                <div className="form-group mb-0">
                  <label className="form-label">Road Fee</label>
                  <input type="number" className="form-control" value={docFee.fees.road} onChange={(e) => setDocFee({...docFee, fees: {...docFee.fees, road: Number(e.target.value)}})} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Add Pricing Rule Section */}
        <div className="glass-panel">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Add Pricing Rule</h2>
          <form onSubmit={handleAddPrice} className="grid-5-cols">
            <div className="form-group mb-0">
              <label className="form-label">Country</label>
              <select className="form-control" value={newPrice.country} onChange={(e) => setNewPrice({...newPrice, country: e.target.value})} required>
                <option value="">Select...</option>
                {countries.filter(c => c.isActive).map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group mb-0">
              <label className="form-label">Type</label>
              <select className="form-control" value={newPrice.transportType} onChange={(e) => setNewPrice({...newPrice, transportType: e.target.value})}>
                <option value="air">Air</option>
                <option value="sea">Sea</option>
                <option value="road">Road</option>
              </select>
            </div>
            <div className="form-group mb-0">
              <label className="form-label">Max Weight (kg)</label>
              <input type="number" className="form-control" value={newPrice.weight} onChange={(e) => setNewPrice({...newPrice, weight: e.target.value})} required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label">Price (QAR)</label>
              <input type="number" className="form-control" value={newPrice.price} onChange={(e) => setNewPrice({...newPrice, price: e.target.value})} required />
            </div>
            <button type="submit" className="btn btn-primary">Add Rule</button>
          </form>
        </div>

        {/* Existing Pricing Table */}
        <div className="glass-panel">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Current Pricing Rules</h2>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Country</th>
                  <th>Transport Type</th>
                  <th>Up To Weight (kg)</th>
                  <th>Price (QAR)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pricings.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center' }}>No pricing rules found</td>
                  </tr>
                ) : (
                  pricings.map(rule => (
                    <tr key={rule._id}>
                      <td>{rule.country ? rule.country.name : 'Unknown'}</td>
                      <td style={{ textTransform: 'capitalize' }}>{rule.transportType}</td>
                      <td>{rule.weight} kg</td>
                      <td>
                        {editingId === rule._id ? (
                          <input 
                            type="number" 
                            className="form-control" 
                            style={{ width: '100px', padding: '0.25rem 0.5rem' }}
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                          />
                        ) : (
                          `${rule.price} QAR`
                        )}
                      </td>
                      <td>
                        {editingId === rule._id ? (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleUpdatePrice(rule._id)}>Save</button>
                            <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setEditingId(null)}>Cancel</button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => { setEditingId(rule._id); setEditPrice(rule.price); }}>
                              <Edit2 size={14} />
                            </button>
                            <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleDeletePrice(rule._id)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagePricing;
