const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const multer = require("multer");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

const app = express();
const port = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("uploads"));

// Database Connection (SQLite)
const db = new sqlite3.Database(path.join(__dirname, "mydatabase.db"), (err) => {
    if (err) {
        console.error("Error connecting to SQLite:", err);
    } else {
        console.log("Connected to SQLite database.");
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    db.serialize(() => {
        // Create applicant_details table
        db.run(`CREATE TABLE IF NOT EXISTS applicant_details (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT,
            last_name TEXT,
            email TEXT UNIQUE,
            phone_number TEXT,
            password TEXT,
            skills TEXT,
            current_role TEXT,
            education TEXT,
            graduation_year TEXT,
            resume_path TEXT
        )`);

        // Create recruiter_details table
        db.run(`CREATE TABLE IF NOT EXISTS recruiter_details (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            recruiterName TEXT,
            email TEXT UNIQUE,
            password TEXT,
            phoneNumber TEXT,
            companyName TEXT,
            position TEXT
        )`);

        // Create job_details table
        db.run(`CREATE TABLE IF NOT EXISTS job_details (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            job_name TEXT,
            company_name TEXT,
            expected_salary TEXT,
            experience TEXT,
            skills TEXT,
            other_skills TEXT,
            recruiter_email TEXT,
            job_location TEXT,
            office_location TEXT,
            job_mode TEXT
        )`);

        // Create job_applications table
        db.run(`CREATE TABLE IF NOT EXISTS job_applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            applicant_email TEXT,
            recruiter_email TEXT,
            job_id INTEGER,
            time_applied DATETIME DEFAULT CURRENT_TIMESTAMP,
            status INTEGER DEFAULT 0,
            FOREIGN KEY (job_id) REFERENCES job_details(id)
        )`);

        // Create government_jobs table
        db.run(`CREATE TABLE IF NOT EXISTS government_jobs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            job_title TEXT NOT NULL,
            department TEXT NOT NULL,
            location TEXT NOT NULL,
            salary_range TEXT,
            qualification TEXT,
            experience_required TEXT,
            last_date_to_apply TEXT NOT NULL,
            job_description TEXT,
            total_vacancies INTEGER,
            application_fee REAL,
            exam_date TEXT,
            age_limit INTEGER,
            caste_category TEXT,
            gender TEXT,
            religion TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Create government_job_applications table
        db.run(`CREATE TABLE IF NOT EXISTS government_job_applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            job_id INTEGER NOT NULL,
            applicant_email TEXT NOT NULL,
            applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            status TEXT DEFAULT 'pending',
            FOREIGN KEY (job_id) REFERENCES government_jobs(id)
        )`);
    });
}

// File Upload Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    },
});
const upload = multer({ storage });

// Helper function to wrap db queries in promises
function dbRun(query, params) {
    return new Promise((resolve, reject) => {
        db.run(query, params, function(err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
}

function dbGet(query, params) {
    return new Promise((resolve, reject) => {
        db.get(query, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

function dbAll(query, params) {
    return new Promise((resolve, reject) => {
        db.all(query, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// Applicant form submission
app.post("/submit-form", upload.single("resume"), async (req, res) => {
    const {
        firstName,
        lastName,
        email,
        phoneNumber,
        password,
        skills,
        currentRole,
        education,
        graduationYear,
    } = req.body;
    const resume = req.file ? req.file.filename : null;

    try {
        const query = `
            INSERT INTO applicant_details (
                first_name,
                last_name,
                email,
                phone_number,
                password,
                skills,
                current_role,
                education,
                graduation_year,
                resume_path
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            firstName,
            lastName,
            email,
            phoneNumber,
            password,
            skills,
            currentRole,
            education,
            graduationYear,
            resume,
        ];

        await dbRun(query, values);
        res.status(200).json({ message: "Form submitted successfully!" });
    } catch (err) {
        console.error("Error inserting data into database:", err);
        res.status(500).json({ message: "Failed to submit form." });
    }
});

// Recruiter form submission
app.post("/submit-recruiter-form", upload.none(), async (req, res) => {
    const {
        recruiterName,
        email,
        password,
        confirmPassword,
        phoneNumber,
        companyName,
        position,
    } = req.body;

    if (password !== confirmPassword) {
        return res.status(400).json({ error: "Passwords do not match" });
    }

    try {
        const sql = `
            INSERT INTO recruiter_details 
            (recruiterName, email, password, phoneNumber, companyName, position)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        await dbRun(sql, [
            recruiterName,
            email,
            password,
            phoneNumber,
            companyName,
            position,
        ]);

        return res.status(200).json({ message: "Form submitted successfully!" });
    } catch (err) {
        console.error("Error inserting data:", err.message);
        return res.status(500).json({ error: "Failed to submit form", details: err.message });
    }
});

// Job details submission
app.post("/api/job-details", async (req, res) => {
    const {
        job_name,
        company_name,
        expected_salary,
        experience,
        skills,
        other_skills,
        recruiter_email,
        job_location,
        office_location,
        job_mode
    } = req.body;

    try {
        const sql = `
            INSERT INTO job_details (
                job_name,
                company_name,
                expected_salary,
                experience,
                skills,
                other_skills,
                recruiter_email,
                job_location,
                office_location,
                job_mode
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        await dbRun(sql, [
            job_name,
            company_name,
            expected_salary,
            experience,
            skills,
            other_skills,
            recruiter_email,
            job_location,
            office_location,
            job_mode
        ]);

        res.status(200).json({ message: "Job posted successfully" });
    } catch (err) {
        console.error("Error posting job:", err);
        res.status(500).json({ error: "Failed to post job" });
    }
});

// Get all jobs
app.get("/api/jobs", async (req, res) => {
    try {
        const sql = "SELECT * FROM job_details";
        const results = await dbAll(sql);
        return res.status(200).json(results);
    } catch (err) {
        console.error("Error fetching job details:", err);
        return res.status(500).json({ error: "Failed to fetch jobs" });
    }
});

// Login route
app.post("/login", async (req, res) => {
    const { email, password, role } = req.body;

    if (!role || !['applicant', 'recruiter'].includes(role)) {
        return res.status(400).json({ error: "Invalid role. Must be 'applicant' or 'recruiter'." });
    }

    const table = role === "applicant" ? "applicant_details" : "recruiter_details";
    const sql = `SELECT * FROM ${table} WHERE email = ?`;

    try {
        const results = await dbAll(sql, [email]);

        if (results.length > 0) {
            const user = results[0];

            // Compare password (plain text comparison as in original)
            if (password === user.password) {
                return res.status(200).json({
                    message: "Login successful",
                    user,
                });
            } else {
                return res.status(400).json({ error: "Incorrect password" });
            }
        }

        return res.status(400).json({ error: `No user found with role '${role}' and provided email.` });
    } catch (err) {
        console.error(`Error fetching user from ${table}:`, err);
        return res.status(500).json({ error: "Internal server error" });
    }
});

// Get job details by recruiter email
app.get("/api/job-details", async (req, res) => {
    const recruiterEmail = req.query.recruiterEmail;

    if (!recruiterEmail) {
        return res.status(400).json({ error: "Recruiter email is missing" });
    }

    try {
        const sql = "SELECT * FROM job_details WHERE recruiter_email = ?";
        const results = await dbAll(sql, [recruiterEmail]);
        return res.status(200).json(results);
    } catch (err) {
        console.error("Error fetching job details:", err);
        return res.status(500).json({ error: "Failed to fetch jobs" });
    }
});

// Get applicant details by email
app.get("/api/applicant-details", async (req, res) => {
    const email = req.query.email;
    if (!email) {
        return res.status(400).json({ error: "Email is required to fetch profile data." });
    }

    try {
        const sql = "SELECT * FROM applicant_details WHERE email = ?";
        const results = await dbAll(sql, [email]);

        if (results.length > 0) {
            return res.status(200).json(results[0]);
        }

        return res.status(404).json({ error: "Applicant not found" });
    } catch (err) {
        console.error("Error fetching applicant profile data:", err);
        return res.status(500).json({ error: "Failed to fetch profile data" });
    }
});

// Get all applicants
app.get('/api/applicants', async (req, res) => {
    try {
        const query = 'SELECT id, first_name, last_name, email, phone_number, password, skills, current_role, education, graduation_year, resume_path FROM applicant_details';
        const results = await dbAll(query);
        res.json(results);
    } catch (err) {
        console.error('Error fetching applicants:', err.message);
        return res.status(500).json({ error: 'Failed to fetch applicants' });
    }
});

// Update applicant
app.put('/api/applicants/:id', async (req, res) => {
    const { id } = req.params;
    const { first_name, last_name, email, phone_number, password } = req.body;

    try {
        const query = `
            UPDATE applicant_details
            SET first_name = ?, last_name = ?, email = ?, phone_number = ?, password = ?
            WHERE id = ?
        `;

        const result = await dbRun(query, [first_name, last_name, email, phone_number, password, id]);

        if (result.changes > 0) {
            res.status(200).json({ message: 'Applicant updated successfully' });
        } else {
            res.status(404).json({ error: 'Applicant not found' });
        }
    } catch (err) {
        console.error('Error updating applicant:', err.message);
        return res.status(500).json({ error: 'Failed to update applicant' });
    }
});

// Delete applicant
app.delete('/api/applicants/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const query = 'DELETE FROM applicant_details WHERE id = ?';
        const result = await dbRun(query, [id]);

        if (result.changes > 0) {
            res.status(200).json({ message: 'Applicant deleted successfully' });
        } else {
            res.status(404).json({ error: 'Applicant not found' });
        }
    } catch (err) {
        console.error('Error deleting applicant:', err.message);
        return res.status(500).json({ error: 'Failed to delete applicant' });
    }
});

// Get all recruiters
app.get('/api/recruiters', async (req, res) => {
    try {
        const results = await dbAll('SELECT id, recruiterName, email, phoneNumber, password FROM recruiter_details');
        res.json(results);
    } catch (err) {
        return res.status(500).json({ message: 'Failed to fetch recruiters' });
    }
});

// Update recruiter
app.put('/api/recruiters/:id', async (req, res) => {
    const { id } = req.params;
    const { recruiterName, email, phoneNumber, password } = req.body;

    try {
        const query = `
            UPDATE recruiter_details
            SET recruiterName = ?, email = ?, phoneNumber = ?, password = ?
            WHERE id = ?
        `;

        const result = await dbRun(query, [recruiterName, email, phoneNumber, password, id]);

        if (result.changes > 0) {
            res.status(200).json({ message: 'Recruiter updated successfully' });
        } else {
            res.status(404).json({ error: 'Recruiter not found' });
        }
    } catch (err) {
        console.error('Error updating recruiter:', err.message);
        return res.status(500).json({ error: 'Failed to update recruiter' });
    }
});

// Delete recruiter
app.delete('/api/recruiters/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const query = 'DELETE FROM recruiter_details WHERE id = ?';
        const result = await dbRun(query, [id]);

        if (result.changes > 0) {
            res.status(200).json({ message: 'Recruiter deleted successfully' });
        } else {
            res.status(404).json({ error: 'Recruiter not found' });
        }
    } catch (err) {
        console.error('Error deleting recruiter:', err.message);
        return res.status(500).json({ error: 'Failed to delete recruiter' });
    }
});

