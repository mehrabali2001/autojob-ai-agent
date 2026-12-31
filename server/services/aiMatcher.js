const axios = require('axios');
const { readJSON } = require('./storage');

function matchJobWithProfile(job, profile) {
  const jobText = `${job.title} ${job.description} ${job.requirements || ''} ${job.skillsRequired ? job.skillsRequired.join(' ') : ''}`.toLowerCase();
  const jobTitle = job.title.toLowerCase();
  const jobLoc = (job.location || '').toLowerCase();

  let matchedSkills = [];
  let missingSkills = [];
  let score = 50; // base score

  // Determine category: Frontend or Customer Support or General Tech
  const isFrontendJob = /frontend|front-end|react|javascript|ui developer|web developer|html|css/.test(jobTitle + ' ' + jobText);
  const isSupportJob = /customer support|customer service|tech support|technical support|helpdesk|client success|support executive|voice|chat support|bpo/.test(jobTitle + ' ' + jobText);

  if (isFrontendJob) {
    score += 15;
    profile.skills.frontend.forEach(skill => {
      const sLower = skill.toLowerCase();
      if (jobText.includes(sLower) || (sLower.includes('react') && jobText.includes('react'))) {
        matchedSkills.push(skill);
        score += 4;
      }
    });

    const commonFrontendGaps = ['Next.js', 'TypeScript', 'GraphQL', 'Redux Toolkit', 'Jest/Cypress'];
    commonFrontendGaps.forEach(gap => {
      if (jobText.includes(gap.toLowerCase()) && !profile.skills.frontend.some(s => s.toLowerCase().includes(gap.toLowerCase()))) {
        missingSkills.push(gap);
      }
    });
  }

  if (isSupportJob) {
    score += 15;
    profile.skills.customerSupport.forEach(skill => {
      const sLower = skill.toLowerCase();
      if (jobText.includes(sLower) || (sLower.includes('crm') && jobText.includes('crm')) || (sLower.includes('ticket') && jobText.includes('ticket'))) {
        matchedSkills.push(skill);
        score += 4;
      }
    });

    const commonSupportGaps = ['Salesforce', 'HubSpot', 'Night Shifts', 'Multilingual (French/German)'];
    commonSupportGaps.forEach(gap => {
      if (jobText.includes(gap.toLowerCase()) && !profile.skills.customerSupport.some(s => s.toLowerCase().includes(gap.toLowerCase()))) {
        missingSkills.push(gap);
      }
    });
  }

  // Check location match
  const locMatches = profile.preferredLocations.some(loc => 
    jobLoc.includes(loc.toLowerCase()) || 
    (loc.toLowerCase() === 'remote' && (jobLoc.includes('remote') || job.isRemote))
  );

  if (locMatches) {
    score += 10;
  } else if (jobLoc.includes('noida') || jobLoc.includes('delhi') || jobLoc.includes('gurgaon')) {
    score += 8;
  }

  // Cap score between 35 and 98
  score = Math.min(Math.max(score, 35), 98);

  // Generate Match Reasons
  const reasons = [];
  if (isFrontendJob) {
    reasons.push(`Strong overlap with your React.js and modern JavaScript capabilities.`);
    reasons.push(`B.Tech CSE degree satisfies technical evaluation requirements.`);
  }
  if (isSupportJob) {
    reasons.push(`Matches your customer relationship, ticketing & problem-solving background.`);
    reasons.push(`Excellent communication and tech-savviness provide high edge over general applicants.`);
  }
  if (locMatches) {
    reasons.push(`Target location matches your preference (${job.location}).`);
  }

  // Generate Custom Tailored Cover Letter
  const roleType = isFrontendJob ? 'Frontend Developer' : 'Customer Support Specialist';
  const customCoverLetter = `Dear Hiring Team at ${job.company},

I am writing to express my enthusiastic interest in the ${job.title} position. As a B.Tech Computer Science graduate with hands-on experience in ${isFrontendJob ? 'modern frontend technologies including React.js, JavaScript (ES6+), and responsive web applications' : 'high-impact customer support, issue diagnosis, and CRM ticketing resolution'}, I am confident in my ability to deliver immediate value to ${job.company}.

My background allows me to combine structured analytical problem-solving with empathetic, high-clarity communication. I noticed that your team values ${matchedSkills.slice(0, 3).join(', ') || 'technical excellence and collaborative teamwork'}, which aligns directly with my practical project and support track record in ${job.location || 'Noida / Delhi NCR'}.

I look forward to discussing how my technical foundation and dedication can support ${job.company}'s growth.

Warm regards,
${profile.name}
${profile.phone} | ${profile.email}`;

  const quickColdPitch = `Hi Hiring Manager, I am a B.Tech CSE professional with proven expertise in ${matchedSkills.slice(0, 2).join(' & ') || 'software & support'}. I would love to contribute to ${job.company} as a ${job.title}. My resume is attached for your review!`;

  return {
    score,
    matchedSkills: Array.from(new Set(matchedSkills)),
    missingSkills: Array.from(new Set(missingSkills)).slice(0, 3),
    reasons,
    customCoverLetter,
    quickColdPitch
  };
}

async function evaluateJob(job, profile, settings) {
  if (settings?.ai?.provider === 'openai' && settings?.ai?.openaiApiKey) {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: settings.ai.model || 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are an elite career advisor AI. Evaluate candidate fit (score 0-100) and craft tailored cover letters.'
            },
            {
              role: 'user',
              content: `Candidate Profile: ${JSON.stringify(profile)}\nJob Details: ${JSON.stringify(job)}\nReturn JSON with: { "score": number, "matchedSkills": string[], "missingSkills": string[], "reasons": string[], "customCoverLetter": string, "quickColdPitch": string }`
            }
          ],
          response_format: { type: 'json_object' }
        },
        {
          headers: {
            Authorization: `Bearer ${settings.ai.openaiApiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );
      const parsed = JSON.parse(response.data.choices[0].message.content);
      return parsed;
    } catch (err) {
      console.warn('OpenAI API call failed or timed out. Falling back to built-in semantic matcher:', err.message);
    }
  }

  return matchJobWithProfile(job, profile);
}

module.exports = {
  matchJobWithProfile,
  evaluateJob
};
