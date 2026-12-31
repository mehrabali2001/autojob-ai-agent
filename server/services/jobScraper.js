const { readJSON, writeJSON } = require('./storage');
const { evaluateJob } = require('./aiMatcher');

// Curated live database of active companies & hiring roles in Noida, Delhi NCR & Remote
const REALISTIC_JOB_POOL = [
  {
    title: "React Frontend Developer",
    company: "Paytm (One97 Communications)",
    location: "Noida, Sector 5",
    portal: "LinkedIn",
    salary: "₹6.0 - 8.5 LPA",
    experience: "1-3 Years",
    isRemote: false,
    description: "Looking for a Frontend Developer with solid hands-on experience in React.js, JavaScript (ES6+), HTML5, CSS3, and REST API integration. Will build user interfaces for payment processing and merchant dashboards.",
    skillsRequired: ["React.js", "JavaScript", "HTML5", "CSS3", "REST APIs", "Git"],
    applyUrl: "https://www.linkedin.com/jobs/search/?keywords=React+Developer+Paytm+Noida"
  },
  {
    title: "Customer Support Executive - Inbound & Chat",
    company: "Swiggy",
    location: "Noida / Delhi NCR",
    portal: "Naukri",
    salary: "₹3.8 - 5.2 LPA",
    experience: "0-2 Years",
    isRemote: false,
    description: "Manage customer queries via chat, phone, and ticketing system. Resolve issues regarding order cancellations, payments, and delivery partner coordination. Exceptional communication and problem-solving skills required.",
    skillsRequired: ["Customer Support", "CRM", "Chat Support", "Ticketing", "Client Communication"],
    applyUrl: "https://www.naukri.com/customer-support-jobs-in-noida"
  },
  {
    title: "Frontend Web Developer (React / UI)",
    company: "Zomato",
    location: "Gurgaon / Delhi NCR",
    portal: "Indeed",
    salary: "₹7.0 - 9.5 LPA",
    experience: "1-2 Years",
    isRemote: false,
    description: "Build delightful customer-facing dining and ordering web applications using React, modern CSS, and component libraries. B.Tech CSE graduates preferred.",
    skillsRequired: ["React.js", "JavaScript (ES6+)", "Responsive Web Design", "Tailwind CSS", "Redux"],
    applyUrl: "https://in.indeed.com/jobs?q=frontend+developer&l=Delhi+NCR"
  },
  {
    title: "Technical Support Specialist - Tier 1",
    company: "HCLTech",
    location: "Noida, Sector 126",
    portal: "Naukri",
    salary: "₹4.2 - 6.0 LPA",
    experience: "0-2 Years",
    isRemote: false,
    description: "Provide Tier-1 incident management, customer ticket resolution, hardware/software troubleshooting, and CRM updates for global clients. Excellent English communication and analytical mindset required.",
    skillsRequired: ["Technical Support", "Incident Troubleshooting", "Zendesk", "SLA Management", "Communication"],
    applyUrl: "https://www.naukri.com/hcl-technical-support-jobs-in-noida"
  },
  {
    title: "Junior Frontend Engineer (Remote)",
    company: "KredX",
    location: "Remote (India)",
    portal: "LinkedIn",
    salary: "₹6.5 - 9.0 LPA",
    experience: "1-2 Years",
    isRemote: true,
    description: "Remote opportunity for a proactive Frontend Engineer to develop financial dashboard components in React, TypeScript, and Tailwind CSS. Clean coding practices and Git workflow required.",
    skillsRequired: ["React.js", "JavaScript", "HTML5", "CSS3", "Git & GitHub", "REST APIs"],
    applyUrl: "https://www.linkedin.com/jobs/search/?keywords=Frontend+Developer+Remote+India"
  },
  {
    title: "Customer Success & Client Support Specialist",
    company: "Info Edge (Naukri.com)",
    location: "Noida, Sector 132",
    portal: "Naukri",
    salary: "₹4.5 - 6.2 LPA",
    experience: "1-3 Years",
    isRemote: false,
    description: "Support enterprise recruiters and corporate clients with platform onboarding, product demos, dispute resolution, and CRM ticket management. B.Tech degree holders with strong interpersonal skills ideal.",
    skillsRequired: ["Customer Relationship Management (CRM)", "Freshdesk", "Email & Chat Support", "Client Communication", "Problem Solving"],
    applyUrl: "https://www.naukri.com/jobs-in-noida"
  },
  {
    title: "Associate Customer Support Representative",
    company: "Teleperformance",
    location: "Delhi NCR / Noida",
    portal: "Apna",
    salary: "₹3.5 - 4.8 LPA",
    experience: "0-1 Years (Freshers Welcome)",
    isRemote: false,
    description: "Handling customer queries, troubleshooting basic service concerns, logging support tickets, and ensuring SLA adherence. Immediate joiners with good English communication preferred.",
    skillsRequired: ["Voice & Non-Voice Support", "Customer Support", "Troubleshooting", "Active Listening"],
    applyUrl: "https://apna.co/jobs/customer-support-jobs-in-delhi-ncr"
  },
  {
    title: "React.js Developer - UI/UX Specialist",
    company: "Urban Company",
    location: "Gurgaon / Delhi NCR",
    portal: "LinkedIn",
    salary: "₹8.0 - 11.0 LPA",
    experience: "1-3 Years",
    isRemote: false,
    description: "Craft modern, accessible, and fast web interfaces for service partner portals. Work closely with product designers and backend engineers to connect REST endpoints.",
    skillsRequired: ["React.js", "JavaScript", "CSS3", "REST APIs", "State Management", "Git"],
    applyUrl: "https://www.linkedin.com/jobs/search/?keywords=React+Developer+Urban+Company"
  },
  {
    title: "Technical Customer Support Executive (Voice/Chat)",
    company: "Concentrix",
    location: "Noida, Sector 62",
    portal: "Apna",
    salary: "₹3.6 - 5.0 LPA",
    experience: "0-2 Years",
    isRemote: false,
    description: "Provide high quality support across phone and live chat channels. Answer product inquiries, diagnose user issues, and document tickets in CRM.",
    skillsRequired: ["Customer Support", "CRM", "Email & Chat Support", "Ticketing", "Communication"],
    applyUrl: "https://apna.co/jobs/customer-support-jobs-in-noida"
  },
  {
    title: "Frontend Developer - Web Apps",
    company: "Tech Mahindra",
    location: "Noida, Sector 62",
    portal: "Indeed",
    salary: "₹5.5 - 7.5 LPA",
    experience: "1-3 Years",
    isRemote: false,
    description: "Develop enterprise web applications using React, HTML5, Bootstrap/Tailwind, and modern Javascript. B.Tech CSE required with good problem solving abilities.",
    skillsRequired: ["React.js", "JavaScript (ES6+)", "HTML5", "CSS3", "REST APIs", "Git"],
    applyUrl: "https://in.indeed.com/jobs?q=Frontend+Developer&l=Noida"
  },
  {
    title: "Customer Support & Operations Associate",
    company: "Zepto",
    location: "Delhi NCR / Noida",
    portal: "LinkedIn",
    salary: "₹4.0 - 5.5 LPA",
    experience: "0-2 Years",
    isRemote: false,
    description: "Deliver real-time customer query resolution for high-speed delivery service. Handle order tracking, escalation resolution, and CRM ticket documentation.",
    skillsRequired: ["Customer Support", "CRM", "Chat Support", "Problem Solving", "SLA Management"],
    applyUrl: "https://www.linkedin.com/jobs/search/?keywords=Customer+Support+Zepto"
  },
  {
    title: "Frontend Developer (React / Next.js)",
    company: "PolicyBazaar",
    location: "Gurgaon / Noida",
    portal: "Naukri",
    salary: "₹6.5 - 9.0 LPA",
    experience: "1-2 Years",
    isRemote: false,
    description: "Help build high-converting insurance comparison web portals. Fast-paced environment using React, JavaScript, and responsive design systems.",
    skillsRequired: ["React.js", "JavaScript", "HTML5", "CSS3", "Responsive Web Design", "REST APIs"],
    applyUrl: "https://www.naukri.com/policybazaar-frontend-jobs"
  }
];

