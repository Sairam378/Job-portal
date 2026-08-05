import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { UserContext } from '../../context/userContext';
import './Navbar.css';

function Navbar() {
    const { userType } = useContext(UserContext);

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    Rural Connect
                </Link>
                <ul className="nav-menu">
                    <li className="nav-item">
                        <Link to="/" className="nav-link">Home</Link>
                    </li>
                    <li className="nav-item">
                        <Link to="/about" className="nav-link">About Us</Link>
                    </li>
                    {userType === 'recruiter' && (
                        <li className="nav-item">
                            <Link to="/government-jobs" className="nav-link">Government Jobs</Link>
                        </li>
                    )}
                    <li className="nav-item">
                        <Link to="/creators" className="nav-link">Creators</Link>
                    </li>
                    <li className="nav-item">
                        <Link to="/faq" className="nav-link">FAQ</Link>
                    </li>
                    <li className="nav-item">
                        <Link to="/contact" className="nav-link">Contact Us</Link>
                    </li>
                    <li className="nav-item">
                        <Link to="/chatbot" className="nav-link">Chatbot</Link>
                    </li>
                    {userType === 'applicant' && (
                        <>
                            <li className="nav-item">
                                <Link to="/applied-jobs" className="nav-link">My Applications</Link>
                            </li>
                            <li className="nav-item">
                                <Link to="/Profile" className="nav-link">Profile</Link>
                            </li>
                        </>
                    )}
                    {!userType && (
                        <li className="nav-item">
                            <Link to="/login" className="nav-link">Login</Link>
                        </li>
                    )}
                </ul>
            </div>
        </nav>
    );
}

export default Navbar;
