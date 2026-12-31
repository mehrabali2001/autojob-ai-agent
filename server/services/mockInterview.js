/**
 * AI Mock Interview Simulator for Mehrab Ali
 * Evaluates candidate responses for Frontend Developer & Customer Support roles
 */

const INTERVIEW_QUESTION_BANK = {
  frontend: [
    {
      id: 'fe-1',
      role: 'Frontend Developer',
      category: 'React & Core Web',
      question: 'Explain how the useEffect hook works in React, and when you should use the cleanup function.',
      keywords: ['lifecycle', 'dependency array', 'cleanup', 'unmount', 'side effects', 'subscription', 'timer', 'memory leak'],
      idealAnswer: 'In React, useEffect handles side-effects like data fetching, subscriptions, and DOM updates. It runs after render. If dependencies change, it re-runs. The cleanup function returned from useEffect runs before the component unmounts or before re-running the effect, which is crucial for clearing timers, aborting fetch requests, or unsubscribing from event listeners to prevent memory leaks.'
    },
    {
      id: 'fe-2',
      role: 'Frontend Developer',
      category: 'JavaScript Fundamentals',
      question: 'What is the difference between synchronous and asynchronous code in JavaScript? How does the Event Loop work?',
      keywords: ['call stack', 'event loop', 'callback queue', 'microtask', 'promise', 'async await', 'non-blocking', 'single-threaded'],
      idealAnswer: 'JavaScript is single-threaded and non-blocking. Synchronous code executes line by line on the Call Stack. Asynchronous tasks (like fetch, setTimeout) are delegated to Web APIs. Once finished, their callbacks go to the Task or Microtask Queue. The Event Loop continuously checks if the Call Stack is empty; if so, it pushes queued callbacks onto the stack for execution.'
    },
    {
      id: 'fe-3',
      role: 'Frontend Developer',
      category: 'UI & Performance',
      question: 'How do you optimize the performance of a React application when dealing with slow renders?',
      keywords: ['usememo', 'usecallback', 'react.memo', 'lazy loading', 'code splitting', 'virtualization', 'bundle size', 're-renders'],
      idealAnswer: 'I optimize React apps by preventing unnecessary re-renders using React.memo, useMemo for expensive calculations, and useCallback for function props. For large lists, I use windowing/virtualization (like react-window). I also implement code-splitting using React.lazy and Suspense to reduce initial bundle load time.'
    },
    {
      id: 'fe-4',
      role: 'Frontend Developer',
      category: 'Responsive Design & CSS',
      question: 'What are the main differences between CSS Flexbox and CSS Grid, and when do you choose one over the other?',
      keywords: ['1d', '2d', 'one-dimensional', 'two-dimensional', 'flexbox', 'grid', 'layout', 'rows', 'columns'],
      idealAnswer: 'Flexbox is one-dimensional, designed for layout along a single axis (either row or column) — great for navbars, button groups, and aligning content. CSS Grid is two-dimensional, managing rows and columns simultaneously — ideal for full page layouts, dashboards, and complex card grids.'
    }
  ],
  customerSupport: [
    {
      id: 'cs-1',
      role: 'Customer Support Specialist',
      category: 'De-escalation & Conflict Handling',
      question: 'How would you handle a customer who is furious because their delivery was delayed and payment got deducted twice?',
      keywords: ['empathy', 'listen', 'apologize', 'calm tone', 'acknowledge', 'verify', 'refund', 'ticket priority', 'solution'],
      idealAnswer: 'First, I stay calm and actively listen without interrupting, letting the customer vent. I acknowledge their frustration with genuine empathy: "I completely understand how stressful this is, and I apologize for the inconvenience." I quickly verify the transaction details in the CRM, initiate the refund process for the double charge with an exact reversal timeline, and expedite the delivery with the logistics team while keeping the customer updated via SMS/Email.'
    },
    {
      id: 'cs-2',
      role: 'Customer Support Specialist',
      category: 'CRM & SLA Management',
      question: 'What is an SLA (Service Level Agreement), and how do you prioritize tickets when multiple high-priority issues arrive at once?',
      keywords: ['sla', 'first response time', 'resolution time', 'severity', 'priority', 'triage', 'crm', 'escalation'],
      idealAnswer: 'An SLA defines agreed response and resolution timelines. When high-priority tickets pile up, I triage based on business impact: issues affecting payment transactions, widespread service outages, or angry high-value accounts take top priority. I ensure first-response SLAs are met by notifying clients their ticket is being actively worked on, then collaborate with technical teams for rapid resolution.'
    },
    {
      id: 'cs-3',
      role: 'Customer Support Specialist',
      category: 'Communication Skills',
      question: 'How do you explain a complex technical bug to a non-technical customer who is getting frustrated?',
      keywords: ['simple language', 'no jargon', 'analogy', 'reassurance', 'step by step', 'clarity', 'patience'],
      idealAnswer: 'I avoid technical jargon and use simple, everyday analogies. I break down the solution into simple step-by-step instructions. I reassure the customer that their data is safe, walk them through the fix patiently, and verify that the issue is completely resolved before closing the interaction.'
    }
  ],
  hr: [
    {
      id: 'hr-1',
      role: 'General HR Screening',
      category: 'Self Introduction & Fit',
      question: 'Tell me about yourself, your educational background, and why you are interested in this position.',
      keywords: ['b.tech cse', 'computer science', 'mehrab ali', 'frontend', 'customer support', 'problem solving', 'hands-on', 'projects'],
      idealAnswer: 'I am Md Mehrab Ali, a B.Tech Computer Science graduate from Delhi NCR. I combine strong technical skills in React.js and modern web development with practical customer empathy and CRM ticket handling experience. I love solving problems, whether building responsive web interfaces or resolving client pain points. I am looking for a role in Noida/NCR where I can contribute immediately and grow with the team.'
    },
    {
      id: 'hr-2',
      role: 'General HR Screening',
      category: 'Work Ethic & Growth',
      question: 'Where do you see yourself in the next 2-3 years, and how do you handle tight deadlines or stressful situations?',
      keywords: ['continuous learning', 'ownership', 'growth', 'prioritization', 'team player', 'adaptability', 'calm under pressure'],
      idealAnswer: 'In the next 2-3 years, I see myself growing into an indispensable team contributor who takes full ownership of core features or customer operations. Under tight deadlines, I prioritize tasks, communicate early if blockers arise, stay organized, and focus on delivering high-quality results without getting overwhelmed.'
    }
  ]
};

