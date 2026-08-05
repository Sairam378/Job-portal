import React from "react";
import "./Welcome.css";
import { Link } from "react-router-dom";

function Welcome() {
    return (
        <>
            <div className="wc-landing-page">
                <header className="wc-landing-header">
                    <div className="wc-container">
                        <div className="wc-text-section">
                            <h1 className="wc-title">Welcome to <span className="wc-high">Rural Connect</span></h1>
                            <p className="wc-subtitle">
                                Find the best job opportunities and make your career shine!
                            </p>
                            <div className="wc-cta-buttons">
                                <Link to="/profile-selection" className="wc-cta-button">
                                    Get Started
                                </Link>
                            </div>
                        </div>
                    </div>
                </header>

                <section className="wc-features">
                    <h2 className="wc-features-heading">Why Choose Us?</h2>
                    <div className="wc-features-grid">
                        <div className="wc-feature-card">
                            <div className="wc-feature-icon">🔍</div>
                            <h3 className="wc-feature-title">Advanced Job Search</h3>
                            <p className="wc-feature-description">Filter jobs based on location, salary, type, and more.</p>
                        </div>
                        <div className="wc-feature-card">
                            <div className="wc-feature-icon">💼</div>
                            <h3 className="wc-feature-title">Job Listings</h3>
                            <p className="wc-feature-description">Explore a variety of job opportunities from top employers.</p>
                        </div>
                        <div className="wc-feature-card">
                            <div className="wc-feature-icon">📝</div>
                            <h3 className="wc-feature-title">Easy Application process</h3>
                            <p className="wc-feature-description">Apply to jobs in just a single click!</p>
                        </div>
                    </div>
                </section>

                <section className="wc-user-reviews">
                    <h2 className="wc-reviews-heading">What Our Users Say</h2>
                    <div className="wc-reviews-grid">
                        <div className="wc-review-card">
                            <img src="https://img.freepik.com/premium-photo/young-asian-indian-student-with-glasses-backpack-holds-book-shows-thumbs-up_928503-89.jpg" alt="User 1" className="wc-user-image" />
                            <h3 className="wc-user-name">Kartik</h3>
                            <p className="wc-user-review">
                                "This platform has completely changed my job search experience! Highly recommended."
                            </p>
                        </div>
                        <div className="wc-review-card">
                            <img src="https://img.freepik.com/premium-photo/indian-students-isolated-white-background_988871-5.jpg?w=2000" alt="User 2" className="wc-user-image" />
                            <h3 className="wc-user-name">Navya</h3>
                            <p className="wc-user-review">
                                "I found my dream job within days. The advanced search filters are amazing!"
                            </p>
                        </div>
                        <div className="wc-review-card">
                            <img src="https://img.freepik.com/premium-photo/indian-student-white-background_582637-21891.jpg?w=740" alt="User 3" className="wc-user-image" />
                            <h3 className="wc-user-name">Hardik</h3>
                            <p className="wc-user-review">
                                "The resume builder feature is so user-friendly and effective."
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

export default Welcome;