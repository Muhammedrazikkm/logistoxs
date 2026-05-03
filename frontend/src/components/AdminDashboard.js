import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../api/api';

const AdminDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await api.get('/requests');
      setRequests(data);
    } catch (error) {
      toast.error("Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/requests/${id}`, { status });
      toast.success("Status updated");
      fetchRequests();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Enquiries Dashboard</h1>
      </div>

      <div className="glass-panel">
        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Client Name</th>
                  <th>Contact</th>
                  <th>Destination</th>
                  <th>Type</th>
                  <th>Weight</th>
                  <th>Total Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center' }}>No enquiries found</td>
                  </tr>
                ) : (
                  requests.map(req => (
                    <tr key={req._id}>
                      <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                      <td style={{ fontWeight: '500' }}>{req.name}</td>
                      <td>{req.phone}</td>
                      <td>{req.country ? req.country.name : 'N/A'}</td>
                      <td style={{ textTransform: 'capitalize' }}>{req.transportType}</td>
                      <td>{req.weight} kg</td>
                      <td>{req.totalPrice ? `${req.totalPrice} QAR` : 'N/A'}</td>
                      <td>
                        <span className={`badge ${req.status === 'completed' ? 'badge-completed' : 'badge-pending'}`}>
                          {req.status}
                        </span>
                      </td>
                      <td>
                        {req.status === 'pending' && (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}
                            onClick={() => updateStatus(req._id, 'completed')}
                          >
                            Mark Completed
                          </button>
                        )}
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
  );
};

export default AdminDashboard;
