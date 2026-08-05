import React, { useState } from 'react';
import './FAQ.css';

function FAQ() {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');
    const [activeIndex, setActiveIndex] = useState(null);

    const faqData = [
        {
            category: 'account',
            question: 'How do I create an account?',
            answer: 'To create an account, click on the "Get Started" button on the homepage and follow the registration process. You\'ll need to provide basic information and choose your account type (Job Seeker or Employer).'
        },
        {
            category: 'search',
            question: 'How can I search for jobs?',
            answer: 'You can search for jobs using our advanced search filters. Enter keywords, location, job type, and other preferences to find relevant job listings. You can also save your search criteria for future use.'
        },
        {
            category: 'application',
            question: 'How do I apply for a job?',
            answer: 'Once you find a job you\'re interested in, click the "Apply Now" button. You\'ll need to upload your resume and may need to answer some job-specific questions. Make sure your profile is complete before applying.'
        },
        {
            category: 'profile',
            question: 'Can I edit my profile after creating it?',
            answer: 'Yes, you can edit your profile at any time. Go to your profile page and click on the "Edit Profile" button. You can update your information, skills, experience, and other details.'
        },
        {
            category: 'employer',
            question: 'How do I post a job listing?',
            answer: 'Employers can post job listings by going to the "Post a Job" section. You\'ll need to provide job details, requirements, and other relevant information. Make sure your company profile is complete before posting.'
        },
        {
            category: 'jobs',
            question: 'What types of jobs are available?',
            answer: 'We list various types of jobs including full-time, part-time, contract, and remote positions across different industries. You can filter jobs by type, location, salary range, and other criteria.'
        },
        {
            category: 'support',
            question: 'How can I contact support?',
            answer: 'You can contact our support team through the "Contact Us" page. We typically respond within 24 hours. For urgent matters, you can also check our live chat support during business hours.'
        },
        {
            category: 'security',
            question: 'Is my personal information secure?',
            answer: 'Yes, we take data security seriously. Your personal information is protected using industry-standard encryption and security measures. We never share your information without your consent.'
        }
    ];

    const categories = ['all', 'account', 'search', 'application', 'profile', 'employer', 'jobs', 'support', 'security'];

    const filteredFAQs = faqData.filter(faq => {
        const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const toggleAnswer = (index) => {
        setActiveIndex(activeIndex === index ? null : index);
    };

    return (
        <div className="faq-container">
            <h1>Frequently Asked Questions</h1>
            
            <div className="faq-search">
                <input
                    type="text"
                    placeholder="Search FAQs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="faq-categories">
                {categories.map(category => (
                    <button
                        key={category}
                        className={`faq-category ${activeCategory === category ? 'active' : ''}`}
                        onClick={() => setActiveCategory(category)}
                    >
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                    </button>
                ))}
            </div>

            <div className="faq-section">
                {filteredFAQs.map((faq, index) => (
                    <div key={index} className="faq-item">
                        <div 
                            className="faq-question"
                            onClick={() => toggleAnswer(index)}
                        >
                            <h2>{faq.question}</h2>
                            <span className={`arrow ${activeIndex === index ? 'active' : ''}`}>
                                ▼
                            </span>
                        </div>
                        <div className={`faq-answer ${activeIndex === index ? 'active' : ''}`}>
                            <p>{faq.answer}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default FAQ; 