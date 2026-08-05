import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import "./ApplicantPage.css";
import { UserContext } from "../../context/userContext";

function ApplicantPage() {
  const { userEmail } = useContext(UserContext);
  const [regularJobs, setRegularJobs] = useState([]);
  const [governmentJobs, setGovernmentJobs] = useState([]);
  const [filteredRegularJobs, setFilteredRegularJobs] = useState([]);
  const [filteredGovernmentJobs, setFilteredGovernmentJobs] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedFilters, setSelectedFilters] = useState({
    jobMode: "",
    jobLocation: "",
    experience: "",
  });

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError('');
      try {
        // Fetch regular jobs
        const regularJobsResponse = await axios.get("http://localhost:5000/api/jobs");
        setRegularJobs(regularJobsResponse.data);
        setFilteredRegularJobs(regularJobsResponse.data);

        // Fetch government jobs
        const governmentJobsResponse = await axios.get("http://localhost:5000/api/government-jobs");
        setGovernmentJobs(governmentJobsResponse.data);
        setFilteredGovernmentJobs(governmentJobsResponse.data);
      } catch (error) {
        console.error("Error fetching jobs:", error);
        setError('Failed to fetch jobs. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  useEffect(() => {
    // Filter regular jobs
    const filteredRegular = regularJobs.filter((job) => {
      return (
        (selectedFilters.jobMode === "" ||
          job.job_mode === selectedFilters.jobMode) &&
        (selectedFilters.jobLocation === "" ||
          job.job_location === selectedFilters.jobLocation) &&
        (selectedFilters.experience === "" ||
          job.experience === selectedFilters.experience)
      );
    });
    setFilteredRegularJobs(filteredRegular);

    // Filter government jobs
    const filteredGovernment = governmentJobs.filter((job) => {
      return (
        (selectedFilters.jobLocation === "" ||
          job.location === selectedFilters.jobLocation) &&
        (selectedFilters.experience === "" ||
          job.experience_required === selectedFilters.experience)
      );
    });
    setFilteredGovernmentJobs(filteredGovernment);
  }, [selectedFilters, regularJobs, governmentJobs]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchText(value);

    if (value.trim() !== "") {
      const matchingRegularJobs = regularJobs
        .map((job) => job.job_name)
        .filter((name) =>
          name.toLowerCase().includes(value.toLowerCase())
        );
      const matchingGovernmentJobs = governmentJobs
        .map((job) => job.job_title)
        .filter((name) =>
          name.toLowerCase().includes(value.toLowerCase())
        );
      setSuggestions([...matchingRegularJobs, ...matchingGovernmentJobs].slice(0, 5));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchText(suggestion);
    setShowSuggestions(false);
  };

  const handleFilterChange = (filterType, value) => {
    setSelectedFilters(prevFilters => ({
      ...prevFilters,
      [filterType]: value
    }));
  };

  const handleApplyClick = (job) => {
    console.log("Applying for job:", job);
    if (!userEmail) {
      alert("Please log in to apply for jobs");
      return;
    }
    setSelectedJob(job);
    setConfirmationModal(true);
  };

  const confirmApplication = async () => {
    console.log("Starting application process...");
    console.log("User email:", userEmail);
    console.log("Selected job:", selectedJob);

    if (!userEmail) {
      alert("Please log in to apply for jobs");
      setConfirmationModal(false);
      return;
    }

    try {
      // Check if it's a government job by checking for job_title
      const isGovernmentJob = Boolean(selectedJob.job_title);
      console.log("Is government job:", isGovernmentJob);

      if (isGovernmentJob) {
        console.log("Applying for government job...");
        // Apply for government job
        const response = await axios.post("http://localhost:5000/apply-government-job", {
          job_id: selectedJob.id,
          applicant_email: userEmail
        });
        
        console.log("Government job application response:", response);
        
        if (response.data.message === 'Application submitted successfully' || response.status === 200) {
          setConfirmationModal(false);
          setSuccessModal(true);
          
          // Refresh government jobs
          const governmentJobsResponse = await axios.get("http://localhost:5000/api/government-jobs");
          setGovernmentJobs(governmentJobsResponse.data);
          setFilteredGovernmentJobs(governmentJobsResponse.data);
        } else {
          throw new Error(response.data.error || 'Failed to apply for government job');
        }
      } else {
        console.log("Applying for regular job...");
        // Apply for regular job
        const response = await axios.post("http://localhost:5000/api/apply", {
          applicantEmail: userEmail,
          recruiterEmail: selectedJob.recruiter_email,
          jobId: selectedJob.id
        });
        
        console.log("Regular job application response:", response);
        
        if (response.data.message === 'Applied successfully!' || response.status === 200) {
          setConfirmationModal(false);
          setSuccessModal(true);
          
          // Refresh regular jobs
          const regularJobsResponse = await axios.get("http://localhost:5000/api/jobs");
          setRegularJobs(regularJobsResponse.data);
          setFilteredRegularJobs(regularJobsResponse.data);
        } else {
          throw new Error(response.data.message || 'Failed to apply for regular job');
        }
      }
    } catch (error) {
      console.error("Error applying for job:", error);
      console.error("Error details:", {
        response: error.response,
        message: error.message,
        stack: error.stack
      });
      const errorMessage = error.response?.data?.error || error.message || "Failed to apply. Please try again.";
      alert(errorMessage);
      setConfirmationModal(false);
    }
  };

  const closeSuccessModal = () => {
    setSuccessModal(false);
    setSelectedJob(null);
  };

  return (
    <>
      <div className="ac-container">
        {/* Search Bar */}
        <div className="ac-search-container">
          <div className="ac-search-box">
            <input
              type="text"
              placeholder="Search for jobs..."
              value={searchText}
              onChange={handleSearchChange}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              className="ac-search-input"
            />
            {showSuggestions && (
              <ul className="ac-suggestions-list">
                {suggestions.map((suggestion, index) => (
                  <li
                    key={index}
                    className="ac-suggestion-item"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Filter Controls */}
        <div className="ac-filters">
          <div className="ac-filter-group">
            <label htmlFor="jobMode">Job Mode:</label>
            <select
              id="jobMode"
              value={selectedFilters.jobMode}
              onChange={(e) => handleFilterChange('jobMode', e.target.value)}
            >
              <option value="">All Modes</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

          <div className="ac-filter-group">
            <label htmlFor="jobLocation">Location:</label>
            <select
              id="jobLocation"
              value={selectedFilters.jobLocation}
              onChange={(e) => handleFilterChange('jobLocation', e.target.value)}
            >
              <option value="">All Locations</option>
              <option value="Urban">Urban</option>
              <option value="Rural">Rural</option>
            </select>
          </div>

          <div className="ac-filter-group">
            <label htmlFor="experience">Experience:</label>
            <select
              id="experience"
              value={selectedFilters.experience}
              onChange={(e) => handleFilterChange('experience', e.target.value)}
            >
              <option value="">All Experience Levels</option>
              <option value="Fresher">Fresher</option>
              <option value="1-3 years">1-3 years</option>
              <option value="3-5 years">3-5 years</option>
              <option value="5+ years">5+ years</option>
            </select>
          </div>
        </div>

        {loading && <div className="loading">Loading jobs...</div>}
        {error && <div className="error">{error}</div>}

        {/* Regular Jobs */}
        <div className="ac-job-listings">
          <h2 className="ac-heading">Regular Jobs</h2>
          <div className="ac-job-cards-container">
            {filteredRegularJobs.map((job) => (
              <div key={job.id} className="ac-job-card">
                <h5 className="ac-job-title">{job.job_name}</h5>
                <p className="ac-job-detail">
                  <strong>Company:</strong> {job.company_name}
                </p>
                <p className="ac-job-detail">
                  <strong>Expected Salary:</strong> {job.expected_salary}
                </p>
                <p className="ac-job-detail">
                  <strong>Recruiter Email:</strong> {job.recruiter_email}
                </p>
                <p className="ac-job-detail">
                  <strong>Experience required:</strong> {job.experience}
                </p>
                <p className="ac-job-detail">
                  <strong>Skills required:</strong> {job.skills}
                </p>
                <p className="ac-job-detail">
                  <strong>Location:</strong> {job.job_location}
                </p>
                <p className="ac-job-detail">
                  <strong>Mode:</strong> {job.job_mode}
                </p>
                <button
                  className="ac-apply-btn"
                  onClick={() => handleApplyClick(job)}
                >
                  Apply
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Government Jobs */}
        <div className="ac-job-listings">
          <h2 className="ac-heading">Government Jobs</h2>
          <div className="ac-job-cards-container">
            {filteredGovernmentJobs.map((job) => (
              <div key={job.id} className="ac-job-card">
                <h5 className="ac-job-title">{job.job_title}</h5>
                <p className="ac-job-detail">
                  <strong>Department:</strong> {job.department}
                </p>
                <p className="ac-job-detail">
                  <strong>Location:</strong> {job.location}
                </p>
                <p className="ac-job-detail">
                  <strong>Salary Range:</strong> {job.salary_range || 'N/A'}
                </p>
                <p className="ac-job-detail">
                  <strong>Last Date to Apply:</strong> {job.last_date_to_apply}
                </p>
                <p className="ac-job-detail">
                  <strong>Qualification:</strong> {job.qualification || 'N/A'}
                </p>
                <p className="ac-job-detail">
                  <strong>Experience Required:</strong> {job.experience_required || 'N/A'}
                </p>
                <p className="ac-job-detail">
                  <strong>Total Vacancies:</strong> {job.total_vacancies || 'N/A'}
                </p>
                <button
                  className="ac-apply-btn"
                  onClick={() => handleApplyClick(job)}
                >
                  Apply
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmationModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>Confirm Application</h3>
            <p>Are you sure you want to apply for this job?</p>
            <button onClick={confirmApplication}>Yes, Apply</button>
            <button onClick={() => setConfirmationModal(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {successModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>Application Successful</h3>
            <p>Your application has been submitted successfully!</p>
            <button onClick={closeSuccessModal}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}

export default ApplicantPage;