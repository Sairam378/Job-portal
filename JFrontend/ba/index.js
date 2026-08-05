const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

// Create connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'jobboard'
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Create government_jobs table
const createGovernmentJobsTable = `
    CREATE TABLE IF NOT EXISTS government_jobs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        job_title VARCHAR(255) NOT NULL,
        department VARCHAR(255) NOT NULL,
        location VARCHAR(255) NOT NULL,
        salary_range VARCHAR(255) NOT NULL,
        qualification VARCHAR(255) NOT NULL,
        experience_required VARCHAR(255) NOT NULL,
        last_date_to_apply DATE NOT NULL,
        job_description TEXT NOT NULL,
        total_vacancies INT NOT NULL,
        application_fee DECIMAL(10,2),
        exam_date DATE,
        status VARCHAR(50) DEFAULT 'active'
    )
`;

db.query(createGovernmentJobsTable, (err) => {
    if (err) {
        console.error('Error creating government_jobs table:', err);
    } else {
        console.log('Government jobs table created or already exists');
        // Insert sample data if table is empty
        db.query('SELECT COUNT(*) as count FROM government_jobs', (err, results) => {
            if (err) {
                console.error('Error checking government jobs count:', err);
            } else if (results[0].count === 0) {
                const sampleJobs = [
                    {
                        job_title: 'Railway Station Master',
                        department: 'Indian Railways',
                        location: 'All India',
                        salary_range: 'Rs. 35,400 - 1,12,400',
                        qualification: 'Bachelor\'s Degree',
                        experience_required: '2 years',
                        last_date_to_apply: '2024-06-30',
                        job_description: 'Responsible for managing railway station operations, ensuring smooth train movements, and passenger services.',
                        total_vacancies: 100,
                        application_fee: 500.00,
                        exam_date: '2024-08-15'
                    },
                    {
                        job_title: 'Indian Navy Sailor',
                        department: 'Indian Navy',
                        location: 'Multiple Locations',
                        salary_range: 'Rs. 21,700 - 69,100',
                        qualification: '10+2 with Science',
                        experience_required: 'Fresher',
                        last_date_to_apply: '2024-07-15',
                        job_description: 'Join the Indian Navy as a sailor. Training provided. Various technical and non-technical roles available.',
                        total_vacancies: 200,
                        application_fee: 0.00,
                        exam_date: '2024-09-10'
                    },
                    {
                        job_title: 'Postman',
                        department: 'India Post',
                        location: 'All India',
                        salary_range: 'Rs. 25,500 - 81,100',
                        qualification: '10th Pass',
                        experience_required: 'Fresher',
                        last_date_to_apply: '2024-07-20',
                        job_description: 'Responsible for delivering mail and packages to designated areas.',
                        total_vacancies: 500,
                        application_fee: 100.00,
                        exam_date: '2024-08-25'
                    },
                    {
                        job_title: 'Income Tax Inspector',
                        department: 'Income Tax Department',
                        location: 'All India',
                        salary_range: 'Rs. 44,900 - 1,42,400',
                        qualification: 'Bachelor\'s Degree',
                        experience_required: 'Fresher',
                        last_date_to_apply: '2024-07-10',
                        job_description: 'Responsible for tax assessment, investigation, and enforcement of tax laws.',
                        total_vacancies: 150,
                        application_fee: 1000.00,
                        exam_date: '2024-09-05'
                    },
                    {
                        job_title: 'Bank Probationary Officer',
                        department: 'State Bank of India',
                        location: 'All India',
                        salary_range: 'Rs. 36,000 - 1,49,000',
                        qualification: 'Bachelor\'s Degree',
                        experience_required: 'Fresher',
                        last_date_to_apply: '2024-07-25',
                        job_description: 'Entry-level position in banking operations, customer service, and branch management.',
                        total_vacancies: 2000,
                        application_fee: 750.00,
                        exam_date: '2024-10-15'
                    },
                    {
                        job_title: 'Police Constable',
                        department: 'State Police',
                        location: 'Multiple States',
                        salary_range: 'Rs. 21,700 - 69,100',
                        qualification: '10+2',
                        experience_required: 'Fresher',
                        last_date_to_apply: '2024-08-05',
                        job_description: 'Maintain law and order, prevent crime, and ensure public safety.',
                        total_vacancies: 1000,
                        application_fee: 400.00,
                        exam_date: '2024-09-20'
                    },
                    {
                        job_title: 'Forest Guard',
                        department: 'Forest Department',
                        location: 'Multiple States',
                        salary_range: 'Rs. 21,700 - 69,100',
                        qualification: '10+2',
                        experience_required: 'Fresher',
                        last_date_to_apply: '2024-07-30',
                        job_description: 'Protect forests, wildlife, and prevent illegal activities in forest areas.',
                        total_vacancies: 300,
                        application_fee: 200.00,
                        exam_date: '2024-09-15'
                    },
                    {
                        job_title: 'Railway Ticket Collector',
                        department: 'Indian Railways',
                        location: 'All India',
                        salary_range: 'Rs. 25,500 - 81,100',
                        qualification: '10+2',
                        experience_required: 'Fresher',
                        last_date_to_apply: '2024-08-10',
                        job_description: 'Check tickets, collect fares, and ensure proper revenue collection.',
                        total_vacancies: 400,
                        application_fee: 500.00,
                        exam_date: '2024-10-05'
                    },
                    {
                        job_title: 'Customs Officer',
                        department: 'Customs Department',
                        location: 'All India',
                        salary_range: 'Rs. 44,900 - 1,42,400',
                        qualification: 'Bachelor\'s Degree',
                        experience_required: 'Fresher',
                        last_date_to_apply: '2024-08-15',
                        job_description: 'Prevent smuggling, collect customs duties, and ensure compliance with trade regulations.',
                        total_vacancies: 100,
                        application_fee: 1000.00,
                        exam_date: '2024-10-20'
                    },
                    {
                        job_title: 'Defense Research Scientist',
                        department: 'DRDO',
                        location: 'Multiple Locations',
                        salary_range: 'Rs. 56,100 - 1,77,500',
                        qualification: 'M.Tech/M.Sc in relevant field',
                        experience_required: '2 years',
                        last_date_to_apply: '2024-08-20',
                        job_description: 'Research and development in defense technologies and systems.',
                        total_vacancies: 50,
                        application_fee: 0.00,
                        exam_date: '2024-11-10'
                    }
                ];

                const insertQuery = 'INSERT INTO government_jobs (job_title, department, location, salary_range, qualification, experience_required, last_date_to_apply, job_description, total_vacancies, application_fee, exam_date) VALUES ?';
                const values = sampleJobs.map(job => [
                    job.job_title,
                    job.department,
                    job.location,
                    job.salary_range,
                    job.qualification,
                    job.experience_required,
                    job.last_date_to_apply,
                    job.job_description,
                    job.total_vacancies,
                    job.application_fee,
                    job.exam_date
                ]);

                db.query(insertQuery, [values], (err) => {
                    if (err) {
                        console.error('Error inserting sample government jobs:', err);
                    } else {
                        console.log('Sample government jobs inserted successfully');
                    }
                });
            }
        });
    }
});