// Update job details
app.put("/api/job-details/:id", async (req, res) => {
    const jobId = req.params.id;
    const {
        job_name,
        company_name,
        job_location,
        expected_salary,
        experience,
        skills,
    } = req.body;

    try {
        const query = `
            UPDATE job_details
            SET 
                job_name = ?, 
                company_name = ?, 
                job_location = ?, 
                expected_salary = ?, 
                experience = ?, 
                skills = ?
            WHERE id = ?`;

        await dbRun(query, [
            job_name,
            company_name,
            job_location,
            expected_salary,
            experience,
            skills,
            jobId,
        ]);

        res.status(200).json({ message: "Job details updated successfully" });
    } catch (error) {
        console.error("Error updating job details:", error);
        res.status(500).json({ error: "Failed to update job details" });
    }
});

// Apply for job
app.post("/api/apply", async (req, res) => {
    const { applicantEmail, recruiterEmail, jobId } = req.body;

    if (!applicantEmail || !recruiterEmail || !jobId) {
        return res.status(400).json({ message: "Missing required fields." });
    }

    try {
        const query = `
            INSERT INTO job_applications (applicant_email, recruiter_email, job_id, status)
            VALUES (?, ?, ?, 0)`;
        
        await dbRun(query, [applicantEmail, recruiterEmail, jobId]);
        res.status(200).json({ message: "Applied successfully!" });
    } catch (err) {
        console.error("SQL Error:", err);
        return res.status(500).json({ message: "Failed to apply for the job." });
    }
});

