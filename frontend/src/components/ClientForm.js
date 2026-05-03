import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Box, Plane, Ship, Truck, Globe, Calculator, Send } from 'lucide-react';
import api from '../api/api';

const ClientForm = () => {
  const [countries, setCountries] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    country: '',
    transportType: 'air',
    weight: ''
  });
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      const { data } = await api.get('/countries');
      setCountries(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setQuote(null); // Reset quote if inputs change
  };

  const getQuote = async (e) => {
    e.preventDefault();
    if (!formData.country || !formData.weight) {
      toast.error("Please fill all required fields");
      return;
    }
    
    setLoading(true);
    try {
      const { data } = await api.get('/price', {
        params: {
          country: formData.country,
          type: formData.transportType,
          weight: formData.weight
        }
      });
      
      if (data.totalPrice === null) {
        toast.info("No pricing available for this selection.");
        setQuote(null);
      } else {
        setQuote(data);
      }
    } catch (error) {
      toast.error("Error fetching price");
    } finally {
      setLoading(false);
    }
  };

  const submitEnquiry = async () => {
    setLoading(true);
    try {
      await api.post('/requests', {
        ...formData,
        basePrice: quote.basePrice,
        documentFee: quote.documentFee,
        totalPrice: quote.totalPrice
      });
      toast.success("Enquiry send successfully");
      setFormData({ name: '', phone: '', country: '', transportType: 'air', weight: '' });
      setQuote(null);
    } catch (error) {
      toast.error("Error submitting enquiry");
    } finally {
      setLoading(false);
    }
  };

  const transportTypes = [
    { id: 'air', name: 'Air Freight', icon: Plane },
    { id: 'sea', name: 'Sea Freight', icon: Ship },
    { id: 'road', name: 'Road Transport', icon: Truck },
    { id: 'global', name: 'Global Logistics', icon: Globe }
  ];

  return (
    <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '600px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Box size={48} color="var(--primary-color)" style={{ margin: '0 auto' }} />
          <h2 style={{ marginTop: '1rem', fontSize: '1.8rem' }}>Logistox Quote Engine</h2>
          <p style={{ color: 'var(--text-muted)' }}>Get instant pricing for your shipping needs</p>
        </div>

        <form onSubmit={getQuote}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-control" name="name" value={formData.name} onChange={handleInputChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input type="tel" className="form-control" name="phone" value={formData.phone} onChange={handleInputChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Destination Country</label>
            <select className="form-control" name="country" value={formData.country} onChange={handleInputChange} required>
              <option value="">Select Country</option>
              {countries.filter(c => c.isActive).map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Transport Type</label>
            <div className="grid-2-cols">
              {transportTypes.map(type => {
                const Icon = type.icon;
                const isSelected = formData.transportType === type.id;
                return (
                  <div 
                    key={type.id}
                    onClick={() => handleInputChange({ target: { name: 'transportType', value: type.id }})}
                    style={{
                      border: `1px solid ${isSelected ? 'var(--primary-color)' : 'var(--border-color)'}`,
                      background: isSelected ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                      padding: '1rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.2s'
                    }}
                  >
                    <Icon color={isSelected ? 'var(--primary-color)' : 'var(--text-muted)'} size={24} />
                    <span style={{ fontSize: '0.875rem', fontWeight: isSelected ? '600' : '500', color: isSelected ? 'var(--primary-color)' : 'var(--text-main)' }}>
                      {type.name}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Weight (kg)</label>
            <select className="form-control" name="weight" value={formData.weight} onChange={handleInputChange} required>
              <option value="">Select Weight</option>
              {[25, 50, 75, 100, 125, 150, 200].map(w => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>

          {!quote && (
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              <Calculator size={20} />
              Calculate Price
            </button>
          )}
        </form>

        {quote && (
          <div className="animate-fade-in" style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(99, 102, 241, 0.05)', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calculator size={20} color="var(--primary-color)" />
              Quote Details
            </h3>
            <div className="table-container">
              <table className="custom-table">
                <tbody>
                  <tr>
                    <td>Transport Type</td>
                    <td style={{ textTransform: 'capitalize', fontWeight: '600' }}>{formData.transportType}</td>
                  </tr>
                  <tr>
                    <td>Weight</td>
                    <td style={{ fontWeight: '600' }}>{formData.weight} kg</td>
                  </tr>
                  <tr>
                    <td>Base Price</td>
                    <td>{quote.basePrice} QAR</td>
                  </tr>
                  <tr>
                    <td>Document Fee</td>
                    <td>{quote.documentFee} QAR</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: '700', fontSize: '1.1rem' }}>Total Price</td>
                    <td style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--primary-color)' }}>{quote.totalPrice} QAR</td>
                  </tr>
                </tbody>
              </table>
            </div>
            


            <button onClick={submitEnquiry} className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem' }} disabled={loading}>
              <Send size={20} />
              Contact & Send Enquiry
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientForm;