// Create government_admin table
const createGovernmentAdminTable = `
    CREATE TABLE IF NOT EXISTS government_admin (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        department VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
`;

db.query(createGovernmentAdminTable, (err) => {
    if (err) {
        console.error('Error creating government_admin table:', err);
    } else {
        console.log('Government admin table created or already exists');
    }
});

// Create government_job_applications table
const createGovernmentJobApplicationsTable = `
    CREATE TABLE IF NOT EXISTS government_job_applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        job_id INT NOT NULL,
        applicant_id INT NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES government_jobs(id),
        FOREIGN KEY (applicant_id) REFERENCES users(id)
    )
`;

db.query(createGovernmentJobApplicationsTable, (err) => {
    if (err) {
        console.error('Error creating government_job_applications table:', err);
    } else {
        console.log('Government job applications table created or already exists');
    }
});

// Create admin table
const createAdminTable = `
    CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        full_name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
`;

db.query(createAdminTable, (err) => {
    if (err) {
        console.error('Error creating admin table:', err);
    } else {
        console.log('Admin table created successfully');
    }
});

// Create super admin if not exists
const createSuperAdmin = async () => {
    const checkAdmin = 'SELECT * FROM admins WHERE username = ?';
    db.query(checkAdmin, ['superadmin'], async (err, results) => {
        if (err) {
            console.error('Error checking super admin:', err);
            return;
        }

        if (results.length === 0) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            const insertAdmin = `
                INSERT INTO admins (username, password, email, full_name)
                VALUES (?, ?, ?, ?)
            `;
            db.query(insertAdmin, ['superadmin', hashedPassword, 'superadmin@admin.com', 'Super Admin'], (err) => {
                if (err) {
                    console.error('Error creating super admin:', err);
                } else {
                    console.log('Super admin created successfully');
                }
            });
        }
    });
};

