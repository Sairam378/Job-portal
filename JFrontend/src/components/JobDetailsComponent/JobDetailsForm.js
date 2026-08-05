import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Assuming you're using React Router
import "./JobDetailsForm.css";
import Navbar from "../Navbar/Navbar";
import axios from "axios";

function JobDetailsForm() {
  const navigate = useNavigate(); // For navigation
  const [formData, setFormData] = useState({
    job_name: "",
    company_name: "",
    expected_salary: "",
    experience: "",
    skills: [],
    other_skills: "",
    recruiter_email: "",
    job_location: "",
    office_location: "",
    job_mode: "",
  });

  const [isModalOpen, setIsModalOpen] = useState(false); // Modal state

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleCheckboxChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => {
      if (prevState[name].includes(value)) {
        return {
          ...prevState,
          [name]: prevState[name].filter((skill) => skill !== value),
        };
      } else {
        return { ...prevState, [name]: [...prevState[name], value] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:5000/api/job-details",
        formData
      );
      console.log(response.data.message);
      setIsModalOpen(true); // Open modal on success
    } catch (error) {
      console.error("Error submitting the form:", error);
      alert("Failed to submit the form. Please try again.");
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false); // Close modal
    navigate("/recruiter-page"); // Navigate to RecruiterPage
  };

  return (
    <>
      <Navbar />
      <div className="job-details-form-wrapper">
        <div className="job-details-form-main">
          <div className="job-details-form-header">
            <h2>Tell us your job details</h2>
          </div>
          <form onSubmit={handleSubmit}>
            {/* Job Name Input Group */}
            <div className="job-details-form-input-group">
              <label htmlFor="job_name" className="job-details-form-label">
                Job Name
              </label>
              <input
                type="text"
                name="job_name"
                id="job_name"
                placeholder="Enter the job title"
                className="job-details-form-input"
                value={formData.job_name}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Company Name Input Group */}
            <div className="job-details-form-input-group">
              <label htmlFor="company_name" className="job-details-form-label">
                Company Name
              </label>
              <input
                type="text"
                name="company_name"
                id="company_name"
                placeholder="Enter the company name"
                className="job-details-form-input"
                value={formData.company_name}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Expected Salary Input Group */}
            <div className="job-details-form-input-group">
              <label htmlFor="expected_salary" className="job-details-form-label">
                Expected Salary
              </label>
              <input
                type="text"
                name="expected_salary"
                id="expected_salary"
                placeholder="Enter the expected salary"
                className="job-details-form-input"
                value={formData.expected_salary}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Experience Required Select Group */}
            <div className="job-details-form-input-group">
              <label htmlFor="experience" className="job-details-form-label">
                Experience Required
              </label>
              <select
                name="experience"
                id="experience"
                className="job-details-form-select"
                value={formData.experience}
                onChange={handleInputChange}
                required
              >
                <option value="">Select experience level</option>
                <option value="0-2">0-2 years</option>
                <option value="2-5">2-5 years</option>
                <option value="5+">5+ years</option>
              </select>
            </div>

            {/* Technologies/Skills Required Checkbox Group */}
            <div className="job-details-form-input-group">
              <label className="job-details-form-label">
                Technologies/Skills Required
              </label>
              <div className="job-details-form-checkbox-group">
                {[
                  "JavaScript",
                  "Python",
                  "React",
                  "MERN stack",
                  "MEAN stack",
                  "Node.js",
                  "Java",
                  "HTML/CSS",
                  "SQL",
                  "AWS",
                  "Docker",
                  "Git",
                  "Excel",
                  "Others",
                ].map((skill) => (
                  <div className="job-details-form-checkbox-item" key={skill}>
                    <label className="job-details-form-checkbox-label">
                      <input
                        type="checkbox"
                        name="skills"
                        value={skill}
                        checked={formData.skills.includes(skill)}
                        onChange={handleCheckboxChange}
                      />
                      {skill}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* If 'Others' is checked, show an input field to specify other technologies */}
            {formData.skills.includes("Others") && (
              <div className="job-details-form-input-group">
                <label htmlFor="other_skills" className="job-details-form-label">
                  Please specify the other technologies/skills required
                </label>
                <input
                  type="text"
                  name="other_skills"
                  id="other_skills"
                  placeholder="Enter other skills"
                  className="job-details-form-input"
                  value={formData.other_skills}
                  onChange={handleInputChange}
                  required
                />
              </div>
            )}

            {/* Recruiter Email Input Group */}
            <div className="job-details-form-input-group">
              <label htmlFor="recruiter_email" className="job-details-form-label">
                Recruiter Email(your email)
              </label>
              <input
                type="email"
                name="recruiter_email"
                id="recruiter_email"
                placeholder="Enter recruiter's email"
                className="job-details-form-input"
                value={formData.recruiter_email}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Job Location Select Group */}
            <div className="job-details-form-input-group">
              <label htmlFor="job_location" className="job-details-form-label">
                Job Location
              </label>
              <select
                name="job_location"
                id="job_location"
                className="job-details-form-select"
                value={formData.job_location}
                onChange={handleInputChange}
                required
              >
                <option value="">Select job location</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>

            {/* Office Location Input Group */}
            <div className="job-details-form-input-group">
              <label htmlFor="office_location" className="job-details-form-label">
                Office Location (if applicable)
              </label>
              <input
                type="text"
                name="office_location"
                id="office_location"
                placeholder="Enter office location"
                className="job-details-form-input"
                value={formData.office_location}
                onChange={handleInputChange}
              />
            </div>

            {/* Job Mode Select Group */}
            <div className="job-details-form-input-group">
              <label htmlFor="job_mode" className="job-details-form-label">
                Job Mode
              </label>
              <select
                name="job_mode"
                id="job_mode"
                className="job-details-form-select"
                value={formData.job_mode}
                onChange={handleInputChange}
                required
              >
                <option value="">Select job mode</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
            <button type="submit" className="job-details-form-btn">
              Submit
            </button>
          </form>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Job Posted Successfully!</h3>
            <button className="modal-btn" onClick={handleModalClose}>
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default JobDetailsForm;