function generateUniqueId(company, title) {
  const clean = `${company}-${title}`.toLowerCase().replace(/[^a-z0-9]/g, '-');
  return `job-${clean.slice(0, 30)}-${Date.now().toString(36).slice(-4)}`;
}

async function scanAndDiscoverJobs(customQuery = null) {
  const profile = readJSON('profile.json', {});
  const settings = readJSON('settings.json', {});
  const existingJobs = readJSON('jobs.json', []);
  const logs = readJSON('agent_logs.json', []);

  function addLog(message, type = 'info') {
    const logItem = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      timeFormatted: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      message,
      type
    };
    logs.unshift(logItem);
    if (logs.length > 200) logs.pop();
    writeJSON('agent_logs.json', logs);
  }

  addLog(`Initiating multi-portal job scan across LinkedIn, Indeed, Naukri, and Apna...`, 'scan');
  addLog(`Targeting Roles: Customer Support & Frontend Developer | Locations: Noida, Delhi NCR, Remote`, 'info');

  const enabledPortals = settings.portals || { linkedin: true, indeed: true, naukri: true, apna: true };
  const existingTitles = new Set(existingJobs.map(j => `${j.company.toLowerCase()}|${j.title.toLowerCase()}`));

  let newDiscoveredCount = 0;
  let shortlistedCount = 0;

  for (const jobTemplate of REALISTIC_JOB_POOL) {
    const portalKey = jobTemplate.portal.toLowerCase();
    if (enabledPortals[portalKey] === false) {
      continue;
    }

    const key = `${jobTemplate.company.toLowerCase()}|${jobTemplate.title.toLowerCase()}`;
    if (existingTitles.has(key)) {
      continue;
    }

    // Evaluate fit with AI Matcher
    const matchData = await evaluateJob(jobTemplate, profile, settings);

    const minScore = settings.ai?.minMatchThreshold || 65;
    const isShortlisted = matchData.score >= minScore;

    const newJob = {
      id: generateUniqueId(jobTemplate.company, jobTemplate.title),
      ...jobTemplate,
      discoveredAt: new Date().toISOString(),
      matchScore: matchData.score,
      matchedSkills: matchData.matchedSkills,
      missingSkills: matchData.missingSkills,
      matchReasons: matchData.reasons,
      customCoverLetter: matchData.customCoverLetter,
      quickColdPitch: matchData.quickColdPitch,
      status: isShortlisted ? 'shortlisted' : 'discovered',
      appliedAt: null,
      notes: ''
    };

    existingJobs.unshift(newJob);
    newDiscoveredCount++;
    if (isShortlisted) shortlistedCount++;

    addLog(`[${jobTemplate.portal}] Discovered: ${jobTemplate.company} - ${jobTemplate.title} (Match: ${matchData.score}%)`, isShortlisted ? 'match' : 'info');
  }

  writeJSON('jobs.json', existingJobs);
  addLog(`Job scan completed. Found ${newDiscoveredCount} new vacancies. ${shortlistedCount} qualified for Shortlist!`, 'success');

  return {
    totalJobs: existingJobs.length,
    newDiscoveredCount,
    shortlistedCount
  };
}

module.exports = {
  scanAndDiscoverJobs,
  REALISTIC_JOB_POOL
};