createSuperAdmin();

// Admin login route
app.post('/admin/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    try {
        const query = 'SELECT * FROM admins WHERE username = ?';
        db.query(query, [username], async (err, results) => {
            if (err) {
                console.error('Error during admin login:', err);
                return res.status(500).json({ error: 'Internal server error' });
            }

            if (results.length === 0) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const admin = results[0];
            const isPasswordValid = await bcrypt.compare(password, admin.password);

            if (!isPasswordValid) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const token = jwt.sign(
                { id: admin.id, username: admin.username, role: 'admin' },
                'your-secret-key',
                { expiresIn: '24h' }
            );

            res.json({
                token,
                admin: {
                    id: admin.id,
                    username: admin.username,
                    email: admin.email,
                    full_name: admin.full_name
                }
            });
        });
    } catch (error) {
        console.error('Error during admin login:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create new admin (only super admin can do this)
app.post('/admin/create', async (req, res) => {
    const { username, password, email, full_name } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    try {
        const decoded = jwt.verify(token, 'your-secret-key');
        
        // Check if the user is super admin
        const checkAdmin = 'SELECT * FROM admins WHERE id = ? AND username = ?';
        db.query(checkAdmin, [decoded.id, decoded.username], async (err, results) => {
            if (err) {
                return res.status(500).json({ error: 'Internal server error' });
            }

            if (results.length === 0 || results[0].username !== 'superadmin') {
                return res.status(403).json({ error: 'Only super admin can create new admins' });
            }

            if (!username || !password || !email || !full_name) {
                return res.status(400).json({ error: 'All fields are required' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const insertAdmin = `
                INSERT INTO admins (username, password, email, full_name)
                VALUES (?, ?, ?, ?)
            `;

            db.query(insertAdmin, [username, hashedPassword, email, full_name], (err) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        return res.status(400).json({ error: 'Username or email already exists' });
                    }
                    return res.status(500).json({ error: 'Internal server error' });
                }

                res.json({ message: 'Admin created successfully' });
            });
        });
    } catch (error) {
        console.error('Error creating admin:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all admins (only super admin can do this)
app.get('/admin/list', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    try {
        const decoded = jwt.verify(token, 'your-secret-key');
        
        // Check if the user is super admin
        const checkAdmin = 'SELECT * FROM admins WHERE id = ? AND username = ?';
        db.query(checkAdmin, [decoded.id, decoded.username], (err, results) => {
            if (err) {
                return res.status(500).json({ error: 'Internal server error' });
            }

            if (results.length === 0 || results[0].username !== 'superadmin') {
                return res.status(403).json({ error: 'Only super admin can view admin list' });
            }

            const getAdmins = 'SELECT id, username, email, full_name, created_at FROM admins';
            db.query(getAdmins, (err, results) => {
                if (err) {
                    return res.status(500).json({ error: 'Internal server error' });
                }

                res.json(results);
            });
        });
    } catch (error) {
        console.error('Error getting admin list:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Register government admin
app.post('/register-government-admin', async (req, res) => {
    const { email, password, department } = req.body;
    
    try {
        // Check if user already exists
        const [existingUsers] = await db.promise().query('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert into users table
        const [result] = await db.promise().query(
            'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
            [email, hashedPassword, 'government_admin']
        );

        // Insert into government_admin table
        await db.promise().query(
            'INSERT INTO government_admin (user_id, department) VALUES (?, ?)',
            [result.insertId, department]
        );

        res.status(201).json({ message: 'Government admin registered successfully' });
    } catch (error) {
        console.error('Error registering government admin:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Post government job
app.post('/post-government-job', async (req, res) => {
    const { job_title, department, location, salary_range, qualification, experience_required, last_date_to_apply, job_description, admin_id } = req.body;
    
    try {
        // Verify if user is government admin
        const [admin] = await db.promise().query('SELECT * FROM government_admin WHERE user_id = ?', [admin_id]);
        if (admin.length === 0) {
            return res.status(403).json({ error: 'Unauthorized: Only government admins can post jobs' });
        }

        // Insert job into government_jobs table
        await db.promise().query(
            'INSERT INTO government_jobs (job_title, department, location, salary_range, qualification, experience_required, last_date_to_apply, job_description, admin_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [job_title, department, location, salary_range, qualification, experience_required, last_date_to_apply, job_description, admin_id]
        );

        res.status(201).json({ message: 'Government job posted successfully' });
    } catch (error) {
        console.error('Error posting government job:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all government jobs
app.get('/government-jobs', async (req, res) => {
    try {
        const [jobs] = await db.promise().query('SELECT * FROM government_jobs ORDER BY created_at DESC');
        res.json(jobs);
    } catch (error) {
        console.error('Error fetching government jobs:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get government jobs by department
app.get('/government-jobs/:department', async (req, res) => {
    const { department } = req.params;
    
    try {
        const [jobs] = await db.promise().query('SELECT * FROM government_jobs WHERE department = ? ORDER BY created_at DESC', [department]);
        res.json(jobs);
    } catch (error) {
        console.error('Error fetching government jobs by department:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Apply for government job
app.post('/apply-government-job', async (req, res) => {
    const { job_id, applicant_id } = req.body;
    
    try {
        // Check if already applied
        const [existingApplication] = await db.promise().query(
            'SELECT * FROM government_job_applications WHERE job_id = ? AND applicant_id = ?',
            [job_id, applicant_id]
        );

        if (existingApplication.length > 0) {
            return res.status(400).json({ error: 'You have already applied for this job' });
        }

        // Insert application
        await db.promise().query(
            'INSERT INTO government_job_applications (job_id, applicant_id) VALUES (?, ?)',
            [job_id, applicant_id]
        );

        res.status(201).json({ message: 'Application submitted successfully' });
    } catch (error) {
        console.error('Error submitting application:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get applicant's applications
app.get('/applicant-government-applications/:applicant_id', async (req, res) => {
    const { applicant_id } = req.params;
    
    try {
        const [applications] = await db.promise().query(`
            SELECT gja.*, gj.job_title, gj.department, gj.location, gj.status as job_status
            FROM government_job_applications gja
            JOIN government_jobs gj ON gja.job_id = gj.id
            WHERE gja.applicant_id = ?
            ORDER BY gja.applied_at DESC
        `, [applicant_id]);

        res.json(applications);
    } catch (error) {
        console.error('Error fetching applications:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get applied jobs for an applicant
app.get('/api/applied-jobs/:applicantEmail', async (req, res) => {
    const { applicantEmail } = req.params;
    
    try {
        const [applications] = await db.promise().query(`
            SELECT 
                j.*,
                ja.status,
                ja.applied_at
            FROM job_applications ja
            JOIN jobs j ON ja.job_id = j.id
            WHERE ja.applicant_email = ?
            ORDER BY ja.applied_at DESC
        `, [applicantEmail]);

        res.json(applications);
    } catch (error) {
        console.error('Error fetching applied jobs:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create contact submissions table
const createContactTable = `
    CREATE TABLE IF NOT EXISTS contact_submissions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
`;

db.query(createContactTable, (err) => {
    if (err) {
        console.error('Error creating contact submissions table:', err);
    } else {
        console.log('Contact submissions table created successfully');
    }
});

// Contact form submission route
app.post('/api/contact', (req, res) => {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const query = `
        INSERT INTO contact_submissions (name, email, subject, message)
        VALUES (?, ?, ?, ?)
    `;

    db.query(query, [name, email, subject, message], (err, result) => {
        if (err) {
            console.error('Error submitting contact form:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }

        res.json({ message: 'Contact form submitted successfully' });
    });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
}); 