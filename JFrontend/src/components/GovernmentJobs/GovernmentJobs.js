import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import './GovernmentJobs.css';

// --- Constants ---
const API_BASE_URL = 'http://localhost:5000/api';
const GOVT_JOBS_ENDPOINT = `${API_BASE_URL}/government-jobs`;

const GENDER_OPTIONS = ['Any', 'Male', 'Female', 'Transgender'];
const CASTE_OPTIONS = ['Any', 'General', 'SC', 'ST', 'OBC', 'EWS'];
const RELIGION_OPTIONS = ['Any', 'Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'];
const SORT_OPTIONS = [
    { value: 'newest', label: 'Sort by Newest (Last Date)' },
    { value: 'oldest', label: 'Sort by Oldest (Last Date)' },
    { value: 'salary-high', label: 'Salary (High-Low)' },
    { value: 'salary-low', label: 'Salary (Low-High)' },
];

// --- Sample Data (Ensure it includes necessary fields) ---
// Make sure this data structure matches what your components expect
const sampleJobs = [
    {
        id: 'sample-1', // Use unique IDs
        job_title: 'Sample Railway Station Master',
        department: 'Sample Railways',
        location: 'All India (Sample)',
        salary_range: 'Rs. 35,400 - 1,12,400',
        qualification: "Bachelor's Degree",
        experience_required: '2 years',
        last_date_to_apply: '2024-09-30',
        job_description: 'SAMPLE: Manage station ops.',
        total_vacancies: 50,
        application_fee: 500.00,
        exam_date: '2024-10-20',
        age_limit: 32,
        caste_category: 'General',
        gender: 'Any',
        religion: 'Any'
    },
    {
        id: 'sample-2',
        job_title: 'Sample Navy Sailor',
        department: 'Sample Navy',
        location: 'Coastal Areas (Sample)',
        salary_range: 'Rs. 21,700 - 69,100',
        qualification: '10+2 with Science',
        experience_required: 'Fresher',
        last_date_to_apply: '2024-09-15',
        job_description: 'SAMPLE: Join the Navy.',
        total_vacancies: 100,
        application_fee: 0.00,
        exam_date: '2024-11-05',
        age_limit: 21,
        caste_category: 'General',
        gender: 'Male',
        religion: 'Any'
    },
    // Add more sample jobs if desired
];

// --- Helper Functions ---
const isValidDate = (dateString) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateString || !regex.test(dateString.split('T')[0])) return false;
    const date = new Date(dateString.split('T')[0]);
    return date instanceof Date && !isNaN(date.getTime());
};

const parseSalary = (salaryRange, index) => {
    if (typeof salaryRange !== 'string' || !salaryRange.includes('-')) return 0;
    const parts = salaryRange.split('-');
    const salaryStr = parts[index]?.trim().replace(/[^0-9]/g, '');
    return salaryStr ? parseInt(salaryStr, 10) : 0;
};

const formatDate = (dateString) => {
    if (!dateString || !isValidDate(dateString.split('T')[0])) return 'N/A';
    try {
        const datePart = dateString.split('T')[0];
        return new Date(datePart + 'T00:00:00Z').toLocaleDateString(undefined, { timeZone: 'UTC' });
    } catch (e) {
        console.error("Error formatting date:", dateString, e);
        return 'Invalid Date';
    }
};

