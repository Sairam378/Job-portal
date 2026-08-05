import React, { useState, useContext, useEffect } from "react";
import "./ProfilePage.css"; // Import your CSS file
import { FaEdit } from "react-icons/fa"; // Edit icon
import { UserContext } from "../../context/userContext";

function ProfilePage() {
  const { userEmail } = useContext(UserContext); // Get logged-in email
  const [profileImage, setProfileImage] = useState("https://bootdey.com/img/Content/avatar/avatar6.png");
  const [userData, setUserData] = useState(null);
  const [editing, setEditing] = useState({});
  const [isModified, setIsModified] = useState(false);
  const [isRecruiter, setIsRecruiter] = useState(null); // Null until determined

  useEffect(() => {
    if (!userEmail) return;

    // Determine role and fetch data
    const checkUserRoleAndFetchDetails = async () => {
      try {
        let response;
        if (userEmail.includes("recruiter")) {
          response = await fetch(`/api/recruiter_details?email=${userEmail}`);
          setIsRecruiter(true);
        } else {
          response = await fetch(`/api/applicant_details?email=${userEmail}`);
          setIsRecruiter(false);
        }
        const data = await response.json();
        setUserData(data);
      } catch (error) {
        console.error("Error fetching user details:", error);
      }
    };

    checkUserRoleAndFetchDetails();
  }, [userEmail]);

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setProfileImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditClick = (field) => {
    setEditing({ ...editing, [field]: true });
  };

  const handleChange = (field, value) => {
    setUserData({ ...userData, [field]: value });
    setIsModified(true);
  };

  const handleSave = async () => {
    try {
      const endpoint = isRecruiter ? "/api/update_recruiter" : "/api/update_applicant";
      await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });
      setEditing({});
      setIsModified(false);
    } catch (error) {
      console.error("Error updating details:", error);
    }
  };

  if (!userData) return <p>Loading...</p>;

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <label htmlFor="upload-profile" className="profile-upload">
            <img src={profileImage} alt="Profile" className="profile-pic" />
            <input type="file" id="upload-profile" accept="image/*" onChange={handleImageChange} />
          </label>
          <h2>{isRecruiter ? userData.recruiterName : `${userData.first_name} ${userData.last_name}`}</h2>
          <p className="role">{isRecruiter ? userData.position : userData.current_role}</p>
          <p className="location">{isRecruiter ? userData.companyName : userData.education}</p>
        </div>
        <div className="profile-body">
          {Object.keys(userData).map((field) => (
            <div className="info" key={field}>
              <label>{field.replace(/_/g, " ")}</label>
              {editing[field] ? (
                <input type="text" className="input-field" value={userData[field]} onChange={(e) => handleChange(field, e.target.value)} />
              ) : (
                <div className="field-display">
                  {userData[field]}
                  <FaEdit className="edit-icon" onClick={() => handleEditClick(field)} />
                </div>
              )}
            </div>
          ))}
          {isModified && <button className="btn primary save-btn" onClick={handleSave}>Save Changes</button>}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
