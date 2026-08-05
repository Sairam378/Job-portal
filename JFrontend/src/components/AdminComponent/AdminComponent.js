import React, { useState, useEffect } from 'react';
import './AdminComponent.css';

const AdminComponent = () => {
  const [applicants, setApplicants] = useState([]);
  const [recruiters, setRecruiters] = useState([]);
  const [error, setError] = useState('');
  const [editApplicant, setEditApplicant] = useState(null);
  const [editRecruiter, setEditRecruiter] = useState(null); // For recruiters
  const [formData, setFormData] = useState({
    id: '',
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    password: '',
  });
  const [recruiterFormData, setRecruiterFormData] = useState({
    id: '',
    recruiterName: '',
    email: '',
    phoneNumber: '',
    password: '',
  }); // Form data for recruiters
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isLoggedIn) {
      const fetchApplicants = async () => {
        try {
          const response = await fetch('http://localhost:5000/api/applicants');
          if (response.ok) {
            const data = await response.json();
            setApplicants(data);
          } else {
            throw new Error('Failed to fetch applicants');
          }
        } catch (err) {
          setError(err.message);
        }
      };

      const fetchRecruiters = async () => {
        try {
          const response = await fetch('http://localhost:5000/api/recruiters');
          if (response.ok) {
            const data = await response.json();
            setRecruiters(data);
          } else {
            throw new Error('Failed to fetch recruiters');
          }
        } catch (err) {
          setError(err.message);
        }
      };

      fetchApplicants();
      fetchRecruiters();
    }
  }, [isLoggedIn]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === 'admin123') {
      setIsLoggedIn(true);
    } else {
      setError('Incorrect password');
    }
  };

  const handleEditClick = (applicant) => {
    setEditApplicant(applicant.id);
    setFormData({
      id: applicant.id,
      first_name: applicant.first_name,
      last_name: applicant.last_name,
      email: applicant.email,
      phone_number: applicant.phone_number,
      password: '',
    });
  };

  const handleRecruiterEditClick = (recruiter) => {
    setEditRecruiter(recruiter.id);
    setRecruiterFormData({
      id: recruiter.id,
      recruiterName: recruiter.recruiterName,
      email: recruiter.email,
      phoneNumber: recruiter.phoneNumber,
      password: '',
    });
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRecruiterInputChange = (e) => {
    setRecruiterFormData({ ...recruiterFormData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/applicants/${formData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setApplicants((prev) =>
          prev.map((applicant) =>
            applicant.id === formData.id ? { ...applicant, ...formData } : applicant
          )
        );
        setEditApplicant(null);
      } else {
        throw new Error('Failed to update applicant');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRecruiterUpdate = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/recruiters/${recruiterFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recruiterFormData),
      });

      if (response.ok) {
        setRecruiters((prev) =>
          prev.map((recruiter) =>
            recruiter.id === recruiterFormData.id
              ? { ...recruiter, ...recruiterFormData }
              : recruiter
          )
        );
        setEditRecruiter(null);
      } else {
        throw new Error('Failed to update recruiter');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/applicants/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setApplicants((prev) => prev.filter((applicant) => applicant.id !== id));
      } else {
        throw new Error('Failed to delete applicant');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRecruiterDelete = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/recruiters/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setRecruiters((prev) => prev.filter((recruiter) => recruiter.id !== id));
      } else {
        throw new Error('Failed to delete recruiter');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      {!isLoggedIn ? (
        <div className='holder'>
          <div className="login-container">
            <div className="login-card">
              <h2>Admin Login</h2>
              {error && <p className="error-message">{error}</p>}
              <form onSubmit={handleLogin}>
                <input
                  type="password"
                  placeholder="Enter Admin Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button className="login-btn" type="submit">
                  Login
                </button>
                <button className="go-back-btn" onClick={() => window.history.back()}>
                  Go Back
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : (
        <div className="admin-container">
          <h1 className='headingd'>Registered Applicants</h1>
          {error && <p className="error-message">{error}</p>}
          <table className="applicants-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Email</th>
                <th>Phone Number</th>
                <th>Password</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applicants.map((applicant) => (
                <tr key={applicant.id}>
                  <td>{applicant.id}</td>
                  <td>
                    {editApplicant === applicant.id ? (
                      <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleInputChange}
                      />
                    ) : (
                      applicant.first_name
                    )}
                  </td>
                  <td>
                    {editApplicant === applicant.id ? (
                      <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleInputChange}
                      />
                    ) : (
                      applicant.last_name
                    )}
                  </td>
                  <td>
                    {editApplicant === applicant.id ? (
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                      />
                    ) : (
                      applicant.email
                    )}
                  </td>
                  <td>
                    {editApplicant === applicant.id ? (
                      <input
                        type="text"
                        name="phone_number"
                        value={formData.phone_number}
                        onChange={handleInputChange}
                      />
                    ) : (
                      applicant.phone_number
                    )}
                  </td>
                  <td>
                    {editApplicant === applicant.id ? (
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                      />
                    ) : (
                      applicant.password
                    )}
                  </td>
                  <td>
                    {editApplicant === applicant.id ? (
                      <>
                        <button className="action-btn save-btn" onClick={handleUpdate}>Save</button>
                        <button className="action-btn cancel-btn" onClick={() => setEditApplicant(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button  className="action-btn edit-btn" onClick={() => handleEditClick(applicant)}>Edit</button>
                        <button  className="action-btn delete-btn" onClick={() => handleDelete(applicant.id)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h1 className='headingd'>Registered Recruiters</h1>
          <table className="applicants-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Recruiter Name</th>
                <th>Email</th>
                <th>Phone Number</th>
                <th>Password</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recruiters.map((recruiter) => (
                <tr key={recruiter.id}>
                  <td>{recruiter.id}</td>
                  <td>
                    {editRecruiter === recruiter.id ? (
                      <input
                        type="text"
                        name="recruiterName"
                        value={recruiterFormData.recruiterName}
                        onChange={handleRecruiterInputChange}
                      />
                    ) : (
                      recruiter.recruiterName
                    )}
                  </td>
                  <td>
                    {editRecruiter === recruiter.id ? (
                      <input
                        type="email"
                        name="email"
                        value={recruiterFormData.email}
                        onChange={handleRecruiterInputChange}
                      />
                    ) : (
                      recruiter.email
                    )}
                  </td>
                  <td>
                    {editRecruiter === recruiter.id ? (
                      <input
                        type="text"
                        name="phoneNumber"
                        value={recruiterFormData.phoneNumber}
                        onChange={handleRecruiterInputChange}
                      />
                    ) : (
                      recruiter.phoneNumber
                    )}
                  </td>
                  <td>
                    {editRecruiter === recruiter.id ? (
                      <input
                        type="password"
                        name="password"
                        value={recruiterFormData.password}
                        onChange={handleRecruiterInputChange}
                      />
                    ) : (
                      recruiter.password
                    )}
                  </td>
                  <td>
                    {editRecruiter === recruiter.id ? (
                      <>
                        <button className="action-btn save-btn" onClick={handleRecruiterUpdate}>Save</button>
                        <button className="action-btn cancel-btn" onClick={() => setEditRecruiter(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button className="action-btn edit-btn" onClick={() => handleRecruiterEditClick(recruiter)}>Edit</button>
                        <button className="action-btn delete-btn" onClick={() => handleRecruiterDelete(recruiter.id)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default AdminComponent;