// Check user type
app.post("/check-user-type", async (req, res) => {
    const { email } = req.body;

    try {
        const query = `
            SELECT ja.job_id, ja.applicant_email, ja.recruiter_email, jd.job_name, ad.first_name, ad.last_name
            FROM job_applications ja
            JOIN job_details jd ON ja.job_id = jd.id
            LEFT JOIN applicant_details ad ON ja.applicant_email = ad.email
            WHERE ja.applicant_email = ? OR ja.recruiter_email = ?
        `;

        const result = await dbAll(query, [email, email]);

        if (result.length > 0) {
            if (result[0].recruiter_email === email) {
                const applications = result.map((application) => ({
                    job_id: application.job_id,
                    applicant_email: application.applicant_email,
                    first_name: application.first_name,
                    last_name: application.last_name,
                    job_name: application.job_name,
                }));
                return res.json({ userType: "recruiter", applications });
            }

            if (result[0].applicant_email === email) {
                return res.json({ userType: "applicant" });
            }
        }

        return res.status(404).json({ error: "User type not found." });
    } catch (err) {
        console.error("Error querying the database:", err);
        return res.status(500).json({ error: "Database query error." });
    }
});

// Get applicant details
app.post("/get-applicant-details", async (req, res) => {
    const { applicantEmail } = req.body;

    try {
        const query = `
            SELECT id, first_name, last_name, email, phone_number, password, skills, current_role, education, graduation_year, resume_path
            FROM applicant_details
            WHERE email = ?
        `;

        const result = await dbAll(query, [applicantEmail]);

        if (result.length > 0) {
            const applicant = result[0];
            const resumePath = `uploads/${applicant.resume_path}`;
            applicant.resume_path = resumePath;
            return res.json(applicant);
        } else {
            return res.status(404).json({ error: "Applicant not found." });
        }
    } catch (err) {
        console.error("Error querying the database:", err);
        return res.status(500).json({ error: "Database query error." });
    }
});