// --- Component ---
function GovernmentJobs() {
    // --- State ---
    const [allJobs, setAllJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Filters & Sorting State
    const [filters, setFilters] = useState({
        searchTerm: '',
        department: 'all',
        location: 'all',
        gender: 'Any',
        caste: 'Any',
        religion: 'Any',
        age: '',
    });
    const [sortBy, setSortBy] = useState('newest');

    // UI State
    const [expandedJobId, setExpandedJobId] = useState(null);

    // --- Effects ---
    const fetchGovernmentJobs = useCallback(async () => {
        setLoading(true);
        setError('');
        console.log("Fetching government jobs...");
        try {
            const response = await axios.get(GOVT_JOBS_ENDPOINT);
            const jobsWithDefaults = response.data.map(job => ({
                ...job,
                age_limit: job.age_limit ?? '',
                total_vacancies: job.total_vacancies ?? '',
                application_fee: job.application_fee ?? '',
                caste_category: job.caste_category ?? 'Any',
                gender: job.gender ?? 'Any',
                religion: job.religion ?? 'Any',
                job_title: job.job_title || "Untitled Job",
                department: job.department || "Unknown Department",
                location: job.location || "Unknown Location",
                id: job.id || `${job.job_title}-${Date.now()}` // Fallback key
            }));
            setAllJobs(jobsWithDefaults);
            console.log("Fetched jobs:", jobsWithDefaults.length);
        } catch (err) {
            console.error("API fetch failed:", err);
            const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || "Failed to fetch jobs.";
            setError(`Error: ${errorMsg}. Displaying sample data.`);
            setAllJobs(sampleJobs); // Use sampleJobs as fallback
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchGovernmentJobs();
    }, [fetchGovernmentJobs]);

    // --- Filtering & Sorting Logic ---
    const filteredJobs = useMemo(() => {
        return allJobs
            .filter(job => {
                const searchTermLower = filters.searchTerm.toLowerCase();
                const matchesSearch = !filters.searchTerm ||
                    job.job_title?.toLowerCase().includes(searchTermLower) ||
                    job.department?.toLowerCase().includes(searchTermLower) ||
                    job.location?.toLowerCase().includes(searchTermLower);
                const matchesDepartment = filters.department === 'all' || job.department === filters.department;
                const matchesLocation = filters.location === 'all' || job.location === filters.location;
                const matchesGender = filters.gender === 'Any' || job.gender === filters.gender;
                const matchesCaste = filters.caste === 'Any' || job.caste_category === filters.caste;
                const matchesReligion = filters.religion === 'Any' || job.religion === filters.religion;
                const matchesAge = !filters.age || (job.age_limit && Number(job.age_limit) <= parseInt(filters.age, 10));
                return matchesSearch && matchesDepartment && matchesLocation && matchesGender && matchesCaste && matchesReligion && matchesAge;
            })
            .sort((a, b) => {
                 try {
                    switch (sortBy) {
                        case 'newest':
                            const dateA = a.last_date_to_apply && isValidDate(a.last_date_to_apply.split('T')[0]) ? new Date(a.last_date_to_apply.split('T')[0]) : new Date(0);
                            const dateB = b.last_date_to_apply && isValidDate(b.last_date_to_apply.split('T')[0]) ? new Date(b.last_date_to_apply.split('T')[0]) : new Date(0);
                            return dateB - dateA;
                        case 'oldest':
                            const dateAOld = a.last_date_to_apply && isValidDate(a.last_date_to_apply.split('T')[0]) ? new Date(a.last_date_to_apply.split('T')[0]) : new Date(8640000000000000);
                            const dateBOld = b.last_date_to_apply && isValidDate(b.last_date_to_apply.split('T')[0]) ? new Date(b.last_date_to_apply.split('T')[0]) : new Date(8640000000000000);
                            return dateAOld - dateBOld;
                        case 'salary-high':
                            return parseSalary(b.salary_range, 1) - parseSalary(a.salary_range, 1);
                        case 'salary-low':
                            return parseSalary(a.salary_range, 0) - parseSalary(b.salary_range, 0);
                        default: return 0;
                    }
                } catch (sortError) { console.error("Sorting error:", sortError, a, b); return 0; }
            });
    }, [allJobs, filters, sortBy]);

    // Unique values for filter dropdowns
    const departments = useMemo(() => ['all', ...new Set(allJobs.map(job => job.department).filter(Boolean))], [allJobs]);
    const locations = useMemo(() => ['all', ...new Set(allJobs.map(job => job.location).filter(Boolean))], [allJobs]);

    // --- Event Handlers ---
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };
    const handleSortChange = (e) => setSortBy(e.target.value);
    const toggleJobDetails = (jobId) => setExpandedJobId(prevId => (prevId === jobId ? null : jobId));

    // --- Render ---
    return (
        <div className="government-jobs-display">
            {/* Filters Section */}
            <div className="filters-section">
                <div className="filter-group">
                    <input type="text" name="searchTerm" placeholder="Search..." value={filters.searchTerm} onChange={handleFilterChange} className="filter-input search-input" aria-label="Search Jobs"/>
                </div>
                <div className="filter-group">
                    <label htmlFor="filter-department">Dept:</label>
                    <select id="filter-department" name="department" value={filters.department} onChange={handleFilterChange} className="filter-select">
                        {departments.map(dept => <option key={dept} value={dept}>{dept === 'all' ? 'All Depts' : dept}</option>)}
                    </select>
                    <label htmlFor="filter-location">Loc:</label>
                    <select id="filter-location" name="location" value={filters.location} onChange={handleFilterChange} className="filter-select">
                        {locations.map(loc => <option key={loc} value={loc}>{loc === 'all' ? 'All Locs' : loc}</option>)}
                    </select>
                </div>
                <div className="filter-group">
                    <label htmlFor="filter-gender">Gender:</label>
                    <select id="filter-gender" name="gender" value={filters.gender} onChange={handleFilterChange} className="filter-select">
                        {GENDER_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
                    </select>
                    <label htmlFor="filter-caste">Caste:</label>
                    <select id="filter-caste" name="caste" value={filters.caste} onChange={handleFilterChange} className="filter-select">
                        {CASTE_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
                    </select>
                </div>
                <div className="filter-group">
                    <label htmlFor="filter-religion">Religion:</label>
                    <select id="filter-religion" name="religion" value={filters.religion} onChange={handleFilterChange} className="filter-select">
                        {RELIGION_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
                    </select>
                    <label htmlFor="filter-age">Max Age:</label>
                    <input id="filter-age" type="number" name="age" placeholder="Age" value={filters.age} onChange={handleFilterChange} min="0" className="filter-input age-input" aria-label="Maximum Age"/>
                </div>
                <div className="filter-group">
                    <label htmlFor="sort-by">Sort:</label>
                    <select id="sort-by" value={sortBy} onChange={handleSortChange} className="filter-select sort-select">
                        {SORT_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                </div>
            </div>

            {/* Loading/Error Display */}
            {loading && <div className="loading-indicator">Loading jobs...</div>}
            {error && !loading && <div className="alert alert-danger">{error}</div>}

            {/* Jobs List */}
            {!loading && !error && (
                <div className="jobs-list">
                    {filteredJobs.length > 0 ? (
                        filteredJobs.map(job => (
                            <div key={job.id} className="job-card">
                                <div className="job-card-header">
                                    <h3>{job.job_title}</h3>
                                    <p>{job.department} - {job.location}</p>
                                </div>
                                <div className="job-card-body">
                                    <p><strong>Last Date:</strong> {formatDate(job.last_date_to_apply)}</p>
                                    <p><strong>Salary:</strong> {job.salary_range || 'N/A'}</p>
                                    <p><strong>Qualification:</strong> {job.qualification || 'N/A'}</p>
                                    <p><strong>Age Limit:</strong> {job.age_limit ? `Up to ${job.age_limit} years` : 'N/A'}</p>
                                    <button onClick={() => toggleJobDetails(job.id)} className="btn btn-sm btn-outline-primary details-btn" aria-expanded={expandedJobId === job.id}>
                                        {expandedJobId === job.id ? 'Hide Details' : 'Show Details'}
                                    </button>
                                </div>
                                {expandedJobId === job.id && (
                                    <div className="job-card-details">
                                        <h4>Full Details</h4>
                                        <p><strong>Description:</strong> {job.job_description || 'N/A'}</p>
                                        <p><strong>Experience:</strong> {job.experience_required || 'N/A'}</p>
                                        <p><strong>Vacancies:</strong> {job.total_vacancies ?? 'N/A'}</p>
                                        <p><strong>Fee:</strong> {job.application_fee !== null && job.application_fee !== '' ? `Rs. ${parseFloat(job.application_fee).toFixed(2)}` : 'N/A'}</p>
                                        <p><strong>Exam Date:</strong> {formatDate(job.exam_date)}</p>
                                        <p><strong>Gender:</strong> {job.gender || 'N/A'}</p>
                                        <p><strong>Caste:</strong> {job.caste_category || 'N/A'}</p>
                                        <p><strong>Religion:</strong> {job.religion || 'N/A'}</p>
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <p className="no-results-message">No government jobs match the current filters.</p>
                    )}
                </div>
            )}
        </div>
    );
}

export default GovernmentJobs; 