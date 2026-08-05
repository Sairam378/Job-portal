import React, { useState, useContext, useEffect, useCallback } from 'react';
import { UserContext } from '../../context/userContext';
import './Profile.css';

const Profile = () => {
  const { userEmail, userType } = useContext(UserContext);
  // State for active tab
  const [activeTab, setActiveTab] = useState('home');
  
  // State for user profile data
  const [userData, setUserData] = useState({
    name: 'Koneru Sairam',
    email: 'sairamkoneru@example.com',
    dob: '2003-08-17',
    qualifications: 'B.Tech in Computer Science',
    certificates: ['AWS Certified', 'Google Cloud Professional'],
    resume: null,
    resumeName: ''
  });
  
  // State for jobs applied
  const [jobsApplied, setJobsApplied] = useState([
    { id: 1, title: 'Software Engineer', company: 'Tech Corp', status: 'Under Review', date: '2023-05-15' },
    { id: 2, title: 'Data Analyst', company: 'Data Solutions', status: 'Rejected', date: '2023-06-20' },
    { id: 3, title: 'Frontend Developer', company: 'Web Innovations', status: 'Interview Scheduled', date: '2023-07-10' }
  ]);

  // State for ATS tracker
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [atsScore, setAtsScore] = useState(null);
  const [missingKeywords, setMissingKeywords] = useState([]);
  const [showAtsResults, setShowAtsResults] = useState(false);
  
  // State for form inputs
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState(userData);
  const [newCertificate, setNewCertificate] = useState('');

  // Update formData when userData changes
  useEffect(() => {
    setFormData(userData);
  }, [userData]);

  const fetchUserData = useCallback(async () => {
    if (!userEmail) return;
    
    try {
      const endpoint = userType === 'recruiter' 
        ? `/api/recruiter_details?email=${userEmail}`
        : `/api/applicant_details?email=${userEmail}`;
      
      const response = await fetch(endpoint);
      const data = await response.json();
      
      setUserData({
        name: userType === 'recruiter' ? data.recruiterName : `${data.first_name} ${data.last_name}`,
        email: userEmail,
        dob: data.dob || '',
        qualifications: userType === 'recruiter' ? data.position : data.education,
        certificates: data.certificates || [],
        resume: null,
        resumeName: data.resume || ''
      });
    } catch (error) {
      console.error('Error fetching user details:', error);
    }
  }, [userEmail, userType]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  // Update job status
  const updateJobStatus = (jobId, newStatus) => {
    setJobsApplied(prevJobs => 
      prevJobs.map(job => 
        job.id === jobId ? { ...job, status: newStatus } : job
      )
    );
  };
  
  // Handle file upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        resume: file,
        resumeName: file.name
      });
    }
  };

  // ATS Analysis Functions
  const handleAtsResumeUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setResumeText(e.target.result);
      };
      reader.readAsText(file);
    }
  };

  const analyzeResume = () => {
    if (!resumeText || !jobDescription) {
      alert('Please upload a resume and provide a job description');
      return;
    }

    try {
      // Convert text to lowercase for case-insensitive matching
      const resumeContent = resumeText.toLowerCase();
      const jobDesc = jobDescription.toLowerCase();

      // Extract keywords from job description
      const keywords = jobDesc.match(/\b[a-z]{4,}\b/g) || [];
      const uniqueKeywords = [...new Set(keywords)];

      // Find matching and missing keywords
      const matching = uniqueKeywords.filter(keyword => resumeContent.includes(keyword));
      const missing = uniqueKeywords.filter(keyword => !resumeContent.includes(keyword));

      // Calculate score
      const score = Math.round((matching.length / uniqueKeywords.length) * 100);

      setAtsScore(score);
      setMissingKeywords(missing);
      setShowAtsResults(true);
    } catch (error) {
      console.error('Error analyzing resume:', error);
      alert('Error analyzing resume. Please try again.');
    }
  };
  
  // Handle certificate addition
  const handleAddCertificate = () => {
    if (newCertificate.trim()) {
      setFormData({
        ...formData,
        certificates: [...formData.certificates, newCertificate.trim()]
      });
      setNewCertificate('');
    }
  };
  
  // Handle certificate removal
  const handleRemoveCertificate = (index) => {
    const updatedCertificates = [...formData.certificates];
    updatedCertificates.splice(index, 1);
    setFormData({
      ...formData,
      certificates: updatedCertificates
    });
  };
  
  // Save profile changes
  const handleSaveProfile = () => {
    setUserData({ ...formData });
    setEditMode(false);
  };
  
  // Cancel editing
  const handleCancelEdit = () => {
    setFormData({ ...userData });
    setEditMode(false);
  };
  
  // Render the active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="tab-content">
            <h2>Profile Information</h2>
            {editMode ? (
              <div className="edit-form">
                <div className="form-group">
                  <label>Name:</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Email:</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Date of Birth:</label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Qualifications:</label>
                  <textarea
                    value={formData.qualifications}
                    onChange={(e) => setFormData({ ...formData, qualifications: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Certificates:</label>
                  <div className="certificates-list">
                    {formData.certificates.map((cert, index) => (
                      <div key={index} className="certificate-item">
                        <span>{cert}</span>
                        <button onClick={() => handleRemoveCertificate(index)}>×</button>
                      </div>
                    ))}
                  </div>
                  <div className="add-certificate">
                    <input
                      type="text"
                      value={newCertificate}
                      onChange={(e) => setNewCertificate(e.target.value)}
                      placeholder="Add new certificate"
                    />
                    <button onClick={handleAddCertificate}>Add</button>
                  </div>
                </div>
                <div className="form-group">
                  <label>Resume:</label>
                  <div className="file-upload">
                    <input type="file" onChange={handleFileUpload} accept=".pdf,.doc,.docx" />
                    {formData.resumeName && <span>{formData.resumeName}</span>}
                  </div>
                </div>
                <div className="form-actions">
                  <button className="save-btn" onClick={handleSaveProfile}>Save</button>
                  <button className="cancel-btn" onClick={handleCancelEdit}>Cancel</button>
                </div>
              </div>
            ) : (
              <div className="profile-info">
                <p><strong>Name:</strong> {userData.name}</p>
                <p><strong>Email:</strong> {userData.email}</p>
                <p><strong>Date of Birth:</strong> {userData.dob}</p>
                <p><strong>Qualifications:</strong> {userData.qualifications}</p>
                <div className="certificates">
                  <strong>Certificates:</strong>
                  <ul>
                    {userData.certificates.map((cert, index) => (
                      <li key={index}>{cert}</li>
                    ))}
                  </ul>
                </div>
                <p><strong>Resume:</strong> {userData.resumeName || 'No resume uploaded'}</p>
                <button className="edit-btn" onClick={() => setEditMode(true)}>Edit Profile</button>
              </div>
            )}
          </div>
        );

      case 'ats':
        return (
          <div className="tab-content">
            <h2>ATS Resume Analyzer</h2>
            <div className="ats-analyzer">
              <div className="upload-section">
                <h3>Upload Resume</h3>
                <input
                  type="file"
                  accept=".txt,.doc,.docx,.pdf"
                  onChange={handleAtsResumeUpload}
                  className="file-input"
                />
                <p className="file-hint">Supported formats: TXT, DOC, DOCX, PDF</p>
              </div>

              <div className="job-description-section">
                <h3>Job Description</h3>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description here..."
                  className="job-description-input"
                />
              </div>

              <button
                className="analyze-button"
                onClick={analyzeResume}
                disabled={!resumeText || !jobDescription}
              >
                Analyze Resume
              </button>

              {showAtsResults && (
                <div className="results-section">
                  <div className="score-section">
                    <h3>ATS Compatibility Score</h3>
                    <div className="score-container">
                      <div 
                        className="score-bar"
                        style={{
                          width: `${atsScore}%`,
                          backgroundColor: 
                            atsScore >= 80 ? '#4CAF50' : 
                            atsScore >= 60 ? '#FFA500' : 
                            '#FF4444'
                        }}
                      >
                        {atsScore}%
                      </div>
                    </div>
                    <p className="score-label">
                      {atsScore >= 80 ? 'Excellent Match!' :
                       atsScore >= 60 ? 'Good Match' :
                       'Needs Improvement'}
                    </p>
                  </div>

                  {missingKeywords.length > 0 && (
                    <div className="keywords-section">
                      <h3>Missing Keywords</h3>
                      <div className="keywords-container">
                        {missingKeywords.map((keyword, index) => (
                          <span key={index} className="keyword-pill">
                            {keyword}
                          </span>
                        ))}
                      </div>
                      <p className="keywords-hint">
                        Consider adding these keywords to your resume to improve your match score
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );

      case 'jobs':
        return (
          <div className="tab-content">
            <h2>Jobs Applied</h2>
            <div className="jobs-list">
              <table>
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Date Applied</th>
                  </tr>
                </thead>
                <tbody>
                  {jobsApplied.map((job) => (
                    <tr key={job.id}>
                      <td>{job.title}</td>
                      <td>{job.company}</td>
                      <td 
                        className={`status ${job.status.toLowerCase().replace(' ', '-')}`}
                        onClick={() => updateJobStatus(job.id, 'Under Review')}
                      >
                        {job.status}
                      </td>
                      <td>{job.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="stats">
              <p>Total Applications: {jobsApplied.length}</p>
              <p>
                Active Applications: {jobsApplied.filter(job => !job.status.includes('Rejected')).length}
              </p>
            </div>
          </div>
        );

      case 'about':
        return (
          <div className="tab-content">
            <h2>About Our Platform</h2>
            <div className="about-content">
              <p>
                Welcome to our job portal! Our mission is to bridge the gap between job seekers and employers
                by providing comprehensive job listings from both government and private sectors.
              </p>
              <p>
                We aggregate job opportunities from various sources to give you a one-stop platform for all
                your job search needs. Whether you're looking for entry-level positions or senior roles,
                in government organizations or private companies, we've got you covered.
              </p>
              <p>
                Our platform is designed to make your job search easier with features like personalized
                job recommendations, application tracking, and profile management.
              </p>
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="tab-content">
            <h2>Contact Us</h2>
            <div className="contact-info">
              <p><strong>Email:</strong> support@ruralconnect.com</p>
              <p><strong>Phone:</strong> +1 (555) 123-4567</p>
              <p><strong>Address:</strong> 123 Job Street, Career City, CC 12345</p>
              <div className="contact-hours">
                <strong>Working Hours:</strong>
                <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
                <p>Saturday: 10:00 AM - 4:00 PM</p>
                <p>Sunday: Closed</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };
  
  return (
    <div className="applicant-dashboard">
      <div className="header">
        <h1>Applicant Profile Dashboard</h1>
      </div>
      
      <div className="navigation">
        <button
          className={activeTab === 'home' ? 'active' : ''}
          onClick={() => setActiveTab('home')}
        >
          Home
        </button>
        <button
          className={activeTab === 'ats' ? 'active' : ''}
          onClick={() => setActiveTab('ats')}
        >
          ATS Tracker
        </button>
        <button
          className={activeTab === 'jobs' ? 'active' : ''}
          onClick={() => setActiveTab('jobs')}
        >
          Jobs Applied
        </button>
        <button
          className={activeTab === 'about' ? 'active' : ''}
          onClick={() => setActiveTab('about')}
        >
          About
        </button>
        <button
          className={activeTab === 'contact' ? 'active' : ''}
          onClick={() => setActiveTab('contact')}
        >
          Contact
        </button>
      </div>
      
      <div className="main-content">
        {renderTabContent()}
      </div>
      
      <div className="footer">
        <p>© 2025 Rural Connect Portal. All rights reserved.</p>
      </div>
    </div>
  );
};

export default Profile;