function evaluateInterviewAnswer({ track = 'frontend', questionId, candidateAnswer = '' }) {
  const bank = INTERVIEW_QUESTION_BANK[track] || INTERVIEW_QUESTION_BANK.frontend;
  const questionObj = bank.find(q => q.id === questionId) || bank[0];

  const ans = candidateAnswer.toLowerCase().trim();
  const wordCount = ans.split(/\s+/).filter(Boolean).length;

  if (wordCount < 4) {
    return {
      score: 3.5,
      verdict: 'Answer Too Brief',
      scoreColor: '#f87171',
      matchedKeywords: [],
      missingKeywords: questionObj.keywords.slice(0, 4),
      feedback: 'Aapka answer bohot chhota hai. Technical terms aur clear examples ke saath detail mein explain karein.',
      strengths: ['Prompt attempt'],
      improvements: ['Explain with real project examples', 'Include technical keywords'],
      idealModelAnswer: questionObj.idealAnswer
    };
  }

  // Check matched keywords
  const matchedKeywords = questionObj.keywords.filter(kw => ans.includes(kw.toLowerCase()));
  const missingKeywords = questionObj.keywords.filter(kw => !ans.includes(kw.toLowerCase()));

  // Score calculation: baseline + keyword density + length quality
  let score = 5.0;
  score += Math.min(3.5, (matchedKeywords.length / questionObj.keywords.length) * 4);
  if (wordCount >= 20 && wordCount <= 120) score += 1.0;
  if (ans.includes('example') || ans.includes('project') || ans.includes('react') || ans.includes('customer') || ans.includes('experience')) {
    score += 0.5;
  }

  score = Math.min(9.8, Math.max(4.0, Math.round(score * 10) / 10));

  let verdict = 'Needs Practice';
  let scoreColor = '#f87171';
  if (score >= 8.0) {
    verdict = 'Excellent Answer!';
    scoreColor = '#34d399';
  } else if (score >= 6.5) {
    verdict = 'Good Answer';
    scoreColor = '#38bdf8';
  }

  const strengths = [];
  if (matchedKeywords.length > 0) {
    strengths.push(`Mentioned key technical concepts: ${matchedKeywords.slice(0, 3).join(', ')}`);
  }
  if (wordCount >= 25) {
    strengths.push('Good explanation length and structure');
  } else {
    strengths.push('Direct and straight to the point');
  }

  const improvements = [];
  if (missingKeywords.length > 0) {
    improvements.push(`Include concepts like: ${missingKeywords.slice(0, 3).join(', ')}`);
  }
  improvements.push('Add a 1-sentence real example from your B.Tech projects or past work');

  return {
    score,
    verdict,
    scoreColor,
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 4),
    strengths,
    improvements,
    idealModelAnswer: questionObj.idealAnswer,
    spokenFeedback: `Great attempt, Mehrab! Your score is ${score} out of 10. ${verdict}. Here is the recommended ideal answer to polish your delivery.`
  };
}

module.exports = {
  INTERVIEW_QUESTION_BANK,
  evaluateInterviewAnswer
};
