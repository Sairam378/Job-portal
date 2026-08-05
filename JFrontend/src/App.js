import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Welcome from "./components/WelcomeComponent/Welcome";
import ProfileSelection from "./components/ProfileSelectionComponent/ProfileSelection"; 
import EmployeeSignupForm from "./components/EmployeeSignupForm/EmployeeSignup";
import ApplicantSignupForm from "./components/ApplicantSignupForm/ApplicantSignupForm";
import LoginPage from "./components/LoginComponent/LoginPage";
import ApplicantPage from "./components/ApplicantPageComponent/ApplicantPage";
import RecruiterPage from "./components/RecruiterPageComponent/RecruiterPage";
import JobDetailsForm from "./components/JobDetailsComponent/JobDetailsForm";
import ProfilePage from './components/ProfilePageComponent/ProfilePage';
import AdminComponent from "./components/AdminComponent/AdminComponent";
import Notification from "./components/NotificationComponent/Notification";
import AboutUs from './components/AboutUs/AboutUs';
import ContactUs from './components/ContactUs/ContactUs';
import Creators from './components/Creators/Creators';
import GovernmentJobs from './components/GovernmentJobs/GovernmentJobs';
import FAQ from './components/FAQ/FAQ';
import AppliedJobs from './components/AppliedJobs/AppliedJobs';
import Profile from './components/Profile/Profile';
import Chatbot from './components/Chatbot/Chatbot';
import './App.css';

function App() {
    return (
        <div className="App">
            <Navbar />
            <main>
                <Routes>
                    <Route path="/" element={<Welcome />} />
                    <Route path="/profile-selection" element={<ProfileSelection />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/applicant-signup" element={<ApplicantSignupForm />} />
                    <Route path="/employee-signup" element={<EmployeeSignupForm />} />
                    <Route path="/applicant-page" element={<ApplicantPage />} />
                    <Route path="/recruiter-page" element={<RecruiterPage />} />
                    <Route path="/job-details-form" element={<JobDetailsForm />} />
                    <Route path="/profile-page" element={<ProfilePage />} />
                    <Route path="/admin" element={<AdminComponent />} />
                    <Route path="/notifications" element={<Notification />} />
                    <Route path="/about" element={<AboutUs />} />
                    <Route path="/contact" element={<ContactUs />} />
                    <Route path="/creators" element={<Creators />} />
                    <Route path="/government-jobs" element={<GovernmentJobs />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/applied-jobs" element={<AppliedJobs />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/chatbot" element={<Chatbot />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
