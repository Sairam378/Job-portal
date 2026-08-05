import React, { useState, useEffect, useContext } from "react";
import "./RecruiterPage.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import "font-awesome/css/font-awesome.min.css";
import { Link } from "react-router-dom";
import axios from "axios";
import { UserContext } from "../../context/userContext"; // Import the context
import GovernmentJobs from "../GovernmentJobs/GovernmentJobs"; // Import GovernmentJobs component
import GovernmentJobsAdmin from "../Governmentjobsadmin/Governmentjobsadmin";

// Constants for API endpoints
const API_BASE_URL = "http://localhost:5000/api";
const JOB_DETAILS_ENDPOINT = `${API_BASE_URL}/job-details`;

function RecruiterPage() {
  const [postedJobs, setPostedJobs] = useState([]);
  const { userEmail } = useContext(UserContext);
  const [selectedJob, setSelectedJob] = useState(null); // For editing non-gov jobs
  const [showEditModal, setShowEditModal] = useState(false); // Renamed for clarity
  const [showGovernmentJobsAdmin, setShowGovernmentJobsAdmin] = useState(false);
  const [loadingPostedJobs, setLoadingPostedJobs] = useState(true); // Renamed for clarity
  const [error, setError] = useState(''); // Generic error state

  // Fetch jobs posted by this recruiter
  useEffect(() => {
    const fetchRecruiterJobs = async () => {
      if (!userEmail) {
        console.error("No recruiter email found in context");
        setError("Recruiter email not found. Please log in again.");
        setLoadingPostedJobs(false);
        return;
      }

      setLoadingPostedJobs(true);
      setError('');
      try {
        const response = await axios.get(JOB_DETAILS_ENDPOINT, {
          params: { recruiterEmail: userEmail },
        });
        setPostedJobs(response.data);
      } catch (err) {
        console.error("Error fetching recruiter jobs:", err);
        setError(`Error fetching your jobs: ${err.response?.data?.error || err.message}`);
      } finally {
        setLoadingPostedJobs(false);
      }
    };

    fetchRecruiterJobs();
  }, [userEmail]);

  // Handlers for Editing Recruiter's (Non-Gov) Jobs
  const handleEditClick = (job) => {
    setSelectedJob({ ...job });
    setShowEditModal(true);
    setError('');
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setSelectedJob((prevJob) => ({
      ...prevJob,
      [name]: value,
    }));
  };

  const handleSaveChanges = async () => {
    if (!selectedJob || !selectedJob.id) {
      setError("Cannot save changes: No job selected or job ID missing.");
      return;
    }

    setError('');
    try {
      // Assuming the PUT request returns the updated job object
      const response = await axios.put(`${JOB_DETAILS_ENDPOINT}/${selectedJob.id}`, selectedJob);
      setPostedJobs((prevJobs) =>
        prevJobs.map((job) => (job.id === selectedJob.id ? response.data : job))
      );
      setShowEditModal(false);
      setSelectedJob(null);
    } catch (err) {
      console.error("Error updating job details:", err);
      setError(`Error updating job: ${err.response?.data?.error || err.message}`);
      // Keep modal open to show error
    }
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setSelectedJob(null);
    setError('');
  };

  return (
    <div className="recruiter-page-container">
      {/* Post a Job Section (Non-Gov) */}
      <div className="recruiter-section post-job-card text-center">
        <div className="card-body">
          <h5 className="card-title">Post a New Opportunity</h5>
          <p className="card-text">Advertise your non-governmental job openings here.</p>
          <img
            // Use a more generic 'add' icon if possible, or host locally
            src="https://static.vecteezy.com/system/resources/previews/001/500/603/non_2x/add-icon-free-vector.jpg"
            alt="Post a Job icon"
            className="img-fluid" // CSS should control size via .post-job-card img.img-fluid
          />
          <Link to="/job-details-form" className="btn btn-primary mt-3">Post Non-Gov Job</Link>
        </div>
      </div>

      {/* Government Jobs Section */}
      <div className="recruiter-section">
        <div className="government-jobs-header">
          <h2>Government Jobs</h2>
          <button
            className="btn btn-secondary" // Use secondary style for toggle?
            onClick={() => setShowGovernmentJobsAdmin(!showGovernmentJobsAdmin)}
          >
            {showGovernmentJobsAdmin ? 'View Job Listings' : 'Manage Gov Jobs'}
          </button>
        </div>
        {/* Conditionally render Gov Job display or Admin form */}
        {showGovernmentJobsAdmin ? <GovernmentJobsAdmin /> : <GovernmentJobs />}
      </div>

      {/* Jobs Posted by You Section (Non-Gov) */}
      <div className="recruiter-section">
        <h2 className="text-center">Your Posted Jobs (Non-Gov)</h2>
        {loadingPostedJobs && <p className="text-center">Loading your jobs...</p>}
        {/* Display general error here */}
        {error && !loadingPostedJobs && !showEditModal && <p className="alert alert-danger text-center">{error}</p>}
        {!loadingPostedJobs && !error && (
          <div className="row">
            {postedJobs.length === 0 ? (
              <p className="text-center">You haven't posted any non-governmental jobs yet.</p>
            ) : (
              postedJobs.map((job) => (
                // Ensure Bootstrap grid classes are available if using 'row' and 'col'
                <div key={job.id} className="col-md-6 col-lg-4 mb-4 d-flex align-items-stretch">
                  <div className="card job-card w-100"> {/* Specific class for these cards */}
                    <div className="card-body">
                      <h5 className="card-title">{job.job_name}</h5>
                      <p className="card-text"><strong>Company:</strong> {job.company_name}</p>
                      <p className="card-text"><strong>Location:</strong> {job.job_location}</p>
                      <p className="card-text"><strong>Salary:</strong> {job.expected_salary ? `$${job.expected_salary}` : 'N/A'}</p>
                      <p className="card-text"><strong>Experience:</strong> {job.experience ?? 'N/A'} years</p>
                      <p className="card-text"><strong>Skills:</strong> {job.skills || 'N/A'}</p>
                      <button
                        className="btn btn-outline-primary" // Different style for edit
                        onClick={() => handleEditClick(job)}
                      >
                        Edit Details
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Modal for Editing Non-Gov Job Details */}
      {showEditModal && selectedJob && (
        <> {/* Fragment to wrapper modal and backdrop */}
          <div className="modal show d-block" tabIndex="-1" role="dialog" aria-labelledby="editJobModalLabel" aria-modal="true">
            <div className="modal-dialog modal-lg" role="document">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title" id="editJobModalLabel">Edit Job Details</h5>
                  <button
                    type="button"
                    className="close" // Ensure Bootstrap CSS provides styling
                    onClick={handleCloseEditModal}
                    aria-label="Close"
                  >
                    <span aria-hidden="true">&times;</span>
                  </button>
                </div>
                <div className="modal-body">
                  {/* Display error inside modal */}
                  {error && <div className="alert alert-danger">{error}</div>}
                  <form onSubmit={(e) => { e.preventDefault(); handleSaveChanges(); }}>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="form-group">
                          <label htmlFor="edit_job_name">Job Name</label>
                          <input id="edit_job_name" type="text" className="form-control" name="job_name" value={selectedJob.job_name || ''} onChange={handleEditInputChange} required />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-group">
                          <label htmlFor="edit_company_name">Company Name</label>
                          <input id="edit_company_name" type="text" className="form-control" name="company_name" value={selectedJob.company_name || ''} onChange={handleEditInputChange} required />
                        </div>
                      </div>
                    </div>
                    <div className="row">
                       <div className="col-md-6">
                         <div className="form-group">
                           <label htmlFor="edit_job_location">Location</label>
                           <input id="edit_job_location" type="text" className="form-control" name="job_location" value={selectedJob.job_location || ''} onChange={handleEditInputChange} required />
                         </div>
                       </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="edit_expected_salary">Expected Salary</label>
                            <input id="edit_expected_salary" type="number" className="form-control" name="expected_salary" value={selectedJob.expected_salary || ''} onChange={handleEditInputChange} required />
                          </div>
                        </div>
                    </div>
                     <div className="row">
                        <div className="col-md-6">
                           <div className="form-group">
                              <label htmlFor="edit_experience">Experience (years)</label>
                              <input id="edit_experience" type="number" className="form-control" name="experience" value={selectedJob.experience || ''} onChange={handleEditInputChange} required />
                            </div>
                        </div>
                         <div className="col-md-6">
                           <div className="form-group">
                              <label htmlFor="edit_skills">Skills Required</label>
                              <input id="edit_skills" type="text" className="form-control" name="skills" value={selectedJob.skills || ''} onChange={handleEditInputChange} required />
                            </div>
                         </div>
                     </div>
                    {/* Hidden submit for Enter key */} 
                    <button type="submit" style={{ display: 'none' }} aria-hidden="true">Submit</button>
                  </form>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseEditModal}> Close </button>
                  <button type="button" className="btn btn-primary" onClick={handleSaveChanges}> Save Changes </button>
                </div>
              </div>
            </div>
          </div>
          {/* Explicit backdrop */}
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}

export default RecruiterPage;