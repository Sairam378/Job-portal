import React, { useState } from "react";
import "./ApplicantSignupForm.css"; // Assuming the CSS is stored in JobDetailsForm.css
import axios from "axios";
import { useNavigate } from "react-router-dom";


function ApplicantSignupForm() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    skills: [],
    currentRole: "",
    education: "",
    graduationYear: "",
    resume: null,
  });
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleCheckboxChange = (e) => {
    const { value } = e.target;
    setFormData((prevState) => {
      if (prevState.skills.includes(value)) {
        return {
          ...prevState,
          skills: prevState.skills.filter((skill) => skill !== value),
        };
      } else {
        return { ...prevState, skills: [...prevState.skills, value] };
      }
    });
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, resume: e.target.files[0] });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    const formDataToSend = new FormData();
    for (const key in formData) {
      if (key === "resume") {
        formDataToSend.append(key, formData[key]);
      } else if (key === "skills") {
        formDataToSend.append(key, JSON.stringify(formData[key]));
      } else {
        formDataToSend.append(key, formData[key]);
      }
    }

    try {
      const response = await axios.post("http://localhost:5000/submit-form", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert(response.data.message);
      navigate("/applicant-page"); // Navigate to ApplicantPage after successful submission
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Failed to submit form.");
    }
  };

  return (
    <>
      <div className="job-details-form-wrapper">
        <div className="job-details-form-main">
          <div className="job-details-form-header">
            <h2>Applicant signup Form</h2>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="job-details-form-input-group row">
              <div className="col">
                <label htmlFor="firstName" className="job-details-form-label">
                  First Name
                </label>
                <input
                  type="text"
                  name="firstName"
                  id="firstName"
                  placeholder="First Name"
                  className="job-details-form-input"
                  value={formData.firstName}
                  onChange={handleInputChange}
                />
              </div>
              <div className="col">
                <label htmlFor="lastName" className="job-details-form-label">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  id="lastName"
                  placeholder="Last Name"
                  className="job-details-form-input"
                  value={formData.lastName}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Email */}
            <div className="job-details-form-input-group">
              <label htmlFor="email" className="job-details-form-label">
                Email Address (Used for Login)
              </label>
              <input
                type="email"
                name="email"
                id="email"
                placeholder="Enter your email"
                className="job-details-form-input"
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>

            {/* Phone Number */}
            <div className="job-details-form-input-group">
              <label htmlFor="phoneNumber" className="job-details-form-label">
                Phone Number
              </label>
              <input
                type="tel"
                name="phoneNumber"
                id="phoneNumber"
                placeholder="Enter your phone number"
                className="job-details-form-input"
                value={formData.phoneNumber}
                onChange={handleInputChange}
              />
            </div>

            {/* Password */}
            <div className="job-details-form-input-group">
              <label htmlFor="password" className="job-details-form-label">
                Password
              </label>
              <input
                type="password"
                name="password"
                id="password"
                placeholder="Enter your password"
                className="job-details-form-input"
                value={formData.password}
                onChange={handleInputChange}
              />
            </div>

            {/* Confirm Password */}
            <div className="job-details-form-input-group">
              <label htmlFor="confirmPassword" className="job-details-form-label">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                id="confirmPassword"
                placeholder="Re-enter your password"
                className="job-details-form-input"
                value={formData.confirmPassword}
                onChange={handleInputChange}
              />
            </div>

            {/* Skills */}
            <div className="job-details-form-input-group">
              <label className="job-details-form-label">Skills</label>
              <div className="job-details-form-checkbox-group">
                {["JavaScript", "Python", "React", "SQL", "AWS", "Git"].map((skill) => (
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

            {/* Current Role */}
            <div className="job-details-form-input-group">
              <label htmlFor="currentRole" className="job-details-form-label">
                Current Role/Job
              </label>
              <input
                type="text"
                name="currentRole"
                id="currentRole"
                placeholder="e.g., Student, Intern"
                className="job-details-form-input"
                value={formData.currentRole}
                onChange={handleInputChange}
              />
            </div>

            {/* Highest Level of Education */}
            <div className="job-details-form-input-group">
              <label htmlFor="education" className="job-details-form-label">
                Highest Level of Education
              </label>
              <select
                name="education"
                id="education"
                className="job-details-form-select"
                value={formData.education}
                onChange={handleInputChange}
              >
                <option value="">Select education level</option>
                <option value="PG">Postgraduate (PG)</option>
                <option value="UG">Undergraduate (UG)</option>
              </select>
            </div>

            {/* Year of Graduation */}
            <div className="job-details-form-input-group">
              <label htmlFor="graduationYear" className="job-details-form-label">
                Year of Graduation
              </label>
              <input
                type="number"
                name="graduationYear"
                id="graduationYear"
                placeholder="Enter graduation year"
                className="job-details-form-input"
                value={formData.graduationYear}
                onChange={handleInputChange}
              />
            </div>

            {/* Upload Resume */}
            <div className="job-details-form-input-group">
              <label htmlFor="resume" className="job-details-form-label">
                Upload Resume
              </label>
              <input
                type="file"
                name="resume"
                id="resume"
                className="job-details-form-input"
                onChange={handleFileChange}
              />
            </div>

            {/* Submit Button */}
            <button type="submit" className="job-details-form-btn">
              Submit
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default ApplicantSignupForm;
