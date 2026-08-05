import React, { useContext, useEffect, useState } from "react";
import { UserContext } from "../../context/userContext";
import "./Notification.css";
import Navbar from "../Navbar/Navbar";

function Notification() {
  const { userEmail } = useContext(UserContext);
  const [userType, setUserType] = useState("");
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedApplicationId, setSelectedApplicationId] = useState(null);

  useEffect(() => {
    const checkUserType = async () => {
      try {
        const response = await fetch("http://localhost:5000/check-user-type", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: userEmail }),
        });

        const data = await response.json();

        if (response.ok) {
          setUserType(data.userType);
          if (data.userType === "applicant") {
            fetchApplications();
          }
          if (data.userType === "recruiter") {
            setApplications(data.applications);
          }
          setError("");
        } else {
          setError(data.error || "Unable to determine user type.");
        }
      } catch (err) {
        setError("Error connecting to the server.");
      }
    };

    if (userEmail) {
      checkUserType();
    }
  }, [userEmail]);

  const fetchApplications = async () => {
    try {
      const response = await fetch("http://localhost:5000/get-applicant-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail }),
      });

      const data = await response.json();
      if (response.ok) {
        setApplications(data.applications);
      } else {
        setError(data.error || "Unable to fetch applications.");
      }
    } catch (err) {
      setError("Error fetching applications.");
    }
  };

  const viewApplicantProfile = async (applicantEmail, applicationId) => {
    try {
      const response = await fetch("http://localhost:5000/get-applicant-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicantEmail, applicationId }),
      });

      const data = await response.json();

      if (response.ok) {
        setSelectedApplicant(data);
        setSelectedApplicationId(applicationId);
        setShowModal(true); // Open modal
      } else {
        setError(data.error || "Unable to fetch applicant details.");
      }
    } catch (err) {
      setError("Error fetching applicant details.");
    }
  };

  const withdrawApplication = async (applicationId) => {
    if (!window.confirm("Are you sure you want to withdraw this application?")) return;

    try {
      const response = await fetch("http://localhost:5000/withdraw-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId }),
      });

      const data = await response.json();
      if (response.ok) {
        setApplications((prev) => prev.filter((app) => app.id !== applicationId));
        alert("Application withdrawn successfully!");
      } else {
        setError(data.error || "Error withdrawing application.");
      }
    } catch (err) {
      setError("Server error. Try again later.");
    }
  };

  const acceptApplication = async (applicationId, applicantEmail) => {
    try {
      const response = await fetch("http://localhost:5000/accept-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_id: applicationId, applicant_email: applicantEmail }),
      });

      const data = await response.json();

      if (response.ok) {
        setApplications((prev) =>
          prev.map((app) =>
            app.job_id === applicationId && app.applicant_email === applicantEmail
              ? { ...app, status: 1 }
              : app
          )
        );
        alert("Application accepted successfully!");
        setShowModal(false);
      } else {
        setError(data.error || "Error accepting the application.");
      }
    } catch (err) {
      setError("Server error. Try again later.");
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedApplicant(null);
  };

  return (
    <>
      <Navbar />
      <div className="nsc-container">
        {userType === "recruiter" && applications.length > 0 && (
          <div className="nsc-applications">
            <h3 className="nsc-heading">Job Applications</h3>
            {applications.map((application, index) => (
              <div key={index} className="nsc-application-card">
                <p className="nsc-application-text">
                  <strong>{application.first_name} {application.last_name}</strong> has applied for your job
                </p>
                <p className="nsc-application-text">Job Name: <strong>{application.job_name}</strong></p>
                {/* <p className="nsc-application-text">Job ID: <strong>{application.job_id}</strong></p> */}
                <p className="nsc-application-text">Applicant email: <strong>{application.applicant_email}</strong></p>

                <button className="nsc-button" onClick={() => viewApplicantProfile(application.applicant_email, application.id)}>
                  View Applicant Profile
                </button>
              </div>
            ))}
          </div>
        )}

        {userType === "applicant" && applications.length > 0 ? (
          <div className="nsc-applications">
            <h3 className="nsc-heading">Your Job Applications</h3>
            {applications.map((application, index) => (
              <div key={index} className="nsc-application-card">
                <p className="nsc-application-text"><strong>Job Name:</strong> {application.job_name}</p>
                <p className="nsc-application-text"><strong>Recruiter Email:</strong> {application.recruiter_email}</p>
                <p className="nsc-application-text"><strong>Time Applied:</strong> {application.time_applied}</p>
                <p className="nsc-application-text"><strong>Status:</strong> {application.status === 1 ? "Accepted" : "Pending"}</p>
                <button className="nsc-button nsc-withdraw-btn" onClick={() => withdrawApplication(application.id)}>
                  Withdraw Application
                </button>
              </div>
            ))}
          </div>
        ) : userType === "applicant" ? (
          <div className="nsc-applicant-info">
            <h3 className="nsc-heading">You have not applied for any jobs yet.</h3>
          </div>
        ) : null}

        {error && <p className="nsc-error">{error}</p>}

        {/* Modal for displaying applicant details */}
        {showModal && selectedApplicant && (
          <div className="nsc-modal">
            <div className="nsc-modal-content">
              <h2 className="nsc-modal-heading">Applicant Profile</h2>
              <p className="nsc-modal-text"><strong>First Name:</strong> {selectedApplicant.first_name}</p>
              <p className="nsc-modal-text"><strong>Last Name:</strong> {selectedApplicant.last_name}</p>
              <p className="nsc-modal-text"><strong>Email:</strong> {selectedApplicant.email}</p>
              <p className="nsc-modal-text"><strong>Phone Number:</strong> {selectedApplicant.phone_number}</p>
              <p className="nsc-modal-text"><strong>Current Role:</strong> {selectedApplicant.current_role}</p>
              <p className="nsc-modal-text"><strong>Education:</strong> {selectedApplicant.education}</p>
              <p className="nsc-modal-text"><strong>Graduation Year:</strong> {selectedApplicant.graduation_year}</p>
              <p className="nsc-modal-text"><strong>Skills:</strong> {selectedApplicant.skills}</p>
              <p className="nsc-modal-text"><strong>Resume:</strong>
                <a href={selectedApplicant.resume_path} download target="_blank" rel="noopener noreferrer" className="nsc-resume-link">
                  Download Resume
                </a>
              </p>
              <div className="nsc-modal-actions">
                <button className="nsc-button" onClick={() => acceptApplication(selectedApplicationId, selectedApplicant.email)}>
                  Accept Application
                </button>
                <button className="nsc-button">Reject Application</button>
              </div>
              <button className="nsc-button close" onClick={closeModal}>Close</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Notification;