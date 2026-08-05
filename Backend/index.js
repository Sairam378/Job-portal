const express = require("express");
const mysql = require("mysql");
const multer = require("multer");
const bodyParser = require("body-parser");
const cors = require("cors");
const bcrypt = require("bcrypt");


const app = express();
const port = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("uploads"));

// Database Connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root", // Replace with your MySQL username
    password: "12345678", // Replace with your MySQL password
    database: "mydatabase", // Your database name
});

db.connect((err) => {
    if (err) {
        console.error("Error connecting to MySQL:", err);
    } else {
        console.log("Connected to MySQL database.");
        
        // Create government_jobs table if it doesn't exist
        const createGovernmentJobsTable = `
            CREATE TABLE IF NOT EXISTS government_jobs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                job_title VARCHAR(255) NOT NULL,
                department VARCHAR(255) NOT NULL,
                location VARCHAR(255) NOT NULL,
                salary_range VARCHAR(255),
                qualification TEXT,
                experience_required VARCHAR(255),
                last_date_to_apply DATE NOT NULL,
                job_description TEXT,
                total_vacancies INT,
                application_fee DECIMAL(10,2),
                exam_date DATE,
                age_limit INT,
                caste_category VARCHAR(50),
                gender VARCHAR(50),
                religion VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        
        db.query(createGovernmentJobsTable, (err) => {
            if (err) {
                console.error("Error creating government_jobs table:", err);
            } else {
                console.log("Government jobs table created or already exists");
            }
        });
    }
});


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
app.post("/submit-form", upload.single("resume"), (req, res) => {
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

  // Insert data into applicant_details table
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
    skills, // Store as a JSON string or plain string
    currentRole,
    education,
    graduationYear,
    resume,
  ];

  db.query(query, values, (err, result) => {
    if (err) {
      console.error("Error inserting data into database:", err);
      return res.status(500).json({ message: "Failed to submit form." });
    }
    res.status(200).json({ message: "Form submitted successfully!" });
  });
});


app.post("/submit-recruiter-form", upload.none(), (req, res) => {
    const {
        recruiterName,
        email,
        password,
        confirmPassword,
        phoneNumber,
        companyName,
        position,
    } = req.body;

    // Check if passwords match
    if (password !== confirmPassword) {
        return res.status(400).json({ error: "Passwords do not match" });
    }

    const sql = `
        INSERT INTO recruiter_details 
        (recruiterName, email, password, phoneNumber, companyName, position)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            recruiterName,
            email,
            password, // Storing plain text password
            phoneNumber,
            companyName,
            position,
        ],
        (err, result) => {
            if (err) {
                console.error("Error inserting data:", err.message);
                return res.status(500).json({ error: "Failed to submit form", details: err.message });
            }

            return res.status(200).json({ message: "Form submitted successfully!" });
        }
    );
});