// Get applicant applications
app.post("/get-applicant-applications", async (req, res) => {
    const { email } = req.body;

    try {
        const query = `
            SELECT ja.id, ja.recruiter_email, ja.time_applied, ja.status, jd.job_name
            FROM job_applications ja
            JOIN job_details jd ON ja.job_id = jd.id
            WHERE ja.applicant_email = ?
        `;

        const results = await dbAll(query, [email]);
        res.json({ applications: results });
    } catch (err) {
        return res.status(500).json({ error: "Database error" });
    }
});

// Withdraw application
app.post("/withdraw-application", async (req, res) => {
    const { applicationId } = req.body;

    try {
        const query = "DELETE FROM job_applications WHERE id = ?";
        const result = await dbRun(query, [applicationId]);

        if (result.changes === 0) {
            return res.status(404).json({ error: "Application not found." });
        }
        res.json({ message: "Application withdrawn successfully." });
    } catch (err) {
        return res.status(500).json({ error: "Database error while withdrawing application." });
    }
});

// Accept application
app.post("/accept-application", async (req, res) => {
    const { job_id, applicant_email } = req.body;
    
    if (!job_id || !applicant_email) {
        return res.status(400).json({ error: "Missing job ID or applicant email." });
    }

    try {
        const query = `UPDATE job_applications SET status = 1 WHERE job_id = ? AND applicant_email = ?`;
        const result = await dbRun(query, [job_id, applicant_email]);

        if (result.changes > 0) {
            return res.json({ success: true, message: "Application accepted successfully." });
        } else {
            return res.status(404).json({ error: "Application not found." });
        }
    } catch (error) {
        console.error("Error accepting application:", error);
        return res.status(500).json({ error: "Internal server error." });
    }
});

