import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../../context/userContext';
import axios from 'axios';
import './AppliedJobs.css';

function AppliedJobs() {
    const { userEmail } = useContext(UserContext);
    const [appliedJobs, setAppliedJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchAppliedJobs = async () => {
            if (!userEmail) {
                setError('Please log in to view applied jobs');
                setLoading(false);
                return;
            }

            try {
                const response = await axios.post('http://localhost:5000/get-applicant-applications', {
                    email: userEmail
                });
                
                if (response.data && response.data.applications) {
                    setAppliedJobs(response.data.applications);
                    setError('');
                } else {
                    setAppliedJobs([]);
                    setError('No applications found');
                }
                setLoading(false);
            } catch (error) {
                console.error('Error fetching applications:', error);
                setError('Failed to fetch your applications. Please try again later.');
                setLoading(false);
            }
        };

        fetchAppliedJobs();
    }, [userEmail]);

    if (loading) {
        return (
            <div className="applied-jobs-container">
                <div className="loading">Loading your applications...</div>
            </div>
        );
    }

    return (
        <div className="applied-jobs-container">
            <h2>Your Job Applications</h2>
            {error && <div className="error-message">{error}</div>}
            {appliedJobs.length === 0 && !error ? (
                <div className="no-applications">
                    You haven't applied for any jobs yet.
                </div>
            ) : (
                <div className="applications-list">
                    {appliedJobs.map((job) => (
                        <div key={job.id} className="job-card">
                            <h3>{job.job_name}</h3>
                            <p><strong>Recruiter Email:</strong> {job.recruiter_email}</p>
                            <p><strong>Applied On:</strong> {new Date(job.time_applied).toLocaleDateString()}</p>
                            <p><strong>Status:</strong> {job.status === 1 ? 'Accepted' : 'Pending'}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default AppliedJobs; 