app.post("/api/job-details", (req, res) => {
    const {
      jobName,
      companyName,
      expectedSalary,
      experience,
      skills,
      otherSkills,
      recruiterEmail,
      jobLocation,
      officeLocation,
      jobMode,
    } = req.body;
  
    const sql = `
      INSERT INTO job_details (
        job_name, company_name, expected_salary, experience, skills, other_skills,
        recruiter_email, job_location, office_location, job_mode
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  
    db.query(
      sql,
      [
        jobName,
        companyName,
        expectedSalary,
        experience,
        JSON.stringify(skills),
        otherSkills,
        recruiterEmail,
        jobLocation,
        officeLocation || null,
        jobMode,
      ],
      (err, result) => {
        if (err) {
          console.error(err);
          res.status(500).json({ error: "Database error" });
        } else {
          res.status(200).json({ message: "Job details saved successfully" });
        }
      }
    );
  });

  app.get("/api/jobs", (req, res) => {
    const sql = "SELECT * FROM job_details";
  
    db.query(sql, (err, results) => {
      if (err) {
        console.error("Error fetching job details:", err);
        return res.status(500).json({ error: "Failed to fetch jobs" });
      }
  
      return res.status(200).json(results);
    });
  });

// Login Route
app.post("/login", (req, res) => {
  const { email, password, role } = req.body;

  if (!role || !['applicant', 'recruiter'].includes(role)) {
      return res.status(400).json({ error: "Invalid role. Must be 'applicant' or 'recruiter'." });
  }

  const table = role === "applicant" ? "applicant_details" : "recruiter_details";
  const sql = `SELECT * FROM ${table} WHERE email = ?`;

  db.query(sql, [email], (err, results) => {
      if (err) {
          console.error(`Error fetching user from ${table}:`, err);
          return res.status(500).json({ error: "Internal server error" });
      }

      if (results.length > 0) {
          const user = results[0];

          // Compare password
          if (password === user.password) {
              return res.status(200).json({
                  message: "Login successful",
                  user, // Send user data (including email)
              });
          } else {
              return res.status(400).json({ error: "Incorrect password" });
          }
      }

      return res.status(400).json({ error: `No user found with role '${role}' and provided email.` });
  });
});

app.get("/api/job-details", (req, res) => {
  const recruiterEmail = req.query.recruiterEmail; // Get the recruiter email from query params

  if (!recruiterEmail) {
    return res.status(400).json({ error: "Recruiter email is missing" });
  }

  console.log("Fetching jobs for recruiter:", recruiterEmail); // Log the received email

  const sql = "SELECT * FROM job_details WHERE recruiter_email = ?"; // Query to filter by recruiter_email
  
  db.query(sql, [recruiterEmail], (err, results) => {
    if (err) {
      console.error("Error fetching job details:", err);
      return res.status(500).json({ error: "Failed to fetch jobs" });
    }
    return res.status(200).json(results); // Return filtered jobs
  });
});
app.get("/api/applicant-details", (req, res) => {
  console.log("Received request to fetch profile data...");

  const email = req.query.email;
  if (!email) {
    console.log("No email provided in query parameter");
    return res.status(400).json({ error: "Email is required to fetch profile data." });
  }

  const sql = "SELECT * FROM applicant_details WHERE email = ?";
  db.query(sql, [email], (err, results) => {
    if (err) {
      console.error("Error fetching applicant profile data:", err);
      return res.status(500).json({ error: "Failed to fetch profile data" });
    }

    console.log("Fetched results from database:", results);

    if (results.length > 0) {
      console.log("Profile found, returning data...");
      return res.status(200).json(results[0]);
    }

    console.log("No profile found for the provided email");
    return res.status(404).json({ error: "Applicant not found" });
  });
});
// API endpoint to get registered applicants
app.get('/api/applicants', (req, res) => {
  const query = 'SELECT id, first_name, last_name, email, phone_number,password, skills, current_role, education, graduation_year, resume_path FROM applicant_details';
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching applicants:', err.message);
      return res.status(500).json({ error: 'Failed to fetch applicants' });
    }
    res.json(results);
  });
});
// API endpoint to update an applicant
app.put('/api/applicants/:id', (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, email, phone_number,password } = req.body;

  // Query to update the applicant details based on ID
  const query = `
    UPDATE applicant_details
    SET first_name = ?, last_name = ?, email = ?, phone_number = ?, password=?
    WHERE id = ?
  `;

  db.query(query, [first_name, last_name, email, phone_number,password, id], (err, result) => {
    if (err) {
      console.error('Error updating applicant:', err.message);
      return res.status(500).json({ error: 'Failed to update applicant' });
    }

    if (result.affectedRows > 0) {
      res.status(200).json({ message: 'Applicant updated successfully' });
    } else {
      res.status(404).json({ error: 'Applicant not found' });
    }
  });
});
// API endpoint to delete an applicant
app.delete('/api/applicants/:id', (req, res) => {
  const { id } = req.params;

  // Query to delete the applicant by ID
  const query = 'DELETE FROM applicant_details WHERE id = ?';

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting applicant:', err.message);
      return res.status(500).json({ error: 'Failed to delete applicant' });
    }

    if (result.affectedRows > 0) {
      res.status(200).json({ message: 'Applicant deleted successfully' });
    } else {
      res.status(404).json({ error: 'Applicant not found' });
    }
  });
});

// Fetch recruiters
app.get('/api/recruiters', (req, res) => {
  db.query('SELECT id, recruiterName, email, phoneNumber,password FROM recruiter_details', (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to fetch recruiters' });
    }
    res.json(results);
  });
});
// API endpoint to update a recruiter
app.put('/api/recruiters/:id', (req, res) => {
  const { id } = req.params;
  const { recruiterName, email, phoneNumber, password } = req.body;

  // Query to update recruiter details by ID
  const query = `
      UPDATE recruiter_details
      SET recruiterName = ?, email = ?, phoneNumber = ?, password = ?
      WHERE id = ?
  `;

  db.query(query, [recruiterName, email, phoneNumber, password, id], (err, result) => {
      if (err) {
          console.error('Error updating recruiter:', err.message);
          return res.status(500).json({ error: 'Failed to update recruiter' });
      }

      if (result.affectedRows > 0) {
          res.status(200).json({ message: 'Recruiter updated successfully' });
      } else {
          res.status(404).json({ error: 'Recruiter not found' });
      }
  });
});

// API endpoint to delete a recruiter
app.delete('/api/recruiters/:id', (req, res) => {
  const { id } = req.params;

  // Query to delete a recruiter by ID
  const query = 'DELETE FROM recruiter_details WHERE id = ?';

  db.query(query, [id], (err, result) => {
      if (err) {
          console.error('Error deleting recruiter:', err.message);
          return res.status(500).json({ error: 'Failed to delete recruiter' });
      }

      if (result.affectedRows > 0) {
          res.status(200).json({ message: 'Recruiter deleted successfully' });
      } else {
          res.status(404).json({ error: 'Recruiter not found' });
      }
  });
});
// Update Job Details
app.put("/api/job-details/:id", async (req, res) => {
  const jobId = req.params.id; // Job ID from the URL
  const {
    job_name,
    company_name,
    job_location,
    expected_salary,
    experience,
    skills,
  } = req.body; // Extract job details from the request body

  try {
    // SQL query to update job details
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

    // Execute the query
    await db.query(query, [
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
app.post("/api/apply", (req, res) => {
  const { applicantEmail, recruiterEmail, jobId } = req.body;

  if (!applicantEmail || !recruiterEmail || !jobId) {
    return res.status(400).json({ message: "Missing required fields." });
  }

  const appliedTime = new Date();

  const query =
    "INSERT INTO job_applications (applicant_email, recruiter_email, job_id, time_applied, status) VALUES (?, ?, ?, ?, 0)";
  db.query(
    query,
    [applicantEmail, recruiterEmail, jobId, appliedTime],
    (err, results) => {
      if (err) {
        console.error("SQL Error:", err); // Log the SQL error for debugging
        return res.status(500).json({ message: "Failed to apply for the job." });
      }
      res.status(200).json({ message: "Applied successfully!" });
    }
  );
});
app.post("/check-user-type", (req, res) => {
  const { email } = req.body;

  const query = `
    SELECT ja.job_id, ja.applicant_email, ja.recruiter_email, jd.job_name, ad.first_name, ad.last_name
    FROM job_applications ja
    JOIN job_details jd ON ja.job_id = jd.id
    LEFT JOIN applicant_details ad ON ja.applicant_email = ad.email
    WHERE ja.applicant_email = ? OR ja.recruiter_email = ?
  `;

  db.query(query, [email, email], (err, result) => {
    if (err) {
      console.error("Error querying the database:", err);
      return res.status(500).json({ error: "Database query error." });
    }

    if (result.length > 0) {
      if (result[0].recruiter_email === email) {
        // If the email matches the recruiter_email, return the applications
        const applications = result.map((application) => ({
          job_id: application.job_id,
          applicant_email: application.applicant_email,
          first_name: application.first_name, // Include first name
          last_name: application.last_name,   // Include last name
          job_name: application.job_name,     // Include job name
        }));
        return res.json({ userType: "recruiter", applications });
      }

      if (result[0].applicant_email === email) {
        return res.json({ userType: "applicant" });
      }
    }

    return res.status(404).json({ error: "User type not found." });
  });
});

app.post("/get-applicant-details", (req, res) => {
  const { applicantEmail } = req.body;

  const query = `
    SELECT id, first_name, last_name, email, phone_number, password, skills, current_role, education, graduation_year, resume_path
    FROM applicant_details
    WHERE email = ?
  `;

  db.query(query, [applicantEmail], (err, result) => {
    if (err) {
      console.error("Error querying the database:", err);
      return res.status(500).json({ error: "Database query error." });
    }

    if (result.length > 0) {
      // Assuming the 'resume_path' field stores the relative file path (e.g., "john_doe_resume.pdf")
      const applicant = result[0];

      // Prepend the correct path to the resume
      const resumePath = `Backend/uploads/${applicant.resume_path}`;  // Change this according to your file path setup
      applicant.resume_path = resumePath;

      return res.json(applicant);
    } else {
      return res.status(404).json({ error: "Applicant not found." });
    }
  });
});


app.post("/get-applicant-applications", (req, res) => {
  const { email } = req.body;

  const query = `
    SELECT ja.id, ja.recruiter_email, ja.time_applied, ja.status, jd.job_name
    FROM job_applications ja
    JOIN job_details jd ON ja.job_id = jd.id
    WHERE ja.applicant_email = ?
  `;

  db.query(query, [email], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ applications: results });
  });
});
app.post("/withdraw-application", (req, res) => {
  const { applicationId } = req.body;

  const query = "DELETE FROM job_applications WHERE id = ?";
  
  db.query(query, [applicationId], (err, result) => {
    if (err) {
      return res.status(500).json({ error: "Database error while withdrawing application." });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Application not found." });
    }
    res.json({ message: "Application withdrawn successfully." });
  });
});
app.post("/accept-application", async (req, res) => {
  const { job_id, applicant_email } = req.body;
  console.log("Accepting application for job ID:", job_id, "and applicant email:", applicant_email);
  
  if (!job_id || !applicant_email) {
      return res.status(400).json({ error: "Missing job ID or applicant email." });
  }

  try {
      const query = `UPDATE job_applications SET status = 1 WHERE job_id = ? AND applicant_email = ?`;
      const [result] = await db.execute(query, [job_id, applicant_email]);

      if (result.affectedRows > 0) {
          return res.json({ success: true, message: "Application accepted successfully." });
      } else {
          return res.status(404).json({ error: "Application not found." });
      }
  } catch (error) {
      console.error("Error accepting application:", error);
      return res.status(500).json({ error: "Internal server error." });
  }
});

app.post("/api/update_recruiter", (req, res) => {
  const { recruiterName, email, password, phoneNumber, companyName, position } = req.body;
  const sql = "UPDATE recruiter_details SET recruiterName=?, password=?, phoneNumber=?, companyName=?, position=? WHERE email=?";
  
  db.query(sql, [recruiterName, password, phoneNumber, companyName, position, email], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Recruiter details updated successfully!" });
  });
});

// Government Jobs API Endpoints
app.get("/api/government-jobs", (req, res) => {
    console.log("Fetching government jobs...");
    
    const sql = "SELECT * FROM government_jobs ORDER BY last_date_to_apply DESC";
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error("Error fetching government jobs:", err);
            return res.status(500).json({ 
                error: "Failed to fetch government jobs",
                details: err.message 
            });
        }
        
        console.log(`Successfully fetched ${results.length} government jobs`);
        res.status(200).json(results);
    });
});

app.post("/api/government-jobs", (req, res) => {
    console.log("Received request to post government job:", req.body);
    
    // Validate request body
    if (!req.body) {
        return res.status(400).json({
            error: "Request body is missing",
            details: "No data was sent in the request"
        });
    }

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
    const requiredFields = {
        job_title: "Job Title",
        department: "Department",
        location: "Location",
        last_date_to_apply: "Last Date to Apply"
    };

    const missingFields = Object.entries(requiredFields)
        .filter(([key]) => !req.body[key])
        .map(([_, label]) => label);

    if (missingFields.length > 0) {
        return res.status(400).json({
            error: "Missing required fields",
            details: `The following fields are required: ${missingFields.join(", ")}`
        });
    }

    // Validate date formats
    if (last_date_to_apply && !isValidDate(last_date_to_apply)) {
        return res.status(400).json({
            error: "Invalid date format",
            details: "Last date to apply must be a valid date in YYYY-MM-DD format"
        });
    }

    if (exam_date && !isValidDate(exam_date)) {
        return res.status(400).json({
            error: "Invalid date format",
            details: "Exam date must be a valid date in YYYY-MM-DD format"
        });
    }

    // Validate numeric fields
    if (total_vacancies && isNaN(Number(total_vacancies))) {
        return res.status(400).json({
            error: "Invalid numeric value",
            details: "Total vacancies must be a number"
        });
    }

    if (application_fee && isNaN(Number(application_fee))) {
        return res.status(400).json({
            error: "Invalid numeric value",
            details: "Application fee must be a number"
        });
    }

    if (age_limit && isNaN(Number(age_limit))) {
        return res.status(400).json({
            error: "Invalid numeric value",
            details: "Age limit must be a number"
        });
    }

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

    console.log("Executing SQL query with values:", values);

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ 
                error: "Failed to post government job",
                details: err.message,
                sqlError: err.sqlMessage
            });
        }
        
        console.log("Successfully posted government job with ID:", result.insertId);
        res.status(201).json({ 
            message: "Government job posted successfully",
            jobId: result.insertId 
        });
    });
});

// Helper function to validate date format
function isValidDate(dateString) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) return false;
    
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
}

// Start Server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
