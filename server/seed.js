// server/seed.js
const mongoose = require('mongoose');
require('dotenv').config();
const connectDB = require('./config/db');

const seedDatabase = async () => {
  try {
    await connectDB();
    
    // Clear existing data (optional)
    await mongoose.connection.db.dropDatabase();
    console.log('✅ Database cleared');
    
    // Get the database instance
    const db = mongoose.connection.db;
    
    // Helper function to create ObjectId
    const ObjectId = mongoose.Types.ObjectId;
    
    // Helper function to create ISODate
    const ISODate = (dateString) => new Date(dateString);
    
    // Insert Categories
    const categories = await db.collection('categories').insertMany([
      {
        _id: new ObjectId("507f1f77bcf86cd799439021"),
        name: "Information Technology",
        description: "IT and software development jobs",
        icon: "bi-laptop",
        jobCount: 45,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439022"),
        name: "Marketing",
        description: "Digital marketing, SEO, and advertising roles",
        icon: "bi-megaphone",
        jobCount: 28,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439023"),
        name: "Finance",
        description: "Banking, accounting, and financial services",
        icon: "bi-cash-coin",
        jobCount: 32,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439024"),
        name: "Healthcare",
        description: "Medical, nursing, and healthcare services",
        icon: "bi-heart-pulse",
        jobCount: 56,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439025"),
        name: "Education",
        description: "Teaching, training, and educational services",
        icon: "bi-mortarboard",
        jobCount: 24,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439026"),
        name: "Sales",
        description: "Sales, business development, and account management",
        icon: "bi-graph-up",
        jobCount: 38,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439027"),
        name: "Engineering",
        description: "Mechanical, civil, and electrical engineering",
        icon: "bi-gear",
        jobCount: 41,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      }
    ]);
    console.log(`✅ Inserted ${categories.insertedCount} categories`);
    
    // Insert Companies
    const companies = await db.collection('companies').insertMany([
      {
        _id: new ObjectId("507f1f77bcf86cd799439031"),
        name: "Tech Innovations Inc.",
        description: "A leading technology company specializing in software solutions",
        logo: "/uploads/companies/tech_innovations.png",
        website: "https://techinnovations.com",
        email: "careers@techinnovations.com",
        phone: "+1 (555) 123-4567",
        address: {
          street: "123 Tech Street",
          city: "San Francisco",
          state: "CA",
          zipCode: "94105",
          country: "USA"
        },
        foundedYear: 2010,
        employees: 500,
        industry: "Information Technology",
        jobCount: 15,
        isVerified: true,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439032"),
        name: "Digital Marketing Pro",
        description: "Award-winning digital marketing agency",
        logo: "/uploads/companies/digital_marketing.png",
        website: "https://digitalmarketingpro.com",
        email: "hr@digitalmarketingpro.com",
        phone: "+1 (555) 987-6543",
        address: {
          street: "456 Marketing Ave",
          city: "New York",
          state: "NY",
          zipCode: "10001",
          country: "USA"
        },
        foundedYear: 2015,
        employees: 150,
        industry: "Marketing",
        jobCount: 8,
        isVerified: true,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439033"),
        name: "Global Finance Solutions",
        description: "International financial services provider",
        logo: "/uploads/companies/global_finance.png",
        website: "https://globalfinance.com",
        email: "recruitment@globalfinance.com",
        phone: "+44 20 7123 4567",
        address: {
          street: "789 Finance Road",
          city: "London",
          state: "",
          zipCode: "EC2N 1HN",
          country: "UK"
        },
        foundedYear: 2005,
        employees: 2000,
        industry: "Finance",
        jobCount: 25,
        isVerified: true,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439034"),
        name: "HealthCare Plus",
        description: "Leading healthcare service provider",
        logo: "/uploads/companies/healthcare_plus.png",
        website: "https://healthcareplus.com",
        email: "jobs@healthcareplus.com",
        phone: "+1 (555) 456-7890",
        address: {
          street: "101 Health Blvd",
          city: "Chicago",
          state: "IL",
          zipCode: "60601",
          country: "USA"
        },
        foundedYear: 1998,
        employees: 3000,
        industry: "Healthcare",
        jobCount: 42,
        isVerified: true,
        createdAt: ISODate("2024-01-01T00:00:00Z"),
        updatedAt: ISODate("2024-01-01T00:00:00Z")
      }
    ]);
    console.log(`✅ Inserted ${companies.insertedCount} companies`);
    
    // Insert Jobs
    const jobs = await db.collection('jobs').insertMany([
      {
        _id: new ObjectId("507f1f77bcf86cd799439013"),
        title: "Senior Frontend Developer",
        company: "Tech Innovations Inc.",
        companyId: new ObjectId("507f1f77bcf86cd799439031"),
        location: "San Francisco, CA",
        type: "Full-time",
        salary: {
          min: 120000,
          max: 180000,
          currency: "USD"
        },
        description: "We are looking for an experienced Frontend Developer to join our team. You will be responsible for building and maintaining our web applications using React and modern frontend technologies.",
        requirements: [
          "5+ years of experience with React",
          "Strong knowledge of JavaScript/TypeScript",
          "Experience with Redux or similar state management",
          "Understanding of RESTful APIs",
          "Familiarity with testing frameworks (Jest, React Testing Library)"
        ],
        responsibilities: [
          "Develop new user-facing features",
          "Build reusable components and frontend libraries",
          "Optimize applications for maximum performance",
          "Collaborate with backend developers and designers",
          "Write clean, maintainable code"
        ],
        benefits: [
          "Health insurance",
          "401(k) matching",
          "Remote work options",
          "Annual bonus",
          "Professional development budget"
        ],
        skills: ["React", "JavaScript", "TypeScript", "Redux", "HTML5", "CSS3", "Jest"],
        postedBy: new ObjectId("507f1f77bcf86cd799439016"),
        applicants: [
          {
            user: new ObjectId("507f1f77bcf86cd799439015"),
            appliedDate: ISODate("2024-01-15T10:30:00Z"),
            status: "pending",
            resume: {
              filename: "john_resume.pdf",
              path: "/uploads/resumes/john_resume.pdf"
            }
          },
          {
            user: new ObjectId("507f1f77bcf86cd799439017"),
            appliedDate: ISODate("2024-01-05T11:20:00Z"),
            status: "accepted",
            resume: {
              filename: "sarah_resume.docx",
              path: "/uploads/resumes/sarah_resume.docx"
            }
          }
        ],
        status: "active",
        experienceLevel: "Senior",
        category: "Information Technology",
        categoryId: new ObjectId("507f1f77bcf86cd799439021"),
        deadline: ISODate("2024-02-15T23:59:59Z"),
        views: 245,
        createdAt: ISODate("2024-01-01T09:00:00Z"),
        updatedAt: ISODate("2024-01-16T14:20:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439014"),
        title: "Backend Node.js Developer",
        company: "Tech Innovations Inc.",
        companyId: new ObjectId("507f1f77bcf86cd799439031"),
        location: "Remote",
        type: "Remote",
        salary: {
          min: 100000,
          max: 150000,
          currency: "USD"
        },
        description: "Join our backend team to build scalable microservices and APIs. We're looking for developers passionate about creating robust backend systems.",
        requirements: [
          "3+ years of Node.js experience",
          "Experience with Express.js or Nest.js",
          "Knowledge of MongoDB and PostgreSQL",
          "Understanding of Docker and Kubernetes",
          "Experience with message queues (RabbitMQ, Kafka)"
        ],
        responsibilities: [
          "Design and develop RESTful APIs",
          "Implement database schemas and queries",
          "Optimize application performance",
          "Write unit and integration tests",
          "Deploy and monitor applications"
        ],
        benefits: [
          "Fully remote work",
          "Flexible hours",
          "Stock options",
          "Unlimited PTO",
          "Home office stipend"
        ],
        skills: ["Node.js", "Express", "MongoDB", "PostgreSQL", "Docker", "Redis", "REST APIs"],
        postedBy: new ObjectId("507f1f77bcf86cd799439016"),
        applicants: [
          {
            user: new ObjectId("507f1f77bcf86cd799439015"),
            appliedDate: ISODate("2024-01-10T14:45:00Z"),
            status: "reviewed",
            resume: {
              filename: "john_backend_resume.pdf",
              path: "/uploads/resumes/john_backend_resume.pdf"
            }
          }
        ],
        status: "active",
        experienceLevel: "Mid",
        category: "Information Technology",
        categoryId: new ObjectId("507f1f77bcf86cd799439021"),
        deadline: ISODate("2024-02-28T23:59:59Z"),
        views: 189,
        createdAt: ISODate("2024-01-05T10:00:00Z"),
        updatedAt: ISODate("2024-01-12T09:30:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439019"),
        title: "Digital Marketing Manager",
        company: "Digital Marketing Pro",
        companyId: new ObjectId("507f1f77bcf86cd799439032"),
        location: "New York, NY",
        type: "Full-time",
        salary: {
          min: 80000,
          max: 120000,
          currency: "USD"
        },
        description: "We're seeking a Digital Marketing Manager to lead our marketing campaigns and drive customer acquisition through various digital channels.",
        requirements: [
          "Bachelor's degree in Marketing or related field",
          "5+ years of digital marketing experience",
          "Proven track record with SEO and SEM",
          "Experience with marketing automation tools",
          "Strong analytical skills"
        ],
        responsibilities: [
          "Develop and execute digital marketing strategies",
          "Manage SEO, PPC, and social media campaigns",
          "Analyze campaign performance and optimize ROI",
          "Lead a team of marketing specialists",
          "Collaborate with sales and product teams"
        ],
        benefits: [
          "Health and dental insurance",
          "Performance bonuses",
          "Professional development",
          "Commuter benefits",
          "Gym membership"
        ],
        skills: ["SEO", "SEM", "Social Media Marketing", "Google Analytics", "Content Marketing", "Email Marketing"],
        postedBy: new ObjectId("507f1f77bcf86cd799439016"),
        applicants: [],
        status: "active",
        experienceLevel: "Senior",
        category: "Marketing",
        categoryId: new ObjectId("507f1f77bcf86cd799439022"),
        deadline: ISODate("2024-01-31T23:59:59Z"),
        views: 124,
        createdAt: ISODate("2024-01-10T14:30:00Z"),
        updatedAt: ISODate("2024-01-10T14:30:00Z")
      }
    ]);
    console.log(`✅ Inserted ${jobs.insertedCount} jobs`);
    
    // Insert Applications
    const applications = await db.collection('applications').insertMany([
      {
        _id: new ObjectId("507f1f77bcf86cd799439011"),
        job: new ObjectId("507f1f77bcf86cd799439013"),
        user: new ObjectId("507f1f77bcf86cd799439015"),
        status: "pending",
        appliedDate: ISODate("2024-01-15T10:30:00Z"),
        coverLetter: "I am very interested in this position as a Frontend Developer. I have 3 years of experience with React and Vue.js.",
        resume: {
          filename: "john_resume.pdf",
          path: "/uploads/resumes/john_resume.pdf",
          uploadedAt: ISODate("2024-01-10T09:15:00Z"),
          originalName: "John_Doe_Resume.pdf",
          size: 1024000,
          mimetype: "application/pdf"
        },
        timeline: [
          {
            action: "applied",
            date: ISODate("2024-01-15T10:30:00Z"),
            notes: "Application submitted successfully",
            performedBy: new ObjectId("507f1f77bcf86cd799439015")
          },
          {
            action: "viewed",
            date: ISODate("2024-01-16T14:20:00Z"),
            notes: "Application reviewed by HR",
            performedBy: new ObjectId("507f1f77bcf86cd799439016")
          }
        ],
        rating: 4,
        createdAt: ISODate("2024-01-15T10:30:00Z"),
        updatedAt: ISODate("2024-01-16T14:20:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439012"),
        job: new ObjectId("507f1f77bcf86cd799439014"),
        user: new ObjectId("507f1f77bcf86cd799439015"),
        status: "reviewed",
        appliedDate: ISODate("2024-01-10T14:45:00Z"),
        coverLetter: "As a Senior Backend Developer with 5+ years of Node.js experience, I believe I'm the perfect fit for this role.",
        resume: {
          filename: "john_backend_resume.pdf",
          path: "/uploads/resumes/john_backend_resume.pdf",
          uploadedAt: ISODate("2024-01-08T11:20:00Z"),
          originalName: "John_Backend_Resume.pdf",
          size: 1520000,
          mimetype: "application/pdf"
        },
        timeline: [
          {
            action: "applied",
            date: ISODate("2024-01-10T14:45:00Z"),
            notes: "Application submitted",
            performedBy: new ObjectId("507f1f77bcf86cd799439015")
          },
          {
            action: "shortlisted",
            date: ISODate("2024-01-12T09:30:00Z"),
            notes: "Candidate shortlisted for technical round",
            performedBy: new ObjectId("507f1f77bcf86cd799439016")
          }
        ],
        feedback: "Strong backend experience, good understanding of microservices",
        createdAt: ISODate("2024-01-10T14:45:00Z"),
        updatedAt: ISODate("2024-01-12T09:30:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439018"),
        job: new ObjectId("507f1f77bcf86cd799439013"),
        user: new ObjectId("507f1f77bcf86cd799439017"),
        status: "accepted",
        appliedDate: ISODate("2024-01-05T11:20:00Z"),
        coverLetter: "I have extensive experience in frontend development with React and TypeScript. My portfolio includes several large-scale applications.",
        resume: {
          filename: "sarah_resume.docx",
          path: "/uploads/resumes/sarah_resume.docx",
          uploadedAt: ISODate("2024-01-01T10:00:00Z"),
          originalName: "Sarah_Smith_Resume.docx",
          size: 850000,
          mimetype: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        },
        timeline: [
          {
            action: "applied",
            date: ISODate("2024-01-05T11:20:00Z"),
            notes: "Application submitted",
            performedBy: new ObjectId("507f1f77bcf86cd799439017")
          },
          {
            action: "interviewed",
            date: ISODate("2024-01-08T15:00:00Z"),
            notes: "Technical interview completed",
            performedBy: new ObjectId("507f1f77bcf86cd799439016")
          },
          {
            action: "accepted",
            date: ISODate("2024-01-10T10:00:00Z"),
            notes: "Offer extended and accepted",
            performedBy: new ObjectId("507f1f77bcf86cd799439016")
          }
        ],
        rating: 5,
        feedback: "Excellent frontend skills, great communication, perfect cultural fit",
        createdAt: ISODate("2024-01-05T11:20:00Z"),
        updatedAt: ISODate("2024-01-10T10:00:00Z")
      }
    ]);
    console.log(`✅ Inserted ${applications.insertedCount} applications`);
    
    // Insert Notifications
    const notifications = await db.collection('notifications').insertMany([
      {
        _id: new ObjectId("507f1f77bcf86cd799439041"),
        userId: new ObjectId("507f1f77bcf86cd799439015"),
        type: "application_status",
        title: "Application Status Update",
        message: "Your application for 'Senior Frontend Developer' has been viewed by the recruiter",
        data: {
          jobId: new ObjectId("507f1f77bcf86cd799439013"),
          applicationId: new ObjectId("507f1f77bcf86cd799439011")
        },
        isRead: false,
        priority: "medium",
        createdAt: ISODate("2024-01-16T14:20:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439042"),
        userId: new ObjectId("507f1f77bcf86cd799439015"),
        type: "job_match",
        title: "New Job Match Found",
        message: "We found a new 'Backend Developer' position that matches your skills",
        data: {
          jobId: new ObjectId("507f1f77bcf86cd799439014"),
          matchScore: 85
        },
        isRead: true,
        priority: "low",
        createdAt: ISODate("2024-01-09T11:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439043"),
        userId: new ObjectId("507f1f77bcf86cd799439017"),
        type: "application_status",
        title: "Congratulations!",
        message: "Your application for 'Senior Frontend Developer' has been accepted!",
        data: {
          jobId: new ObjectId("507f1f77bcf86cd799439013"),
          applicationId: new ObjectId("507f1f77bcf86cd799439018")
        },
        isRead: true,
        priority: "high",
        createdAt: ISODate("2024-01-10T10:00:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439044"),
        userId: new ObjectId("507f1f77bcf86cd799439016"),
        type: "alert",
        title: "New Application Received",
        message: "John Doe has applied for the 'Senior Frontend Developer' position",
        data: {
          jobId: new ObjectId("507f1f77bcf86cd799439013"),
          applicationId: new ObjectId("507f1f77bcf86cd799439011"),
          userId: new ObjectId("507f1f77bcf86cd799439015")
        },
        isRead: false,
        priority: "medium",
        createdAt: ISODate("2024-01-15T10:30:00Z")
      }
    ]);
    console.log(`✅ Inserted ${notifications.insertedCount} notifications`);
    
    // Insert Sessions
    const sessions = await db.collection('sessions').insertMany([
      {
        _id: new ObjectId("507f1f77bcf86cd799439051"),
        sessionId: "a1b2c3d4e5f678901234567890123456",
        userId: new ObjectId("507f1f77bcf86cd799439015"),
        deviceInfo: {
          browser: "Chrome",
          version: "120.0.0.0",
          os: "Windows 11",
          platform: "Desktop",
          ipAddress: "192.168.1.100",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        },
        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        lastActive: ISODate("2024-01-16T15:30:00Z"),
        expiresAt: ISODate("2024-01-23T15:30:00Z"),
        isActive: true,
        createdAt: ISODate("2024-01-15T10:30:00Z"),
        updatedAt: ISODate("2024-01-16T15:30:00Z")
      },
      {
        _id: new ObjectId("507f1f77bcf86cd799439052"),
        sessionId: "b2c3d4e5f678901234567890123456a1",
        userId: new ObjectId("507f1f77bcf86cd799439017"),
        deviceInfo: {
          browser: "Safari",
          version: "17.0",
          os: "macOS Ventura",
          platform: "Desktop",
          ipAddress: "192.168.1.101",
          userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15"
        },
        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        lastActive: ISODate("2024-01-10T11:00:00Z"),
        expiresAt: ISODate("2024-01-17T11:00:00Z"),
        isActive: false,
        createdAt: ISODate("2024-01-05T11:20:00Z"),
        updatedAt: ISODate("2024-01-10T11:00:00Z")
      }
    ]);
    console.log(`✅ Inserted ${sessions.insertedCount} sessions`);
    
    console.log('🎉 Database seeding completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();