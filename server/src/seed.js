require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/mongo');
const Application = require('./models/Application');

function monthsAgo(offset, day = 12) {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() - offset);
  date.setDate(Math.min(day, 28));
  return date;
}

const sampleApplications = [
  {
    company: 'Stripe',
    role: 'Software Engineer Intern',
    location: 'Bengaluru / Hybrid',
    salary: 78000,
    applicationDate: monthsAgo(0, 14),
    jobLink: 'https://stripe.com/jobs',
    status: 'Interview',
    notes: 'Completed online assessment; technical round scheduled next week. Review REST API design and Node event loop.'
  },
  {
    company: 'Razorpay',
    role: 'Full Stack Developer Intern',
    location: 'Bengaluru',
    salary: 65000,
    applicationDate: monthsAgo(0, 8),
    jobLink: 'https://razorpay.com/jobs',
    status: 'Selected',
    notes: 'Offer received after system design & React live coding round. Follow up on onboarding timeline.'
  },
  {
    company: 'Atlassian',
    role: 'Frontend Developer (React)',
    location: 'Remote',
    salary: 85000,
    applicationDate: monthsAgo(0, 3),
    jobLink: 'https://www.atlassian.com/company/careers',
    status: 'Applied',
    notes: 'Applied with updated MERN portfolio and GitHub links.'
  },
  {
    company: 'Postman',
    role: 'Backend Developer Intern',
    location: 'Bengaluru / Remote',
    salary: 72000,
    applicationDate: monthsAgo(1, 21),
    jobLink: 'https://www.postman.com/company/careers',
    status: 'Interview',
    notes: 'Recruiter call went well. Prepare Express middleware and MongoDB indexing examples.'
  },
  {
    company: 'Swiggy',
    role: 'MERN Stack Developer',
    location: 'Pune / Hybrid',
    salary: 58000,
    applicationDate: monthsAgo(1, 11),
    jobLink: 'https://careers.swiggy.com',
    status: 'Applied',
    notes: 'Referred by a college senior working on the partner dashboard team.'
  },
  {
    company: 'Vercel',
    role: 'Junior Product Engineer',
    location: 'Remote',
    salary: 92000,
    applicationDate: monthsAgo(1, 4),
    jobLink: 'https://vercel.com/careers',
    status: 'Rejected',
    notes: 'Feedback: strong frontend project quality, looking for more Next.js production experience.'
  },
  {
    company: 'Freshworks',
    role: 'Software Developer Intern',
    location: 'Chennai / Hybrid',
    salary: 54000,
    applicationDate: monthsAgo(2, 19),
    jobLink: 'https://www.freshworks.com/company/careers',
    status: 'Interview',
    notes: 'Completed DSA round (2/2 solved). Waiting for hiring manager discussion.'
  },
  {
    company: 'BrowserStack',
    role: 'Full Stack Engineer',
    location: 'Mumbai',
    salary: 70000,
    applicationDate: monthsAgo(2, 9),
    jobLink: 'https://www.browserstack.com/careers',
    status: 'Selected',
    notes: 'Strong match on React state management and API testing.'
  },
  {
    company: 'Zomato',
    role: 'Node.js Developer Intern',
    location: 'Gurugram',
    salary: 52000,
    applicationDate: monthsAgo(3, 18),
    jobLink: 'https://www.zomato.com/careers',
    status: 'Rejected',
    notes: 'Position filled internally before final round.'
  },
  {
    company: 'GitHub',
    role: 'Engineering Intern',
    location: 'Remote',
    salary: 96000,
    applicationDate: monthsAgo(3, 7),
    jobLink: 'https://github.com/about/careers',
    status: 'Applied',
    notes: 'Highlighted open-source contributions and automated API tests.'
  },
  {
    company: 'Hasura',
    role: 'Full Stack Developer Intern',
    location: 'Remote',
    salary: 68000,
    applicationDate: monthsAgo(4, 15),
    jobLink: 'https://hasura.io/careers',
    status: 'Interview',
    notes: 'Build-and-explain take-home API task submitted.'
  },
  {
    company: 'CRED',
    role: 'Web Developer Intern',
    location: 'Bengaluru',
    salary: 75000,
    applicationDate: monthsAgo(5, 10),
    jobLink: 'https://careers.cred.club',
    status: 'Rejected',
    notes: 'Good UI review; revisit CSS animation performance before reapplying.'
  }
];

async function seed() {
  try {
    await connectDB();
    const shouldReset = process.argv.includes('--reset');

    if (shouldReset) {
      await Application.deleteMany({});
      console.log('Cleared existing applications.');
    } else {
      const existing = await Application.countDocuments({});
      if (existing > 0) {
        console.log(
          `Database already contains ${existing} application(s). Run with --reset to replace with sample data.`
        );
        return;
      }
    }

    const inserted = await Application.insertMany(sampleApplications);
    console.log(`Seeded ${inserted.length} sample job applications.`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
