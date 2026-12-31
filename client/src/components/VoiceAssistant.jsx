import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Send, 
  Sparkles, 
  ExternalLink, 
  Globe, 
  Compass, 
  MessageSquare, 
  Bot, 
  User, 
  Play, 
  RotateCcw,
  GraduationCap,
  Award,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  BookOpen,
  Radio
} from 'lucide-react';

export default function VoiceAssistant({ 
  onRefreshData, 
  initialMode = 'commander', 
  initialTrack = 'frontend' 
}) {
  const [activeSubMode, setActiveSubMode] = useState(initialMode); // 'commander' | 'coach'
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speechLang, setSpeechLang] = useState('hi-IN'); // 'hi-IN' or 'en-IN'
  const [popupNotice, setPopupNotice] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const [statusCardFilter, setStatusCardFilter] = useState('all'); // 'all' | 'interview' | 'applied' | 'shortlisted'
  const [openingsRegionFilter, setOpeningsRegionFilter] = useState('all'); // 'all' | 'ncr' | 'gurgaon' | 'bangalore' | 'hyderabad' | 'pune_mumbai' | 'remote'

  // --- COACH MODE STATE ---
  const [coachTrack, setCoachTrack] = useState(initialTrack); // 'frontend' | 'customerSupport' | 'hr'
  const [questionsList, setQuestionsList] = useState([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [isCoachListening, setIsCoachListening] = useState(false);

  const [conversation, setConversation] = useState([
    {
      sender: 'agent',
      text: 'Namaste Mehrab! Main aapka AI Job Agent hoon. Aap microphone button dabakar boliye: "LinkedIn open karo", "Naukri open karo", ya "Mock interview practice". Main aawaz mein bol kar reply karunga aur live tabs open karunga!'
    }
  ]);

  const recognitionRef = useRef(null);
  const coachRecognitionRef = useRef(null);
  const chatBottomRef = useRef(null);
  const activeUtteranceRef = useRef(null);
  const voicesListRef = useRef([]);

  // Load and cache voices properly across Chrome / Edge
  useEffect(() => {
    const loadVoices = () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        const available = window.speechSynthesis.getVoices();
        if (available && available.length > 0) {
          voicesListRef.current = available;
          setVoiceReady(true);
        }
      }
    };

    loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // Helper to detect portal / tab intents from speech or text
  const detectPortalIntent = (text) => {
    if (!text) return null;
    const t = text.toLowerCase().trim();

    // Guard: Do not intercept status inquiries, application commands, or openings queries!
    if (/(status|kahan apply|kaha apply|applied|meri application|job apply|current status|kya status|status batao|status btao|jaha job apply|jahan job apply|maine kaha|maine kahan|maine jaha|maine jahan)/i.test(t)) {
      return null;
    }
    if (/(apply|kardo|kar do|kare|email)/i.test(t) && /(sabhi|sab|saare|sari|all|every|company|companies|khud|automatically)/i.test(t)) {
      return null;
    }
    // Guard: Do not intercept single company mail commands or frontend fresher questions (English & Hindi)
    if (/(mail|email|cold mail|bhejo|bhej do|मेल|ईमेल|भेजो|कर दो|करदो)\b/i.test(t)) {
      return null;
    }
    if (/(frontend|front end|react|fresher|freshers|1 year|1 yr|experiance|experience|फ्रंटएंड|फ्रेशर|1 साल|अनुभव|फ्लिपकार्ट|रेजरपे|जोमैटो)/i.test(t)) {
      return null;
    }
    if (/(noida|delhi|gurgaon|gurugram|gurugon|ncr|bangalore|bengaluru|hyderabad|pune|mumbai|remote|india|state|opening|openings|vacancy|vacancies)/i.test(t) && /(kaha|kahan|open|hiring|job|jobs|batao|btao|bataye|dikhao|bhejo|chahiye|list)/i.test(t)) {
      return null;
    }

    // LinkedIn
    if (/linkedin|linkdin|linkin|linked in|link din|lkdn|लिंक्डइन|लिंकडइन|लिंकदिन|लिंकिन|लिंक्ड इन/i.test(t)) {
      return {
        portal: 'linkedin',
        name: 'LinkedIn Jobs',
        url: 'https://www.linkedin.com/jobs/search/?keywords=Frontend+Developer&location=Noida'
      };
    }
    // Naukri
    if (/naukri|noukri|nokri|naukari|naukri\.com|नौकरी|नोकरी|नौक्री/i.test(t)) {
      return {
        portal: 'naukri',
        name: 'Naukri.com',
        url: 'https://www.naukri.com/customer-support-jobs-in-noida'
      };
    }
    // Indeed
    if (/indeed|indid|indeid|इंडीड|इंडीद|इन्डीड/i.test(t)) {
      return {
        portal: 'indeed',
        name: 'Indeed India',
        url: 'https://in.indeed.com/jobs?q=Frontend+Developer&l=Noida'
      };
    }
    // Apna
    if (/apna|apna app|apna jobs|अपना/i.test(t)) {
      return {
        portal: 'apna',
        name: 'Apna Jobs',
        url: 'https://apna.co/jobs'
      };
    }
    // All portals
    if (/(saare|all|sabhi|sab|har ek|सारे|सब|सभी)/i.test(t) && /(portal|website|site|portals|पोर्टल|साइट)/i.test(t)) {
      return {
        portal: 'all',
        name: 'All Portals (LinkedIn, Naukri, Indeed, Apna)',
        url: 'https://www.linkedin.com/jobs/search/?keywords=Frontend+Developer&location=Noida'
      };
    }
    // Generic "any job portal", "new tab", "job portal", "open tab", "chrome open"
    if (/(any|koi|koyi|koi bhi|portal|portals|tab|chrome|browser|site|website|job|नौकरी|टैब|ओपन|खोलो)/i.test(t) && 
        /(open|kholo|khol|chalao|start|search|karde|karo|dekho|new|ओपन|खोलो|खोल|नया|न्यू)/i.test(t)) {
      return {
        portal: 'linkedin',
        name: 'LinkedIn Jobs (New Tab)',
        url: 'https://www.linkedin.com/jobs/search/?keywords=Frontend+Developer&location=Noida'
      };
    }
    return null;
  };

  // Bulletproof Speech Synthesis (Audio Output)
  const speakText = (text) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!text || typeof text !== 'string') return;

    // Clean text: strip emojis, asterisks, URLs, and code brackets so speech synthesizer reads naturally
    const cleanText = text
      .replace(/https?:\/\/\S+/gi, '')
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
      .replace(/[*_#`~[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) return;

    try {
      // 1. Resume in case the browser suspended speech queue
      window.speechSynthesis.resume();

      // 2. Cancel previous utterance
      window.speechSynthesis.cancel();

      // 3. Small timeout to prevent Chromium cancel-race-condition
      setTimeout(() => {
        try {
          const utterance = new SpeechSynthesisUtterance(cleanText);
          activeUtteranceRef.current = utterance; // Prevent garbage collection bug

          let voices = voicesListRef.current;
          if (!voices || voices.length === 0) {
            voices = window.speechSynthesis.getVoices();
            voicesListRef.current = voices;
          }

          let chosenVoice = null;
          if (voices && voices.length > 0) {
            // Check for Indian Hindi / English voice
            chosenVoice = voices.find(v => 
              v.lang === 'en-IN' || 
              v.lang === 'hi-IN' || 
              v.name.includes('India') || 
              v.name.includes('Hindi') || 
              v.name.includes('Heera') || 
              v.name.includes('Ravi') || 
              v.name.includes('Neerja') ||
              v.name.includes('Google हिन्दी')
            );

            // Fallback to any English voice
            if (!chosenVoice) {
              chosenVoice = voices.find(v => v.lang.startsWith('en'));
            }

            // Fallback to first available voice
            if (!chosenVoice) {
              chosenVoice = voices[0];
            }
          }

          if (chosenVoice) {
            utterance.voice = chosenVoice;
            utterance.lang = chosenVoice.lang;
          } else {
            // Windows default fallback that always works
            utterance.lang = 'en-US';
          }

          utterance.rate = 1.0;
          utterance.pitch = 1.0;

          utterance.onstart = () => {
            setIsSpeaking(true);
          };

          utterance.onend = () => {
            setIsSpeaking(false);
            activeUtteranceRef.current = null;
          };

          utterance.onerror = (err) => {
            console.warn('SpeechSynthesis error:', err);
            setIsSpeaking(false);
            activeUtteranceRef.current = null;
          };

          window.speechSynthesis.speak(utterance);
        } catch (innerErr) {
          console.error('Inner speak error:', innerErr);
          setIsSpeaking(false);
        }
      }, 50);
    } catch (e) {
      console.error('Speak error:', e);
      setIsSpeaking(false);
    }
  };

  // Test Voice Function
  const handleTestVoice = () => {
    speakText("Namaste Mehrab! Main aapka AI Job Agent hoon. Aawaz bilkul saaf aa rahi hai.");
  };

  // Initialize Speech Recognition for Commander & Coach
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      // Commander recognition
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = speechLang;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        const spokenText = event.results[0][0].transcript;
        setTranscript(spokenText);

        const intent = detectPortalIntent(spokenText);
        if (intent) {
          // Immediately trigger browser open on client & backend
          handleExecutePortalLaunch(intent.portal, 'Frontend Developer', 'Noida', intent.url);
        }

        handleSendPrompt(spokenText, intent);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;

      // Coach recognition
      const coachRec = new SpeechRecognition();
      coachRec.continuous = false;
      coachRec.interimResults = false;
      coachRec.lang = speechLang;
      coachRec.onstart = () => setIsCoachListening(true);
      coachRec.onresult = (e) => {
        const speech = e.results[0][0].transcript;
        setCandidateAnswer(prev => prev ? `${prev} ${speech}` : speech);
      };
      coachRec.onerror = () => setIsCoachListening(false);
      coachRec.onend = () => setIsCoachListening(false);
      coachRecognitionRef.current = coachRec;
    }
  }, [speechLang]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  // Load Interview Questions when track changes
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await fetch(`/api/interview/questions?track=${coachTrack}`).then(r => r.json());
        if (res.questions && Array.isArray(res.questions)) {
          setQuestionsList(res.questions);
          setCurrentQIndex(0);
          setCandidateAnswer('');
          setEvaluationResult(null);
        }
      } catch (err) {
        console.error('Error fetching interview questions:', err);
      }
    };
    fetchQuestions();
  }, [coachTrack]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        try {
          // Resume audio context to satisfy browser user-gesture policy
          if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.resume();
          }
          recognitionRef.current.lang = speechLang;
          recognitionRef.current.start();
        } catch (e) {
          console.warn('Error starting speech recognition:', e);
        }
      } else {
        alert('Speech recognition is not supported in this browser. You can type your command below!');
      }
    }
  };

  const toggleCoachListening = () => {
    if (isCoachListening) {
      coachRecognitionRef.current?.stop();
      setIsCoachListening(false);
    } else {
      if (coachRecognitionRef.current) {
        try {
          if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.resume();
          }
          coachRecognitionRef.current.lang = speechLang;
          coachRecognitionRef.current.start();
        } catch (e) {
          console.warn('Error starting coach speech recognition:', e);
        }
      } else {
        alert('Speech recognition is not supported in this browser. You can type your answer in the box!');
      }
    }
  };

  // Dedicated function to execute portal opening in both OS and browser tab
  const handleExecutePortalLaunch = (portal, query = 'Frontend Developer', location = 'Noida', customUrl = null) => {
    let url = customUrl;
    if (!url) {
      if (portal === 'linkedin') {
        url = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(query)}&location=${encodeURIComponent(location)}`;
      } else if (portal === 'naukri') {
        url = `https://www.naukri.com/${query.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-jobs-in-${location.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      } else if (portal === 'indeed') {
        url = `https://in.indeed.com/jobs?q=${encodeURIComponent(query)}&l=${encodeURIComponent(location)}`;
      } else if (portal === 'apna') {
        url = `https://apna.co/jobs?search=${encodeURIComponent(query)}&location=${encodeURIComponent(location)}`;
      } else if (portal === 'all') {
        url = 'https://www.linkedin.com/jobs/search/?keywords=Frontend+Developer&location=Noida';
      }
    }

    // 1. Client-side immediate new tab
    if (url) {
      try {
        if (portal === 'all') {
          window.open('https://www.linkedin.com/jobs/search/?keywords=Frontend+Developer&location=Noida', '_blank');
          window.open('https://www.naukri.com/customer-support-jobs-in-noida', '_blank');
        } else {
          window.open(url, '_blank');
        }
      } catch (e) {
        console.warn('Client tab blocked, relying on OS launcher:', e);
      }
    }

    // 2. Backend OS launcher (delegates directly to Windows via rundll32)
    fetch('/api/browser/open', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal, query, location })
    }).catch(err => console.error('Backend browser open error:', err));
  };

  const handleSendPrompt = async (textToSend, preDetectedIntent = null) => {
    const prompt = textToSend || inputText;
    if (!prompt.trim()) return;

    const detected = preDetectedIntent || detectPortalIntent(prompt);

    if (!textToSend && detected) {
      handleExecutePortalLaunch(detected.portal, 'Frontend Developer', 'Noida', detected.url);
    }

    setConversation(prev => [...prev, { sender: 'user', text: prompt }]);
    setInputText('');
    setTranscript('');
    setIsProcessing(true);

    try {
      const res = await fetch('/api/chat/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      }).then(r => r.json());

      const reply = res.replyText || 'Command execute ho gaya!';
      const effectiveUrl = res.actionData?.url || detected?.url || (detected ? detected.url : null);
      const effectivePortal = res.actionData?.portal || (detected ? detected.portal : 'linkedin');

      if (res.actionTaken === 'START_MOCK_INTERVIEW') {
        setActiveSubMode('coach');
      }

      setConversation(prev => [
        ...prev, 
        { 
          sender: 'agent', 
          text: reply, 
          action: res.actionTaken || (detected ? 'BROWSER_LAUNCH' : null), 
          data: {
            portal: effectivePortal,
            url: effectiveUrl || 'https://www.linkedin.com/jobs/search/?keywords=Frontend+Developer&location=Noida',
            ...(res.actionData || {})
          }
        }
      ]);

      // Speak response out loud!
      speakText(reply);

      if (onRefreshData) onRefreshData();
    } catch (err) {
      console.error('Chat error:', err);
      const errMsg = 'Command process karne mein error aaya. Kripya dobara try karein.';
      setConversation(prev => [...prev, { sender: 'agent', text: errMsg }]);
      speakText(errMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- COACH EVALUATION LOGIC ---
  const currentQuestion = questionsList[currentQIndex] || null;

  const handleEvaluateAnswer = async () => {
    if (!currentQuestion || !candidateAnswer.trim()) return;

    setIsEvaluating(true);
    try {
      const res = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track: coachTrack,
          questionId: currentQuestion.id,
          candidateAnswer: candidateAnswer.trim()
        })
      }).then(r => r.json());

      setEvaluationResult(res);
      if (res.spokenFeedback) {
        speakText(res.spokenFeedback);
      }
    } catch (err) {
      console.error('Evaluation error:', err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentQIndex < questionsList.length - 1) {
      setCurrentQIndex(prev => prev + 1);
    } else {
      setCurrentQIndex(0);
    }
    setCandidateAnswer('');
    setEvaluationResult(null);
  };

  return (
    <div className="voice-assistant-container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      {/* Top Mode Switcher Header */}
      <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge badge-match-high" style={{ fontSize: '0.72rem' }}>
                AI VOICE & BROWSER SUITE
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                User: <strong style={{ color: '#ffffff' }}>Mehrab Ali (+91 XXXXXXXXXX)</strong>
              </span>
            </div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>
              {activeSubMode === 'commander' ? 'Voice Agent & Real Browser Automator' : 'AI Voice Mock Interview Coach'}
            </h2>
          </div>

          {/* Mode Switcher Tabs & Voice Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.06)', borderRadius: '8px', padding: '3px', border: '1px solid var(--border-subtle)' }}>
              <button 
                className={`btn btn-sm ${activeSubMode === 'commander' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 12px', fontSize: '0.82rem', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}
                onClick={() => setActiveSubMode('commander')}
              >
                <Globe size={14} />
                <span>Agent Commander</span>
              </button>

              <button 
                className={`btn btn-sm ${activeSubMode === 'coach' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 12px', fontSize: '0.82rem', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}
                onClick={() => setActiveSubMode('coach')}
              >
                <GraduationCap size={15} color="#38bdf8" />
                <span>AI Mock Interviewer</span>
              </button>
            </div>

            {/* Test Voice Output Button */}
            <button 
              className="btn btn-secondary btn-sm"
              onClick={handleTestVoice}
              title="Click to test speech synthesis speaker sound"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#38bdf8' }}
            >
              <Radio size={14} color="#38bdf8" className={isSpeaking ? 'animate-pulse' : ''} />
              <span>{isSpeaking ? 'Speaking...' : '🔊 Test Voice'}</span>
            </button>

            <button 
              className={`btn btn-sm ${voiceEnabled ? 'btn-whatsapp' : 'btn-secondary'}`}
              onClick={() => {
                if (voiceEnabled && window.speechSynthesis) window.speechSynthesis.cancel();
                setVoiceEnabled(!voiceEnabled);
              }}
              title={voiceEnabled ? 'Voice output enabled' : 'Voice output muted'}
            >
              {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{voiceEnabled ? 'Voice ON' : 'Voice Muted'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODE 1: AGENT COMMANDER & BROWSER LAUNCHER */}
      {/* ========================================================================= */}
      {activeSubMode === 'commander' && (
        <>
          {/* Direct Browser Launcher Quick Buttons */}
          <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '0.98rem', fontWeight: '600', color: '#ffffff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Globe size={16} color="var(--accent-cyan)" />
              <span>Live Browser Launch Controls (Opens Windows in Front of You)</span>
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginTop: '12px' }}>
              <button 
                className="btn btn-secondary"
                style={{ justifyContent: 'space-between', padding: '12px', border: '1px solid rgba(59, 130, 246, 0.35)' }}
                onClick={() => {
                  handleExecutePortalLaunch('linkedin', 'Frontend Developer', 'Noida');
                  speakText("LinkedIn portal Chrome browser mein open kar diya gaya hai.");
                }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '600', color: '#60a5fa', fontSize: '0.86rem' }}>Open LinkedIn</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Frontend Dev in Noida</div>
                </div>
                <ExternalLink size={14} color="#60a5fa" />
              </button>

              <button 
                className="btn btn-secondary"
                style={{ justifyContent: 'space-between', padding: '12px', border: '1px solid rgba(168, 85, 247, 0.35)' }}
                onClick={() => {
                  handleExecutePortalLaunch('naukri', 'Customer Support Executive', 'Noida');
                  speakText("Naukri.com portal Chrome browser mein open kar diya gaya hai.");
                }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '600', color: '#a5b4fc', fontSize: '0.86rem' }}>Open Naukri.com</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Customer Support Noida</div>
                </div>
                <ExternalLink size={14} color="#a5b4fc" />
              </button>

              <button 
                className="btn btn-secondary"
                style={{ justifyContent: 'space-between', padding: '12px', border: '1px solid rgba(14, 165, 233, 0.35)' }}
                onClick={() => {
                  handleExecutePortalLaunch('indeed', 'Frontend Developer', 'Noida');
                  speakText("Indeed India portal open ho gaya hai.");
                }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '600', color: '#93c5fd', fontSize: '0.86rem' }}>Open Indeed</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>React Jobs Noida</div>
                </div>
                <ExternalLink size={14} color="#93c5fd" />
              </button>

              <button 
                className="btn btn-secondary"
                style={{ justifyContent: 'space-between', padding: '12px', border: '1px solid rgba(16, 185, 129, 0.35)' }}
                onClick={() => {
                  handleExecutePortalLaunch('apna', 'Customer Support', 'Delhi NCR');
                  speakText("Apna Jobs portal open ho gaya hai.");
                }}
              >
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: '600', color: '#34d399', fontSize: '0.86rem' }}>Open Apna Jobs</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Delhi NCR Support</div>
                </div>
                <ExternalLink size={14} color="#34d399" />
              </button>
            </div>
          </div>

          {/* Interactive Chat Log */}
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '20px' }}>
            <div style={{ 
              height: '340px', 
              overflowY: 'auto', 
              paddingRight: '8px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '14px',
              marginBottom: '20px' 
            }}>
              {conversation.map((msg, index) => (
                <div 
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                    gap: '10px'
                  }}
                >
                  {msg.sender === 'agent' && (
                    <div style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      background: 'var(--gradient-brand)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      🤖
                    </div>
                  )}

                  <div style={{
                    maxWidth: '82%',
                    padding: '12px 16px',
                    borderRadius: '14px',
                    background: msg.sender === 'user' 
                      ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' 
                      : 'rgba(30, 41, 59, 0.85)',
                    border: msg.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                    color: '#ffffff',
                    fontSize: '0.9rem',
                    lineHeight: '1.45'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                      <div>{msg.text}</div>
                      {msg.sender === 'agent' && (
                        <button 
                          onClick={() => speakText(msg.text)}
                          title="Listen to this message"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '2px' }}
                        >
                          <Volume2 size={14} />
                        </button>
                      )}
                    </div>

                    {/* Instant High-Visibility 1-Click Launch Button */}
                    {msg.action === 'BROWSER_LAUNCH' && msg.data?.url && (
                      <div style={{ marginTop: '12px' }}>
                        <a 
                          href={msg.data.url} 
                          target="_blank" 
                          rel="noreferrer"
                          className="btn btn-primary btn-sm"
                          style={{ 
                            fontSize: '0.82rem', 
                            padding: '8px 16px', 
                            background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)', 
                            boxShadow: '0 4px 14px rgba(2, 132, 199, 0.4)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontWeight: '600',
                            textDecoration: 'none',
                            borderRadius: '8px'
                          }}
                        >
                          <ExternalLink size={14} />
                          <span>🚀 Open {msg.data.portal ? msg.data.portal.toUpperCase() : 'Portal'} in New Tab Now</span>
                        </a>
                      </div>
                    )}

                    {/* Single Company Applied & Cold Emailed Card */}
                    {msg.action === 'SINGLE_COMPANY_APPLIED_AND_EMAILED' && (
                      <div style={{
                        marginTop: '12px',
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(6, 78, 59, 0.45) 100%)',
                        borderRadius: '12px',
                        padding: '16px',
                        border: '1px solid rgba(52, 211, 153, 0.55)',
                        boxShadow: '0 6px 20px rgba(16, 185, 129, 0.25)'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                          <div style={{ fontSize: '0.95rem', fontWeight: '800', color: '#34d399', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <CheckCircle2 size={20} color="#34d399" />
                            <span>✉️ Cold Email & Application Sent: {msg.data?.company}</span>
                          </div>
                          <span className="badge badge-match-high" style={{ fontSize: '0.72rem', background: 'rgba(52, 211, 153, 0.3)', color: '#34d399' }}>
                            ⚡ Spoken Command Executed
                          </span>
                        </div>

                        <div style={{ background: 'rgba(15, 23, 42, 0.85)', borderRadius: '10px', padding: '14px', border: '1px solid rgba(52, 211, 153, 0.3)', marginBottom: '12px' }}>
                          <div style={{ fontWeight: '700', color: '#ffffff', fontSize: '0.92rem', marginBottom: '4px' }}>
                            {msg.data?.company} — <span style={{ color: '#93c5fd' }}>{msg.data?.role || msg.data?.job?.title || 'Frontend Developer'}</span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                              {msg.data?.location && <span>📍 {msg.data.location}</span>}
                              {msg.data?.salary && <span>💰 {msg.data.salary}</span>}
                              {msg.data?.experience && <span>🎓 Experience: {msg.data.experience}</span>}
                            </div>
                            <div style={{ color: '#38bdf8', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>✉️ Dispatched to Recruiter Inbox:</span>
                              <strong>{msg.data?.recruiterEmail}</strong>
                            </div>
                            <div style={{ color: '#4ade80', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>📱 Real-time WhatsApp Alert Dispatched to:</span>
                              <strong>+91 XXXXXXXXXX (Md Mehrab Ali)</strong>
                            </div>
                            <div style={{ marginTop: '6px', padding: '6px 10px', borderRadius: '6px', background: msg.data?.isRealSmtpSent ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)', border: msg.data?.isRealSmtpSent ? '1px solid #10b981' : '1px solid #f59e0b', fontSize: '0.74rem' }}>
                              {msg.data?.isRealSmtpSent ? (
                                <span style={{ color: '#34d399', fontWeight: '700' }}>
                                  ✅ Real Gmail SMTP Sent! Email aapke Gmail Sent folder aur Inbox dono mein aa chuka hai.
                                </span>
                              ) : (
                                <span style={{ color: '#fde68a' }}>
                                  💡 <strong>Gmail Sent Folder Note:</strong> Niche <strong>"🚀 Open & Send in Gmail"</strong> dabayein, email turant aapke logged-in Gmail se chala jayega aur Sent folder mein save hoga!
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {msg.data?.gmailComposeUrl && (
                            <a 
                              href={msg.data.gmailComposeUrl} 
                              target="_blank" 
                              rel="noreferrer"
                              className="btn btn-primary btn-sm"
                              style={{ 
                                fontSize: '0.82rem', 
                                padding: '8px 18px', 
                                background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
                                boxShadow: '0 4px 14px rgba(2, 132, 199, 0.45)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                textDecoration: 'none',
                                fontWeight: '700',
                                borderRadius: '8px'
                              }}
                            >
                              <ExternalLink size={14} />
                              <span>🚀 Open & Send in Gmail (Direct Sent Folder Mein Jayega)</span>
                            </a>
                          )}
                          <button 
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.78rem', padding: '7px 14px' }}
                            onClick={() => handleSendPrompt("Mera status batao maine jahan job apply kiya hai")}
                          >
                            <span>📊 View Live Status Tracker</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Frontend Fresher & 1-Year Experience Openings Card */}
                    {msg.action === 'FRONTEND_FRESHER_OPENINGS' && msg.data?.openings?.length > 0 && (
                      <div style={{ 
                        marginTop: '12px', 
                        background: 'rgba(15, 23, 42, 0.94)', 
                        borderRadius: '12px', 
                        padding: '16px', 
                        border: '1px solid rgba(56, 189, 248, 0.45)', 
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)' 
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                          <div>
                            <div style={{ fontSize: '0.92rem', fontWeight: '800', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Sparkles size={18} color="#38bdf8" />
                              <span>India Frontend Jobs (1 Year Experience & Freshers) — {msg.data.totalFound || msg.data.openings.length} Companies</span>
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '2px' }}>
                              Boliye: <strong>"[Company] ko mail kardo"</strong> (jaise: <em>"Flipkart ko mail kardo"</em>) aur agent turant email bhej dega!
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {msg.data.openings.map((op, i) => (
                            <div key={i} style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center', 
                              padding: '12px 14px', 
                              background: 'rgba(255, 255, 255, 0.04)', 
                              borderRadius: '8px', 
                              fontSize: '0.82rem', 
                              flexWrap: 'wrap', 
                              gap: '8px',
                              border: '1px solid rgba(56, 189, 248, 0.25)' 
                            }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                  <span style={{ fontWeight: '800', color: '#ffffff', fontSize: '0.88rem' }}>{op.company}</span>
                                  <span style={{ color: '#93c5fd' }}>— {op.title}</span>
                                  <span className="badge badge-match-high" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                                    🎓 {op.experience}
                                  </span>
                                </div>
                                <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '4px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                  <span>📍 {op.location}</span>
                                  {op.salary && <span>💰 {op.salary}</span>}
                                  <span style={{ color: '#34d399', fontWeight: '700' }}>⭐ {op.matchScore}% Match Fit</span>
                                  {op.recruiterEmail && <span style={{ color: '#38bdf8' }}>✉️ {op.recruiterEmail}</span>}
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <button
                                  className="btn btn-primary btn-sm"
                                  style={{ 
                                    fontSize: '0.74rem', 
                                    padding: '6px 14px', 
                                    background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
                                    boxShadow: '0 2px 8px rgba(2, 132, 199, 0.35)',
                                    fontWeight: '700',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px'
                                  }}
                                  onClick={() => handleSendPrompt(`${op.company} ko mail kardo`)}
                                >
                                  <span>✉️ "{op.company} ko mail kardo"</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Autonomous Bulk Apply & Cold Email Dispatch Completed Card */}
                    {msg.action === 'APPLY_ALL_EXECUTED' && msg.data?.appliedJobs?.length > 0 && (
                      <div style={{ 
                        marginTop: '12px', 
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16) 0%, rgba(6, 78, 59, 0.35) 100%)', 
                        borderRadius: '10px', 
                        padding: '14px', 
                        border: '1px solid rgba(52, 211, 153, 0.45)',
                        boxShadow: '0 4px 16px rgba(16, 185, 129, 0.18)'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                          <div style={{ fontSize: '0.88rem', fontWeight: '800', color: '#34d399', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <CheckCircle2 size={17} color="#34d399" />
                            <span>🚀 Autonomous Apply & Cold Email Dispatched ({msg.data.count || msg.data.appliedJobs.length} Companies)</span>
                          </div>
                          <span className="badge badge-match-high" style={{ fontSize: '0.72rem', background: 'rgba(52, 211, 153, 0.25)', color: '#34d399' }}>
                            ⚡ Auto-Pilot Executed
                          </span>
                        </div>

                        <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: '0 0 10px 0', lineHeight: '1.4' }}>
                          Agent ne khud in sabhi companies me automatically apply kar diya hai, HR recruiters ko tailored cold email bheja hai aur WhatsApp alert dispatch kiya hai:
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {msg.data.appliedJobs.map((j, i) => (
                            <div key={i} style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center', 
                              padding: '8px 12px', 
                              background: 'rgba(15, 23, 42, 0.75)', 
                              borderRadius: '8px', 
                              border: '1px solid rgba(52, 211, 153, 0.25)',
                              flexWrap: 'wrap',
                              gap: '8px'
                            }}>
                              <div>
                                <div style={{ fontWeight: '700', color: '#ffffff', fontSize: '0.84rem' }}>
                                  {j.company} — <span style={{ color: '#93c5fd' }}>{j.title}</span>
                                </div>
                                <div style={{ fontSize: '0.74rem', color: '#94a3b8', display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                                  <span>📍 {j.location}</span>
                                  {j.salary && <span>💰 {j.salary}</span>}
                                  {j.recruiterEmail && <span style={{ color: '#34d399' }}>✉️ Sent: {j.recruiterEmail}</span>}
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span className="badge badge-status-applied" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                                  ✅ Applied
                                </span>
                                {j.gmailComposeUrl && (
                                  <a 
                                    href={j.gmailComposeUrl} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="btn btn-secondary btn-sm"
                                    style={{ fontSize: '0.72rem', padding: '4px 8px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                    title="View pitch in Gmail"
                                  >
                                    <span>Gmail</span>
                                    <ExternalLink size={10} />
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Application Status Report Card */}
                    {msg.action === 'APPLICATION_STATUS_REPORT' && msg.data?.appliedJobs?.length > 0 && (
                      <div style={{ marginTop: '12px', background: 'rgba(15, 23, 42, 0.92)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(56, 189, 248, 0.4)', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                          <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <CheckCircle2 size={18} color="#38bdf8" />
                            <span>Live Application & Recruiter Status ({msg.data.appliedJobs.length} Positions)</span>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            {msg.data.interviewCount > 0 && (
                              <span className="badge badge-status-interview" style={{ fontSize: '0.72rem', padding: '4px 10px' }}>
                                🎉 {msg.data.interviewCount} Interviews
                              </span>
                            )}
                            <span className="badge badge-status-applied" style={{ fontSize: '0.72rem', padding: '4px 10px' }}>
                              ✅ {msg.data.totalApplied || 0} Applied & Emailed
                            </span>
                            {msg.data.shortlistedCount > 0 && (
                              <span className="badge badge-status-shortlisted" style={{ fontSize: '0.72rem', padding: '4px 10px' }}>
                                ⭐ {msg.data.shortlistedCount} Shortlisted
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Interactive Status Filter Pills */}
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                          {[
                            { id: 'all', label: `All Status (${msg.data.appliedJobs.length})` },
                            { id: 'interview', label: `🎉 Interviews (${msg.data.interviewCount || 0})` },
                            { id: 'applied', label: `✅ Applied & Emailed (${msg.data.totalApplied || 0})` },
                            { id: 'shortlisted', label: `⭐ Shortlisted (${msg.data.shortlistedCount || 0})` }
                          ].map(f => (
                            <button
                              key={f.id}
                              type="button"
                              className={`btn btn-sm ${statusCardFilter === f.id ? 'btn-primary' : 'btn-secondary'}`}
                              style={{ fontSize: '0.72rem', padding: '3px 10px', borderRadius: '12px' }}
                              onClick={() => setStatusCardFilter(f.id)}
                            >
                              <span>{f.label}</span>
                            </button>
                          ))}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {msg.data.appliedJobs
                            .filter(j => {
                              if (statusCardFilter === 'interview') return j.status === 'interview';
                              if (statusCardFilter === 'applied') return j.status === 'applied';
                              if (statusCardFilter === 'shortlisted') return j.status === 'shortlisted';
                              return true;
                            })
                            .map((j, i) => (
                            <div key={i} style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center', 
                              padding: '10px 14px', 
                              background: 'rgba(255, 255, 255, 0.04)', 
                              borderRadius: '8px', 
                              fontSize: '0.82rem', 
                              flexWrap: 'wrap', 
                              gap: '8px',
                              border: j.status === 'interview' ? '1px solid rgba(245, 158, 11, 0.45)' : j.status === 'applied' ? '1px solid rgba(52, 211, 153, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)'
                            }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontWeight: '800', color: '#ffffff', fontSize: '0.86rem' }}>{j.company}</span>
                                  <span style={{ color: '#93c5fd' }}>· {j.title}</span>
                                </div>
                                <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '3px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                  <span>📍 {j.location}</span>
                                  {j.salary && <span>💰 {j.salary}</span>}
                                  {j.appliedAtFormatted && <span style={{ color: '#cbd5e1' }}>📅 Applied: {j.appliedAtFormatted}</span>}
                                  {j.recruiterEmail && <span style={{ color: '#38bdf8' }}>✉️ {j.recruiterEmail}</span>}
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span className={`badge ${j.status === 'interview' ? 'badge-status-interview' : j.status === 'applied' ? 'badge-status-applied' : 'badge-status-shortlisted'}`} style={{ fontSize: '0.72rem', padding: '4px 10px' }}>
                                  {j.status === 'interview' ? '🎉 Interview Scheduled' : j.status === 'applied' ? '✅ Application & Pitch Sent' : '⭐ Shortlisted'}
                                </span>
                                {j.status === 'shortlisted' ? (
                                  <button
                                    className="btn btn-primary btn-sm"
                                    style={{ fontSize: '0.72rem', padding: '4px 10px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                                    onClick={async () => {
                                      try {
                                        await fetch(`/api/jobs/${j.id}/apply`, { 
                                          method: 'POST', 
                                          headers: { 'Content-Type': 'application/json' }, 
                                          body: JSON.stringify({}) 
                                        });
                                        if (onRefreshData) onRefreshData();
                                        handleSendPrompt(`Maine ${j.company} ke liye apply kiya, status update do`);
                                      } catch (e) {
                                        console.error(e);
                                      }
                                    }}
                                  >
                                    <span>Apply & Email</span>
                                  </button>
                                ) : (
                                  j.gmailComposeUrl && (
                                    <a 
                                      href={j.gmailComposeUrl} 
                                      target="_blank" 
                                      rel="noreferrer"
                                      className="btn btn-secondary btn-sm"
                                      style={{ fontSize: '0.72rem', padding: '4px 10px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                      title="Open pitch thread in Gmail"
                                    >
                                      <span>Gmail</span>
                                      <ExternalLink size={11} />
                                    </a>
                                  )
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Job Openings Found Cards */}
                    {msg.action === 'JOB_OPENINGS_FOUND' && msg.data?.openings?.length > 0 && (
                      <div style={{ marginTop: '12px', background: 'rgba(15, 23, 42, 0.92)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(52, 211, 153, 0.4)', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                          <div>
                            <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#34d399', display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Sparkles size={18} color="#34d399" />
                              <span>Active Openings: {msg.data.location || 'Noida, Delhi NCR & Pan-India'} ({msg.data.totalFound || msg.data.openings.length} Companies)</span>
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '2px' }}>
                              AI Verified matches for Mehrab Ali (B.Tech CSE & Frontend Developer)
                            </div>
                          </div>

                          <button
                            className="btn btn-primary btn-sm"
                            style={{ 
                              fontSize: '0.78rem', 
                              padding: '6px 14px', 
                              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                              boxShadow: '0 2px 10px rgba(16, 185, 129, 0.3)',
                              fontWeight: '700'
                            }}
                            onClick={() => handleSendPrompt("Sabhi company mein apply kardo agent khud apply kare aur company ko automatically email bhi kare")}
                          >
                            <span>⚡ Apply to All & Email HR</span>
                          </button>
                        </div>

                        {/* Interactive Region Filter Pills */}
                        {msg.data.regions && msg.data.regions.length > 1 && (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                            {msg.data.regions.map(r => (
                              <button
                                key={r.id}
                                type="button"
                                className={`btn btn-sm ${openingsRegionFilter === r.id ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ fontSize: '0.72rem', padding: '4px 10px', borderRadius: '12px' }}
                                onClick={() => setOpeningsRegionFilter(r.id)}
                              >
                                <span>{r.name} ({r.count})</span>
                              </button>
                            ))}
                          </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {msg.data.openings
                            .filter(op => {
                              if (openingsRegionFilter === 'all') return true;
                              const loc = (op.location || '').toLowerCase();
                              if (openingsRegionFilter === 'ncr') return loc.includes('noida') || loc.includes('delhi');
                              if (openingsRegionFilter === 'gurgaon') return loc.includes('gurgaon') || loc.includes('gurugram');
                              if (openingsRegionFilter === 'bangalore') return loc.includes('bangalore');
                              if (openingsRegionFilter === 'hyderabad') return loc.includes('hyderabad');
                              if (openingsRegionFilter === 'pune_mumbai') return loc.includes('pune') || loc.includes('mumbai');
                              if (openingsRegionFilter === 'remote') return op.isRemote || loc.includes('remote');
                              return true;
                            })
                            .map((op, i) => (
                            <div key={i} style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center', 
                              padding: '12px 14px', 
                              background: 'rgba(255, 255, 255, 0.04)', 
                              borderRadius: '8px', 
                              fontSize: '0.82rem', 
                              flexWrap: 'wrap', 
                              gap: '8px',
                              border: '1px solid rgba(52, 211, 153, 0.2)' 
                            }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontWeight: '800', color: '#ffffff', fontSize: '0.88rem' }}>{op.company}</span>
                                  <span style={{ color: '#38bdf8' }}>— {op.title}</span>
                                </div>
                                <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '3px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                  <span>📍 {op.location}</span>
                                  {op.salary && <span>💰 {op.salary}</span>}
                                  <span style={{ color: '#34d399', fontWeight: '700' }}>⭐ {op.matchScore}% Match Fit</span>
                                  {op.portal && <span>🏢 {op.portal}</span>}
                                  {op.recruiterEmail && <span style={{ color: '#38bdf8' }}>✉️ {op.recruiterEmail}</span>}
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {op.applyUrl && (
                                  <a 
                                    href={op.applyUrl} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="btn btn-secondary btn-sm"
                                    style={{ fontSize: '0.72rem', padding: '4px 10px', textDecoration: 'none' }}
                                  >
                                    <span>Portal Link</span>
                                    <ExternalLink size={11} />
                                  </a>
                                )}
                                <button
                                  className="btn btn-primary btn-sm"
                                  style={{ fontSize: '0.72rem', padding: '5px 12px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                                  onClick={async () => {
                                    try {
                                      await fetch(`/api/jobs/${op.id}/apply`, { 
                                        method: 'POST', 
                                        headers: { 'Content-Type': 'application/json' }, 
                                        body: JSON.stringify({}) 
                                      });
                                      if (onRefreshData) onRefreshData();
                                      handleSendPrompt(`Maine ${op.company} ke liye apply kiya, status update do`);
                                    } catch (e) {
                                      console.error(e);
                                    }
                                  }}
                                >
                                  <span>Apply & Auto Email</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {msg.sender === 'user' && (
                    <div style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      background: '#10b981',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      👤
                    </div>
                  )}
                </div>
              ))}
              <div ref={chatBottomRef} />
            </div>

            {/* Microphone Big Center Control */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
              <button 
                id="btn-voice-mic"
                className="btn"
                onClick={toggleListening}
                style={{ 
                  width: '68px', 
                  height: '68px', 
                  borderRadius: '50%', 
                  background: isListening ? 'var(--gradient-whatsapp)' : 'var(--gradient-brand)',
                  boxShadow: isListening ? '0 0 30px rgba(37, 211, 102, 0.7)' : '0 0 20px rgba(99, 102, 241, 0.4)',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {isListening ? <Mic size={30} color="#ffffff" className="animate-pulse" /> : <Mic size={26} color="#ffffff" />}
              </button>

              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div style={{ fontWeight: '600', color: isListening ? '#4ade80' : '#ffffff', fontSize: '0.92rem' }}>
                  {isListening ? '🎤 Sun raha hoon... Mehrab, boliye!' : isProcessing ? 'Processing command...' : 'Tap Mic to Speak to Agent'}
                </div>
                {transcript && (
                  <div style={{ fontSize: '0.8rem', color: '#38bdf8', background: 'rgba(56, 189, 248, 0.15)', padding: '4px 12px', borderRadius: '14px', border: '1px solid rgba(56, 189, 248, 0.35)', fontWeight: '600' }}>
                    🗣️ Sun liya: "{transcript}"
                  </div>
                )}
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Boliye: "Flipkart ko mail kardo", "India mein frontend fresher jobs", ya "Status batao"
                </div>

                {/* Speech Recognition Language Selector */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                  <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Mic Recognition:</span>
                  <button
                    type="button"
                    className={`btn btn-sm ${speechLang === 'hi-IN' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '10px' }}
                    onClick={() => setSpeechLang('hi-IN')}
                  >
                    🇮🇳 हिन्दी (hi-IN)
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${speechLang === 'en-IN' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '10px' }}
                    onClick={() => setSpeechLang('en-IN')}
                  >
                    🇮🇳 English / Hinglish (en-IN)
                  </button>
                </div>
              </div>
            </div>

            {/* Text Input Row */}
            <form onSubmit={(e) => { e.preventDefault(); handleSendPrompt(); }} style={{ display: 'flex', gap: '10px' }}>
              <input 
                type="text" 
                className="filter-select"
                style={{ flex: 1, padding: '12px 16px', fontSize: '0.9rem' }}
                placeholder="Type command ('Mera application status', 'Noida openings', 'LinkedIn open karo')..."
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                disabled={isProcessing}
              />
              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ padding: '0 20px' }}
                disabled={isProcessing || !inputText.trim()}
              >
                <Send size={16} />
                <span>Send</span>
              </button>
            </form>

            {/* Quick Suggestion Chips */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '14px' }}>
              {[
                { text: 'India main kaha frontend job 1 year experiance ya fresher keliye job hain', primary: true, color: '#38bdf8' },
                { text: 'Flipkart ko mail kardo', primary: true, color: '#10b981' },
                { text: 'Razorpay ko mail kardo', primary: true, color: '#6366f1' },
                { text: 'BrowserStack ko mail kardo', primary: false, color: '#f59e0b' },
                { text: 'Mera status batao maine jahan job apply kiya hai', primary: false, color: '#38bdf8' },
                { text: 'Noida, Delhi, Gurgaon ya India ke kisi bhi location / state mein kahan job open hai?', primary: false, color: '#34d399' },
                { text: 'Sabhi company mein apply kardo agent khud apply kare aur company ko automatically email bhi kare', primary: false, color: '#10b981' },
                { text: 'Bangalore aur Hyderabad mein job openings batao', primary: false, color: '#a5b4fc' },
                { text: 'LinkedIn open karo', primary: false, color: '#60a5fa' }
              ].map((cmd, i) => (
                <button
                  key={i}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleSendPrompt(cmd.text)}
                  style={{ 
                    fontSize: '0.78rem', 
                    padding: '6px 14px', 
                    borderRadius: '20px', 
                    background: cmd.primary 
                      ? `linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)` 
                      : 'rgba(255, 255, 255, 0.05)', 
                    border: `1px solid ${cmd.color}66`,
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: cmd.primary ? '700' : '500',
                    boxShadow: cmd.primary ? `0 2px 10px ${cmd.color}22` : 'none'
                  }}
                >
                  <span style={{ color: cmd.color }}>🗣️</span>
                  <span>"{cmd.text}"</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: AI VOICE MOCK INTERVIEW COACH */}
      {/* ========================================================================= */}
      {activeSubMode === 'coach' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Role Track Selector */}
          <div className="card" style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Select Interview Track:
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {[
                { id: 'frontend', label: '⚡ React & Frontend Developer', color: '#38bdf8' },
                { id: 'customerSupport', label: '🎧 Customer Support Specialist', color: '#34d399' },
                { id: 'hr', label: '💼 General HR & Culture Screening', color: '#f59e0b' }
              ].map(t => (
                <button
                  key={t.id}
                  className={`btn ${coachTrack === t.id ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setCoachTrack(t.id)}
                  style={{ fontSize: '0.84rem', padding: '8px 14px' }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Current Question Card */}
          {currentQuestion ? (
            <div className="card" style={{ border: '1px solid rgba(99, 102, 241, 0.35)', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span className="badge badge-match-high">
                  Question {currentQIndex + 1} of {questionsList.length} · {currentQuestion.category}
                </span>

                <button 
                  onClick={() => speakText(currentQuestion.question)}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#38bdf8' }}
                >
                  <Volume2 size={14} />
                  <span>Read Question Aloud</span>
                </button>
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#ffffff', lineHeight: '1.4', marginBottom: '16px' }}>
                "{currentQuestion.question}"
              </h3>

              {/* Answer Input Box */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label className="input-label" style={{ margin: 0 }}>
                    Mehrab's Answer (Microphone se bolye ya type karein):
                  </label>
                  <span style={{ fontSize: '0.76rem', color: isCoachListening ? '#34d399' : 'var(--text-muted)' }}>
                    {isCoachListening ? '🔴 Recording voice...' : 'Speech recognition ready'}
                  </span>
                </div>

                <div style={{ position: 'relative' }}>
                  <textarea 
                    className="input-field" 
                    rows={4} 
                    placeholder="Click the microphone below to speak your answer, or type your response here..."
                    value={candidateAnswer}
                    onChange={e => setCandidateAnswer(e.target.value)}
                    style={{ paddingRight: '50px' }}
                  />

                  <button 
                    onClick={toggleCoachListening}
                    type="button"
                    style={{
                      position: 'absolute',
                      right: '12px',
                      bottom: '12px',
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: isCoachListening ? '#10b981' : 'rgba(99, 102, 241, 0.25)',
                      border: '1px solid rgba(99, 102, 241, 0.4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                    title="Speak answer via Microphone"
                  >
                    {isCoachListening ? <Mic size={18} color="#ffffff" className="animate-pulse" /> : <Mic size={18} color="#a5b4fc" />}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={handleEvaluateAnswer}
                    disabled={isEvaluating || !candidateAnswer.trim()}
                    className="btn btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <Sparkles size={16} />
                    <span>{isEvaluating ? 'AI Scoring...' : 'Submit Answer for AI Scoring'}</span>
                  </button>

                  <button 
                    onClick={() => { setCandidateAnswer(''); setEvaluationResult(null); }}
                    className="btn btn-secondary"
                  >
                    Clear
                  </button>
                </div>

                <button 
                  onClick={handleNextQuestion}
                  className="btn btn-secondary"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <span>Next Question</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* AI Evaluation Result Card */}
              {evaluationResult && (
                <div style={{ 
                  marginTop: '20px', 
                  padding: '18px', 
                  borderRadius: 'var(--radius-md)', 
                  background: 'rgba(15, 23, 42, 0.85)',
                  border: `1px solid ${evaluationResult.scoreColor}66`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Award size={22} color={evaluationResult.scoreColor} />
                      <div>
                        <div style={{ fontSize: '1.15rem', fontWeight: '700', color: evaluationResult.scoreColor }}>
                          Score: {evaluationResult.score} / 10 · {evaluationResult.verdict}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          AI Candidate Evaluation Report
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => speakText(evaluationResult.spokenFeedback)}
                      className="btn btn-secondary btn-sm"
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem' }}
                    >
                      <Volume2 size={13} />
                      <span>Hear Feedback</span>
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                    {/* Strengths */}
                    <div style={{ background: 'rgba(52, 211, 153, 0.08)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(52, 211, 153, 0.2)' }}>
                      <div style={{ fontWeight: '600', color: '#34d399', fontSize: '0.85rem', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CheckCircle2 size={14} />
                        <span>What You Did Well:</span>
                      </div>
                      <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.82rem', color: '#e2e8f0', lineHeight: '1.5' }}>
                        {evaluationResult.strengths?.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Improvements */}
                    <div style={{ background: 'rgba(248, 113, 113, 0.08)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(248, 113, 113, 0.2)' }}>
                      <div style={{ fontWeight: '600', color: '#f87171', fontSize: '0.85rem', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <AlertCircle size={14} />
                        <span>Areas to Improve:</span>
                      </div>
                      <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.82rem', color: '#e2e8f0', lineHeight: '1.5' }}>
                        {evaluationResult.improvements?.map((imp, idx) => (
                          <li key={idx}>{imp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Ideal Model Answer */}
                  <div style={{ background: 'rgba(99, 102, 241, 0.08)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                    <div style={{ fontWeight: '600', color: '#a5b4fc', fontSize: '0.86rem', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <BookOpen size={15} />
                      <span>Recommended Ideal Answer (Study Model):</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#f1f5f9', lineHeight: '1.55' }}>
                      {evaluationResult.idealModelAnswer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '30px' }}>
              <span>Loading questions...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