// Update recruiter details
app.post("/api/update_recruiter", async (req, res) => {
    const { recruiterName, email, password, phoneNumber, companyName, position } = req.body;
    
    try {
        const sql = "UPDATE recruiter_details SET recruiterName=?, password=?, phoneNumber=?, companyName=?, position=? WHERE email=?";
        await dbRun(sql, [recruiterName, password, phoneNumber, companyName, position, email]);
        res.json({ message: "Recruiter details updated successfully!" });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

// Government Jobs API Endpoints
app.post("/api/government-jobs", async (req, res) => {
    console.log("Received request to post government job:", req.body);
    
    const {
        job_title,
        department,
        location,
        salary_range,
        qualification,
        experience_required,
        last_date_to_apply,
        job_description,
        total_vacancies,
        application_fee,
        exam_date,
        age_limit,
        caste_category,
        gender,
        religion
    } = req.body;

    // Validate required fields
    if (!job_title || !department || !location || !last_date_to_apply) {
        return res.status(400).json({
            error: "Missing required fields",
            details: "Job title, department, location, and last date to apply are required"
        });
    }

    try {
        const sql = `
            INSERT INTO government_jobs (
                job_title, department, location, salary_range, qualification,
                experience_required, last_date_to_apply, job_description,
                total_vacancies, application_fee, exam_date, age_limit,
                caste_category, gender, religion
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            job_title,
            department,
            location,
            salary_range || null,
            qualification || null,
            experience_required || null,
            last_date_to_apply,
            job_description || null,
            total_vacancies ? Number(total_vacancies) : null,
            application_fee ? Number(application_fee) : null,
            exam_date || null,
            age_limit ? Number(age_limit) : null,
            caste_category || 'General',
            gender || 'Any',
            religion || 'Any'
        ];

        const result = await dbRun(sql, values);
        console.log("Successfully posted government job with ID:", result.lastID);
        
        res.status(201).json({ 
            message: "Government job posted successfully",
            jobId: result.lastID 
        });
    } catch (err) {
        console.error("Error posting government job:", err);
        res.status(500).json({ 
            error: "Failed to post government job",
            details: err.message 
        });
    }
});

app.get("/api/government-jobs", async (req, res) => {
    try {
        const jobs = await dbAll("SELECT * FROM government_jobs ORDER BY last_date_to_apply DESC");
        res.status(200).json(jobs);
    } catch (err) {
        console.error("Error fetching government jobs:", err);
        res.status(500).json({ 
            error: "Failed to fetch government jobs",
            details: err.message 
        });
    }
});

// Apply for government job
app.post("/apply-government-job", async (req, res) => {
    const { job_id, applicant_email } = req.body;
    
    if (!job_id || !applicant_email) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    try {
        // Check if already applied
        const existingApplication = await dbGet(
            'SELECT * FROM government_job_applications WHERE job_id = ? AND applicant_email = ?',
            [job_id, applicant_email]
        );

        if (existingApplication) {
            return res.status(400).json({ error: 'You have already applied for this job' });
        }

        // Insert application
        await dbRun(
            'INSERT INTO government_job_applications (job_id, applicant_email) VALUES (?, ?)',
            [job_id, applicant_email]
        );

        res.status(201).json({ message: 'Application submitted successfully' });
    } catch (error) {
        console.error('Error submitting application:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get applicant's government job applications
app.get('/applicant-government-applications/:email', async (req, res) => {
    const { email } = req.params;
    
    try {
        const applications = await dbAll(`
            SELECT gja.*, gj.job_title, gj.department, gj.location
            FROM government_job_applications gja
            JOIN government_jobs gj ON gja.job_id = gj.id
            WHERE gja.applicant_email = ?
            ORDER BY gja.applied_at DESC
        `, [email]);

        res.json(applications);
    } catch (error) {
        console.error('Error fetching applications:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all government jobs
app.get('/api/government-jobs', async (req, res) => {
    try {
        const jobs = await dbAll('SELECT * FROM government_jobs ORDER BY created_at DESC');
        res.json(jobs);
    } catch (error) {
        console.error('Error fetching government jobs:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Start Server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});