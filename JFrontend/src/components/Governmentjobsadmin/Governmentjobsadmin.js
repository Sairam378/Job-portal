import React, { useState, useEffect, useCallback } from 'react';
import './Governmentjobsadmin.css';
import axios from 'axios';

// --- Constants ---
const API_BASE_URL = 'http://localhost:5000/api';
const GOVT_JOBS_ENDPOINT = `${API_BASE_URL}/government-jobs`;

const GENDER_OPTIONS = ['Any', 'Male', 'Female', 'Transgender'];
const CASTE_OPTIONS = ['Any', 'General', 'SC', 'ST', 'OBC', 'EWS'];
const RELIGION_OPTIONS = ['Any', 'Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'];

const INITIAL_FORM_STATE = {
    job_title: '', department: '', location: '', salary_range: '',
    qualification: '', experience_required: '', last_date_to_apply: '',
    job_description: '', total_vacancies: '', application_fee: '', exam_date: '',
    age_limit: '', caste_category: 'Any', gender: 'Any', religion: 'Any'
};

// --- Helper ---
const isValidDate = (dateString) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
};

// --- Component ---
function GovernmentJobsAdmin() {
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);
    const [jobs, setJobs] = useState([]); // For displaying posted jobs
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoadingJobs, setIsLoadingJobs] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchPostedJobs = useCallback(async () => {
        setIsLoadingJobs(true);
        setError(''); // Clear previous errors
        try {
            const response = await axios.get(GOVT_JOBS_ENDPOINT);
            setJobs(response.data);
        } catch (err) {
            console.error('Error fetching government jobs:', err);
            setError('Error fetching posted jobs: ' + (err.response?.data?.error || err.message));
            setJobs([]); // Clear jobs on error
        } finally {
            setIsLoadingJobs(false);
        }
    }, []);

    useEffect(() => {
        fetchPostedJobs();
    }, [fetchPostedJobs]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setIsSubmitting(true);

        // Frontend Validation
        const requiredFields = { job_title: "Job Title", department: "Department", location: "Location", last_date_to_apply: "Last Date" };
        const missing = Object.entries(requiredFields).filter(([key]) => !formData[key]).map(([_, label]) => label);
        if (missing.length > 0) {
            setError(`Required fields missing: ${missing.join(', ')}`);
            setIsSubmitting(false);
            return;
        }
        if (formData.last_date_to_apply && !isValidDate(formData.last_date_to_apply)) {
            setError('Invalid Last Date format (YYYY-MM-DD).');
            setIsSubmitting(false);
            return;
        }
        // Add more validation (numeric fields, exam date) if needed

        try {
            await axios.post(GOVT_JOBS_ENDPOINT, formData);
            setMessage('Job posted successfully!');
            setFormData(INITIAL_FORM_STATE); // Reset form
            fetchPostedJobs(); // Refresh list below form
        } catch (err) {
            console.error('Error posting job:', err);
            setError('Error posting job: ' + (err.response?.data?.error || err.response?.data?.message || err.message));
        } finally {
             setIsSubmitting(false);
        }
    };

    const formatDateForDisplay = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString + 'T00:00:00Z').toLocaleDateString(undefined, { timeZone: 'UTC' });
        } catch {
            return 'Invalid Date';
        }
    };

    return (
        <div className="government-jobs-admin">
            <h1>Government Jobs Admin Panel</h1>

            {/* Admin Form Container */}
            <div className="admin-form-container">
                <h2>Post New Government Job</h2>
                <form onSubmit={handleSubmit} className="admin-form">
                    {/* --- Form Fields Grouped --- */}
                    <div className="form-group">
                        <label htmlFor="job_title">Job Title *</label>
                        <input id="job_title" type="text" name="job_title" value={formData.job_title} onChange={handleChange} required disabled={isSubmitting}/>
                    </div>
                    <div className="form-group">
                        <label htmlFor="department">Department *</label>
                        <input id="department" type="text" name="department" value={formData.department} onChange={handleChange} required disabled={isSubmitting}/>
                    </div>
                     <div className="form-group">
                        <label htmlFor="location">Location *</label>
                        <input id="location" type="text" name="location" value={formData.location} onChange={handleChange} required disabled={isSubmitting}/>
                    </div>
                     <div className="form-group">
                        <label htmlFor="last_date_to_apply">Last Date to Apply *</label>
                        <input id="last_date_to_apply" type="date" name="last_date_to_apply" value={formData.last_date_to_apply} onChange={handleChange} required disabled={isSubmitting}/>
                    </div>
                     <div className="form-group">
                        <label htmlFor="salary_range">Salary Range</label>
                        <input id="salary_range" type="text" name="salary_range" placeholder="e.g., 50000 - 70000" value={formData.salary_range} onChange={handleChange} disabled={isSubmitting}/>
                    </div>
                    <div className="form-group">
                        <label htmlFor="qualification">Qualification</label>
                        <input id="qualification" type="text" name="qualification" value={formData.qualification} onChange={handleChange} disabled={isSubmitting}/>
                    </div>
                    <div className="form-group">
                        <label htmlFor="experience_required">Experience Required</label>
                        <input id="experience_required" type="text" name="experience_required" value={formData.experience_required} onChange={handleChange} disabled={isSubmitting}/>
                    </div>
                    <div className="form-group">
                        <label htmlFor="age_limit">Age Limit (Max)</label>
                        <input id="age_limit" type="number" name="age_limit" value={formData.age_limit} onChange={handleChange} min="0" disabled={isSubmitting}/>
                    </div>
                    <div className="form-group">
                        <label htmlFor="gender">Gender</label>
                        <select id="gender" name="gender" value={formData.gender} onChange={handleChange} disabled={isSubmitting}>
                            {GENDER_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="caste_category">Caste Category</label>
                        <select id="caste_category" name="caste_category" value={formData.caste_category} onChange={handleChange} disabled={isSubmitting}>
                            {CASTE_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="religion">Religion</label>
                        <select id="religion" name="religion" value={formData.religion} onChange={handleChange} disabled={isSubmitting}>
                            {RELIGION_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="total_vacancies">Total Vacancies</label>
                        <input id="total_vacancies" type="number" name="total_vacancies" value={formData.total_vacancies} onChange={handleChange} min="0" disabled={isSubmitting}/>
                    </div>
                    <div className="form-group">
                        <label htmlFor="application_fee">Application Fee</label>
                        <input id="application_fee" type="number" step="0.01" name="application_fee" value={formData.application_fee} onChange={handleChange} min="0" disabled={isSubmitting}/>
                    </div>
                    <div className="form-group">
                        <label htmlFor="exam_date">Exam Date</label>
                        <input id="exam_date" type="date" name="exam_date" value={formData.exam_date} onChange={handleChange} disabled={isSubmitting}/>
                    </div>
                     {/* Textarea spans full width */}
                     <div className="form-group" style={{gridColumn: '1 / -1'}}>
                        <label htmlFor="job_description">Job Description</label>
                        <textarea id="job_description" name="job_description" value={formData.job_description} onChange={handleChange} disabled={isSubmitting}/>
                    </div>
                    {/* Submit button spans full width */}
                    <button type="submit" className="submit-btn" disabled={isSubmitting} style={{gridColumn: '1 / -1'}}>
                        {isSubmitting ? 'Submitting...' : 'Post Job'}
                    </button>
                </form>
            </div>

            {/* Display Messages */}
            {message && <div className="success-message">{message}</div>}
            {error && <div className="error-message">{error}</div>}

            {/* Posted Jobs Preview Section */}
            <div className="posted-jobs">
                <h2>Posted Jobs Preview</h2>
                 {isLoadingJobs && <p>Loading posted jobs...</p>}
                 {!isLoadingJobs && error && <p className="error-message">{error}</p>} {/* Show fetch error here too */}
                 {!isLoadingJobs && !error && (
                     <div className="jobs-list">
                        {jobs.length > 0 ? (
                            jobs.map((job) => (
                                <div key={job.id} className="job-card">
                                    <h3>{job.job_title}</h3>
                                    <p><strong>Department:</strong> {job.department}</p>
                                    <p><strong>Location:</strong> {job.location}</p>
                                    <p><strong>Salary:</strong> {job.salary_range || 'N/A'}</p>
                                    <p><strong>Last Date:</strong> {formatDateForDisplay(job.last_date_to_apply)}</p>
                                    {/* Optional: Add a delete/edit button here later */}
                                </div>
                            ))
                         ) : (
                            <p>No jobs posted yet.</p>
                         )}
                    </div>
                 )}
            </div>
        </div>
    );
}

export default GovernmentJobsAdmin; 