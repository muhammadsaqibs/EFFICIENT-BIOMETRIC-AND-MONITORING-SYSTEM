import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  Lock,
  Monitor,
  Globe,
  Cpu,
  Sparkles,
  Layers,
  AlertTriangle,
  Download,
  MessageSquare,
  X,
  Send,
  FileText,
  GraduationCap,
  Key,
  Menu,
  ArrowUpRight,
  Building2,
  Activity,
  ShieldCheck,
  Search
} from "lucide-react";

// ─── Complete Worldwide Languages List (like goodwayamc.online) ────────────
const ALL_WORLD_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "ur", name: "اردو (Urdu)" },
  { code: "ar", name: "العربية (Arabic)" },
  { code: "es", name: "Español (Spanish)" },
  { code: "fr", name: "Français (French)" },
  { code: "de", name: "Deutsch (German)" },
  { code: "zh-CN", name: "中文 (Chinese)" },
  { code: "hi", name: "हिन्दी (Hindi)" },
  { code: "ru", name: "Русский (Russian)" },
  { code: "ja", name: "日本語 (Japanese)" },
  { code: "ko", name: "한국어 (Korean)" },
  { code: "pt", name: "Português" },
  { code: "it", name: "Italiano" },
  { code: "tr", name: "Türkçe" },
  { code: "fa", name: "فارسی (Persian)" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "bn", name: "বাংলা (Bengali)" },
  { code: "nl", name: "Nederlands" },
  { code: "pl", name: "Polski" },
  { code: "sv", name: "Svenska" },
  { code: "vi", name: "Tiếng Việt" },
  { code: "ms", name: "Bahasa Melayu" },
  { code: "th", name: "ไทย (Thai)" },
  { code: "el", name: "Ελληνικά (Greek)" },
  { code: "he", name: "עברית (Hebrew)" },
  { code: "ro", name: "Română" },
  { code: "hu", name: "Magyar" },
  { code: "cs", name: "Čeština" },
  { code: "uk", name: "Українська" },
  { code: "pa", name: "ਪੰਜਾਬੀ (Punjabi)" },
  { code: "ps", name: "پښتو (Pashto)" },
  { code: "sd", name: "سنڌي (Sindhi)" },
];

// ─── Smart AI Virtual Agent with Direct Project Knowledge ──────────────────
const BioMonitorVirtualAgent = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      time: "Just now",
      text: "Hi! I am the BioMonitor AI Assistant. Ask me anything about our Biometric & Monitoring System!",
      canned: true,
    },
    {
      id: 2,
      sender: "bot",
      time: "Just now",
      text: "Click any quick question below or type your question:",
      canned: true,
      showSuggestions: true,
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  // Direct, intelligent project response generator (Zoom Natural Style)
  const getDirectAnswer = (rawQuery) => {
    const q = rawQuery.toLowerCase().trim();

    // 1. Greetings & Conversational Politeness
    if (/^(hi|hello|hey|salam|aoa|assalam|kese ho|kaise ho|kia haal|kya haal|good morning|good afternoon|good evening)\b/.test(q) || q === "hi" || q === "hello" || q === "hey") {
      return "Hello! 😊 Welcome to BioMonitor AI Assistant. I am here to help you understand our Biometric Monitoring System, Chrome Extension, 128-D face check, or exam proctoring. How can I assist you today?";
    }

    if (q.includes("thank") || q.includes("shukriya") || q.includes("thx") || q.includes("great") || q.includes("good job")) {
      return "You're very welcome! 😊 Feel free to ask anytime if you need more details about the extension, face verification, or your FYP presentation.";
    }

    if (q.includes("who are you") || q.includes("who made") || q.includes("aap kon") || q.includes("tum kon") || q.includes("what is your name")) {
      return "I am the BioMonitor AI Virtual Agent! I was built specifically for this Efficient Biometric and Monitoring System (EBMS) to help students, examiners, and administrators understand our zero-trust face verification platform.";
    }

    // 2. "How it work" / "How does it work" / "Flow" / "Kaise kaam karta hai" (Zoom exact replica!)
    if (
      q.includes("work") ||
      q.includes("flow") ||
      q.includes("kaise") ||
      q.includes("kese") ||
      q.includes("karta") ||
      q.includes("what does it do") ||
      q.includes("overview") ||
      q.includes("what is biomonitor") ||
      q.includes("what is this")
    ) {
      return `What part of BioMonitor do you mean—Face Verification, Chrome Extension, or Screen Lockdown?

If you mean the basic BioMonitor flow, here's the overall process:

1. User Registration: You create an account on BioMonitor and take a quick 1-second webcam photo to register your facial landmarks.
2. Install Chrome Extension: Download the unpacked extension zip from the top button and add it to Google Chrome (via chrome://extensions).
3. Continuous Verification: While you browse, work, or take an exam, the extension automatically verifies your face every 5 seconds in the background.
4. Zero-Trust Lockdown: If you step away or an unrecognized person sits in front of the screen, the browser immediately blurs and sounds an alarm. When you return, your face is verified and the screen un-blurs automatically.
5. Administrator Monitoring: University or corporate admins can see live active students and inspect any threat captures in real time on the /admin dashboard.`;
    }

    // 3. Extension Download & Step-by-Step Setup
    if (q.includes("extension") || q.includes("download") || q.includes("install") || q.includes("setup") || q.includes("zip") || q.includes("load unpacked")) {
      return `Here is how to download and install the Chrome Extension:

1. Click the 'Download Extension (.zip)' button in the top navbar.
2. Extract (unzip) the downloaded zip file on your computer.
3. Open Google Chrome and go to chrome://extensions in the address bar.
4. Turn ON 'Developer mode' in the top-right corner.
5. Click 'Load unpacked' (top-left) and select the unzipped 'chrome-extension' folder.
6. The BioMonitor icon will appear in your Chrome toolbar! Click it to log in and start continuous face verification.`;
    }

    // 4. Face Verification & 128-D Vectors & Privacy
    if (q.includes("face") || q.includes("128") || q.includes("vector") || q.includes("biometric") || q.includes("landmark") || q.includes("privacy") || q.includes("save") || q.includes("photo") || q.includes("picture")) {
      return `How 128-D Face Verification Works:

• Analysis Cycle: Every 5 seconds, your webcam captures a single video frame.
• AI Vectorization: Our Python AI engine extracts 128 facial landmark points (eyes, nose, jawline) and compares mathematical Euclidean distance against your registered face.
• 100% Privacy Safeguard: No continuous video or photos are ever saved or recorded. Only mathematical landmark vectors are compared in memory, guaranteeing complete user privacy.`;
    }

    // 5. Screen Blur & Lock & Tab Switching
    if (q.includes("blur") || q.includes("lock") || q.includes("tab") || q.includes("unauthorized") || q.includes("away") || q.includes("sound") || q.includes("alarm") || q.includes("door")) {
      return `Screen Lockdown Policy:

• Tab Switching: Switching between browser tabs does NOT lock your screen. You can work freely across tabs.
• When Screen Blurs: The screen automatically blurs and sounds an audio warning ONLY when: 1) You step away from your webcam (no face detected), or 2) An unrecognized person sits in front of your camera.
• How to Unlock: Simply face the webcam. Your face is re-verified in under 1 second and the screen un-blurs automatically!`;
    }

    // 6. Organization Code Questions
    if (q.includes("org") || q.includes("code") || q.includes("leak") || q.includes("receive") || q.includes("comsats") || q.includes("join")) {
      return `Organization Code Details:

• What is it? A group identifier (e.g. COMSATS) so your university admin can see your verification session.
• If not received? It is optional. You can leave it blank during signup to join the default personal tier.
• What if someone leaks the code? Your account is completely safe! A code is just a group label. An outsider STILL cannot log in without matching your physical face biometrics.
• Rotation: Administrators can change or regenerate codes anytime from the admin dashboard.`;
    }

    // 7. Admin Dashboard & Login
    if (q.includes("admin") || q.includes("dashboard") || q.includes("console") || q.includes("stats") || q.includes("report") || q.includes("login")) {
      return `Admin Management Console:

• Accessible at: /admin (log in with an admin account).
• Live Features: 1) Real-time active student counter via WebSockets, 2) High-threat intruder snapshot viewer, 3) Verifiable audit logs with timestamps, and 4) Database health telemetry.`;
    }

    // 8. Exam Proctoring & Cheating Prevention
    if (q.includes("exam") || q.includes("proctor") || q.includes("student") || q.includes("test") || q.includes("cheat") || q.includes("university")) {
      return `Online Exam Proctoring:

BioMonitor ensures examination integrity by continuously checking that the enrolled student is actively at their computer. If the student swaps seats with someone else or an unauthorized proxy steps in, an encrypted snapshot is captured immediately and flagged on the administrator's dashboard.`;
    }

    // 9. Camera Permission Fix
    if (q.includes("camera") || q.includes("permission") || q.includes("webcam") || q.includes("not working") || q.includes("black")) {
      return `Camera Permission Guide:

Chrome Manifest V3 restricts extensions from opening webcams directly inside small popups. To fix this, BioMonitor opens a one-time tab ('permission.html'). Click 'Allow Camera' on that tab once, and Chrome will grant permanent background webcam access to the extension!`;
    }

    // 10. FYP Project & Presentation
    if (q.includes("fyp") || q.includes("project") || q.includes("presentation") || q.includes("defense") || q.includes("tech stack")) {
      return `BioMonitor EBMS Project Overview:

• Frontend: React 18, Vite, Tailwind CSS, Lucide Icons
• Backend: Node.js, Express, MongoDB Atlas, Socket.io
• AI Engine: Python, OpenCV, dlib (128-D facial landmark embeddings)
• Endpoint: Chrome Extension (Manifest V3) with background service worker`;
    }

    // 11. Natural Conversational Fallback (Natural, never rigid)
    return `BioMonitor is an automated zero-trust biometric system. I can explain any part in detail:

• How face verification works (128-D landmark vectors)
• How to install and run the Chrome Extension
• When screen blurring & privacy lock triggers
• How online exam proctoring prevents cheating
• What is an Organization Code

Which topic would you like to explore?`;
  };

  const handleSend = async (textToSend) => {
    const query = textToSend || inputValue;
    if (!query.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue("");
    setIsTyping(true);

    try {
      // Call backend Grok AI API
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${apiBase}/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          history: messages
            .filter((m) => (m.sender === "user" || m.sender === "bot") && !m.canned)
            .slice(-8),
        }),
      });

      const data = await res.json();

      if (data.success && data.reply) {
        // Grok AI gave a real natural response
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: "bot",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            text: data.reply,
          },
        ]);
        setIsTyping(false);
        return;
      }
    } catch (err) {
      // API call failed — use local fallback silently
      console.log("Grok API unavailable, using local fallback:", err.message);
    }

    // Local fallback if API fails
    const answer = getDirectAnswer(query);
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now() + 1,
        sender: "bot",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: answer,
      },
    ]);
    setIsTyping(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 z-50 w-full sm:w-96 sm:max-w-[calc(100vw-2rem)] rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[85vh] sm:h-[520px] animate-in fade-in slide-in-from-bottom-5 duration-200 font-sans">
      {/* Top Gradient Header (Zoom Virtual Agent style) */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-4 text-white flex items-center justify-between select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center font-bold text-sm">
            🛡️
          </div>
          <div>
            <div className="font-extrabold text-sm tracking-tight flex items-center gap-1.5">
              <span>BioMonitor</span>
              <span className="font-normal text-xs text-blue-100">AI Assistant</span>
            </div>
            <div className="text-[10px] text-blue-100 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>Direct Answers • 24/7 Live</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 text-white/80">
          <button onClick={onClose} className="hover:text-white p-1" title="Close">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/50 text-xs">
        {messages.map((msg) => (
          <div key={msg.id} className="space-y-1">
            {msg.sender === "bot" && (
              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold mb-1">
                <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[8px]">
                  AI
                </div>
                <span>BioMonitor Bot</span>
                <span>{msg.time}</span>
              </div>
            )}

            <div className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] p-3 rounded-2xl ${
                  msg.sender === "user"
                    ? "bg-blue-600 text-white rounded-br-none shadow-xs"
                    : "bg-white text-slate-800 border border-slate-200/80 rounded-bl-none shadow-xs"
                } leading-relaxed`}
              >
                {msg.text}
              </div>
            </div>

            {/* Quick Suggestion Pills */}
            {msg.showSuggestions && (
              <div className="pt-2 flex flex-col gap-1.5 max-w-[95%]">
                {[
                  "How to download & install Chrome Extension?",
                  "How does 128-D face verification work?",
                  "Does switching tabs lock my screen?",
                  "What if someone else sits in front of camera?",
                  "What is Organization Code & what if it leaks?",
                  "Where is the Admin Dashboard?",
                ].map((pill, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(pill)}
                    className="text-left text-xs px-3.5 py-2 rounded-xl border border-blue-300 text-blue-700 bg-white hover:bg-blue-50/80 transition-all font-medium shadow-2xs hover:border-blue-600"
                  >
                    {pill}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-1 text-slate-400 text-xs py-1">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></span>
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input box */}
      <div className="p-3 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask a question about the project..."
            className="flex-1 pl-3.5 pr-3 py-2 rounded-xl bg-slate-100 text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white border border-transparent focus:border-blue-400 transition-all"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition-colors flex-shrink-0"
          >
            <Send size={13} />
          </button>
        </form>
      </div>
    </div>
  );
};

// ─── Global Worldwide Translation Modal (Exact goodwayamc.online Replica) ──
const GlobalTranslationModal = ({ isOpen, onClose }) => {
  const [search, setSearch] = useState("");

  const handleSelectLang = (langCode) => {
    // Set Google translate cookie
    document.cookie = `googtrans=/en/${langCode}; path=/;`;
    document.cookie = `googtrans=/en/${langCode}; path=/; domain=${window.location.hostname};`;
    
    // Trigger Google Translate combo if available
    const selectElem = document.querySelector(".goog-te-combo");
    if (selectElem) {
      selectElem.value = langCode;
      selectElem.dispatchEvent(new Event("change"));
    } else {
      window.location.reload();
    }
    onClose();
  };

  const filteredLanguages = ALL_WORLD_LANGUAGES.filter((l) =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.code.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-[#0b1a48] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
              <Globe size={22} />
            </div>
            <div>
              <h3 className="font-bold text-base">Global Website Translation</h3>
              <p className="text-xs text-blue-200">
                Select your preferred language to automatically translate the entire BioMonitor website.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search world languages (e.g. Urdu, Arabic, French, German)..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* Languages Grid */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
          {filteredLanguages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleSelectLang(lang.code)}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/70 text-slate-800 hover:text-blue-700 font-medium text-left transition-all flex items-center justify-between group"
            >
              <span>{lang.name}</span>
              <span className="text-[10px] text-slate-400 group-hover:text-blue-600 font-mono uppercase">
                {lang.code}
              </span>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 text-[11px] text-slate-500 text-center flex items-center justify-center gap-2">
          <span>Powered by Google Translate Global API</span>
        </div>
      </div>
    </div>
  );
};

const media = (file) => encodeURI(file);

const HERO_VIDEOS = [
  "/videos/student taking online exam on laptop.mp4",
  "/videos/university computer lab students studying.mp4",
  "/videos/person working on laptop in dark office.mp4",
];

const SHOWCASE = [
  {
    image: "/images/young person webcam laptop close up.jpg",
    position: "62% center",
    icon: Camera,
    label: "Webcam Sentinel",
    badge: "● ACTIVE",
    badgeClass: "bg-emerald-600 text-white",
    title: "Continuous Face Verification",
    text: "Runs every 5 seconds in the background.",
  },
  {
    image: "/images/person walking away from laptop.jpg",
    position: "center 42%",
    icon: Lock,
    label: "Privacy Screen Lock",
    badge: "DEFENSE",
    badgeClass: "bg-rose-600 text-white",
    title: "Auto Privacy Screen Blur",
    text: "Blurs the screen when you step away.",
  },
  {
    image: "/images/university student exam laptop.jpg",
    position: "center 22%",
    icon: GraduationCap,
    label: "Exam Proctoring",
    badge: "COMSATS",
    badgeClass: "bg-blue-600 text-white",
    title: "Academic Integrity",
    text: "Confirms the enrolled student is at the desk.",
  },
  {
    image: "/images/security control room computer monitors.jpg",
    position: "center 40%",
    icon: FileText,
    label: "Audit Logs",
    badge: "VERIFIED",
    badgeClass: "bg-emerald-600 text-white",
    title: "Live Event Telemetry",
    text: "A full record of each verification.",
  },
  {
    image: "/images/person chatting on laptop support.jpg",
    position: "center 28%",
    icon: Sparkles,
    label: "AI Assistant",
    badge: "24/7",
    badgeClass: "bg-violet-600 text-white",
    title: "Direct Guidance Bot",
    text: "Answers setup, extension, and exam questions.",
    chat: true,
  },
];

const STORIES = [
  {
    image: "/images/university classroom computer students.jpg",
    title: "University exams",
    text: "The enrolled student stays at the desk.",
  },
  {
    image: "/images/bank officer working on computer.jpg",
    position: "center 20%",
    title: "Bank workstations",
    text: "The screen locks when the officer steps away.",
  },
  {
    video: "/videos/person working on laptop in dark office.mp4",
    title: "Remote developers",
    text: "Only the assigned engineer stays on the machine.",
  },
];

const ProCard = ({ item, onChat, className = "" }) => {
  const Icon = item.icon;
  return (
    <article className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-[0_16px_40px_rgba(2,8,23,0.16)] ${className}`}>
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        {item.video ? (
          <video
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            src={media(item.video)}
          />
        ) : (
          <img
            src={media(item.image)}
            alt=""
            className="h-full w-full object-cover"
            style={{ objectPosition: item.position || "center" }}
          />
        )}
        {item.badge && (
          <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-sm ${item.badgeClass}`}>
            {item.badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-4 py-4 sm:px-5">
        {item.label && (
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-blue-700">
            {Icon && <Icon size={14} />}
            <span>{item.label}</span>
          </div>
        )}
        <h3 className="mt-2 text-[15px] font-bold leading-snug text-slate-900">{item.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.text}</p>
        {item.chat && (
          <button
            onClick={onChat}
            className="mt-3 w-full rounded-lg bg-blue-600 py-2 text-xs font-bold text-white transition-colors duration-300 hover:bg-blue-500"
          >
            Open Chat Assistant
          </button>
        )}
      </div>
    </article>
  );
};

// ─── Main Landing Page Component ───────────────────────────────────────────
const LandingPage = () => {
  const navigate = useNavigate();
  const [showTopBanner, setShowTopBanner] = useState(true);
  const [transModalOpen, setTransModalOpen] = useState(false);
  const [isAgentOpen, setIsAgentOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-500 selection:text-white relative">
      
      {/* ── CSS Animations ── */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .anim-fade-up { animation: fadeInUp 0.7s ease-out forwards; }
        .anim-fade-up-d1 { animation: fadeInUp 0.7s 0.1s ease-out forwards; opacity: 0; }
        .anim-fade-up-d2 { animation: fadeInUp 0.7s 0.2s ease-out forwards; opacity: 0; }
        .anim-fade-up-d3 { animation: fadeInUp 0.7s 0.3s ease-out forwards; opacity: 0; }
      `}} />
      
      {/* ── Zoom Deep Navy Unified Header & Hero Container ───────────────── */}
      <div className="bg-gradient-to-b from-[#061438] via-[#092055] to-[#0f2c73] text-white">
        
        {/* ── Compact Clean Navbar ── */}
        <header className="sticky top-0 z-40 bg-[#061438]/95 backdrop-blur-md border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
            
            {/* Left: Logo Image + Brand + Nav Links */}
            <div className="flex items-center gap-8">
              <div
                onClick={() => navigate("/")}
                className="flex items-center gap-2 cursor-pointer group select-none"
              >
                <img
                  src="/images/logo.png"
                  alt="BioMonitor"
                  className="w-8 h-8 rounded-lg object-cover group-hover:scale-105 transition-transform"
                />
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                  BioMonitor
                </span>
              </div>

              {/* Clean Nav — only 3 essential links */}
              <nav className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-slate-300">
                <a href="#products" className="hover:text-white transition-colors py-1.5">
                  Features
                </a>
                <a href="#stories" className="hover:text-white transition-colors py-1.5">
                  Use Cases
                </a>
                <button onClick={() => setIsAgentOpen(true)} className="hover:text-white transition-colors py-1.5 flex items-center gap-1">
                  <Sparkles size={13} className="text-cyan-400" />
                  AI Assistant
                </button>
              </nav>
            </div>

            {/* Right: Minimal CTAs */}
            <div className="flex items-center gap-2 sm:gap-3 text-sm">
              {/* Language Globe */}
              <button
                onClick={() => setTransModalOpen(true)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
                title="Translate"
              >
                <Globe size={16} />
              </button>

              {/* Sign In */}
              <button
                onClick={() => navigate("/login")}
                className="hidden sm:block text-slate-300 hover:text-white font-medium text-[13px] px-2 py-1 transition-colors"
              >
                Sign In
              </button>

              {/* Download Extension — primary CTA */}
              <a
                href="/biomonitor-extension.zip"
                download="biomonitor-extension.zip"
                className="hidden md:flex px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all items-center gap-1.5"
              >
                <Download size={13} />
                <span>Download Extension</span>
              </a>

              {/* Mobile Hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-1.5 text-slate-300 hover:text-white rounded-lg transition-colors"
                title="Menu"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* ── Mobile Menu ── */}
          {mobileMenuOpen && (
            <div className="lg:hidden bg-[#071a45]/98 backdrop-blur-lg border-t border-white/10 px-5 py-4 space-y-1">
              <a href="#products" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-sm text-slate-200 hover:text-white py-3 px-3 rounded-xl hover:bg-white/10 transition-colors">
                <Layers size={16} className="text-blue-400" />
                <span>Features</span>
              </a>
              <a href="#stories" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-sm text-slate-200 hover:text-white py-3 px-3 rounded-xl hover:bg-white/10 transition-colors">
                <FileText size={16} className="text-indigo-400" />
                <span>Use Cases</span>
              </a>
              <button onClick={() => { setIsAgentOpen(true); setMobileMenuOpen(false); }} className="w-full flex items-center gap-3 text-sm text-slate-200 hover:text-white py-3 px-3 rounded-xl hover:bg-white/10 transition-colors text-left">
                <MessageSquare size={16} className="text-emerald-400" />
                <span>AI Assistant</span>
              </button>

              <div className="border-t border-white/10 my-2"></div>

              <button onClick={() => { navigate("/login"); setMobileMenuOpen(false); }} className="w-full flex items-center gap-3 text-sm text-slate-200 hover:text-white py-3 px-3 rounded-xl hover:bg-white/10 transition-colors text-left">
                <Key size={16} className="text-amber-400" />
                <span>Sign In</span>
              </button>

              <a
                href="/biomonitor-extension.zip"
                download="biomonitor-extension.zip"
                className="flex items-center justify-center gap-2 mt-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold transition-all shadow-md"
              >
                <Download size={16} />
                <span>Download Extension</span>
              </a>
            </div>
          )}

          {/* Search Dropdown — removed, keeping navbar clean */}

        </header>

        {/* ── Hero: three background videos, one playing at a time ── */}
        <section className="relative min-h-[460px] sm:min-h-[560px] overflow-hidden">
          <video
            key={heroIndex}
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            playsInline
            poster={media("/images/university student exam laptop.jpg")}
            src={media(HERO_VIDEOS[heroIndex])}
            onEnded={() => setHeroIndex((index) => (index + 1) % HERO_VIDEOS.length)}
          />
          <div className="absolute inset-0 bg-[#061438]/68" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#061438]/80 via-[#061438]/45 to-[#061438]" />

          <div className="relative z-10">
            {showTopBanner && (
              <div className="max-w-4xl mx-auto px-4 pt-4 anim-fade-up-d1">
                <div className="rounded-xl bg-[#0f255e]/80 border border-white/15 text-white text-xs sm:text-sm py-3 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl backdrop-blur-md">
                  <span className="text-slate-200 leading-relaxed">
                    Autonomous zero-trust biometric system for continuous webcam identity verification.
                  </span>
                  <div className="flex items-center justify-between sm:justify-end gap-2 flex-shrink-0">
                    <a
                      href="#products"
                      className="px-4 py-1 rounded-full bg-gradient-to-r from-blue-500 to-pink-500 text-white font-bold text-xs hover:opacity-95 shadow-sm transition-opacity"
                    >
                      Explore Modules
                    </a>
                    <button onClick={() => setShowTopBanner(false)} className="text-slate-400 hover:text-white p-1">
                      <X size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-10 sm:pt-16 pb-12 sm:pb-20 px-5 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto space-y-5 sm:space-y-6">
              <h1 className="font-editorial text-[1.85rem] sm:text-5xl md:text-6xl lg:text-7xl font-normal text-white tracking-tight leading-[1.2] sm:leading-[1.12] anim-fade-up">
                Find out what&apos;s possible <br className="hidden sm:block" /> when identity connects
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-blue-100 max-w-2xl mx-auto font-normal leading-relaxed px-2 sm:px-0 anim-fade-up-d1">
                Continuous zero-trust biometric protection that verifies your face in the background while you work or take online examinations.
              </p>

              <div className="pt-2 sm:pt-3 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 anim-fade-up-d2">
                <a
                  href="#products"
                  className="w-full sm:w-auto text-center px-8 py-3.5 rounded-full bg-[#071338]/90 hover:bg-[#03091c] text-white font-bold text-sm border border-blue-400/30 shadow-md transition-all"
                >
                  Explore products
                </a>

                <a
                  href="/biomonitor-extension.zip"
                  download="biomonitor-extension.zip"
                  className="w-full sm:w-auto text-center px-8 py-3.5 rounded-full bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm shadow-xl transition-all"
                >
                  Download Extension (.zip)
                </a>
              </div>
            </div>
          </div>
        </section>

      </div>

      <section className="bg-[#f4f7fb] py-16 sm:py-20">
        <div className="mx-auto mb-8 max-w-3xl px-5 text-center sm:mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">In view</p>
          <h2 className="mt-2 font-editorial text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">Protection, frame by frame</h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">How the check looks while someone works, sits an exam, or steps away.</p>
        </div>
        <div className="marquee overflow-hidden">
          <div className="marquee-track flex w-max">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex gap-5 pr-5">
                {SHOWCASE.map((item) => (
                  <ProCard
                    key={`${item.label}-${copy}`}
                    item={item}
                    onChat={() => setIsAgentOpen(true)}
                    className="w-[280px] sm:w-[340px] shrink-0"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 8 Project Workplace Cards (Simple & Easy-to-Understand Words) ─── */}
      <section id="products" className="py-14 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto">
          
          <div className="mb-8 sm:mb-14 px-1 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">The system</p>
            <h2 className="mt-2 font-editorial text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              What BioMonitor includes
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-slate-600 mt-2">
              Eight pieces that keep the right person at the screen.
            </p>
          </div>

          {/* 8 Clean Cards Tailored to the Project */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            {/* 1. Face Verification */}
            <div className="group rounded-2xl sm:rounded-3xl bg-[#f8f9fa] hover:bg-white p-5 sm:p-7 border border-transparent hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[220px] sm:min-h-[250px]">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-6 shadow-sm">
                  <Camera size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  Face Verification
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-normal">
                  Checks your face every few seconds through your webcam so only you can access your work session.
                </p>
              </div>
              <div className="pt-6 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-blue-600">
                <span>Continuous Protection</span>
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>

            {/* 2. Auto Screen Blur */}
            <div className="group rounded-2xl sm:rounded-3xl bg-[#f8f9fa] hover:bg-white p-5 sm:p-7 border border-transparent hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[210px] sm:min-h-[250px]">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-6 shadow-sm">
                  <Lock size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  Auto Screen Blur
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-normal">
                  Instantly blurs your screen if you look away or someone else sits in front of your computer monitor.
                </p>
              </div>
              <div className="pt-6 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-blue-600">
                <span>Privacy Screen Lock</span>
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>

            {/* 3. Chrome Extension */}
            <div className="group rounded-2xl sm:rounded-3xl bg-[#f8f9fa] hover:bg-white p-5 sm:p-7 border border-transparent hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[210px] sm:min-h-[250px]">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-6 shadow-sm">
                  <Layers size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  Chrome Extension
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-normal">
                  A simple Chrome extension that runs quietly in the background while you browse, study, or take exams.
                </p>
              </div>
              <div className="pt-6 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-blue-600">
                <span>Browser Add-on</span>
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>

            {/* 4. AI Face Engine */}
            <div className="group rounded-2xl sm:rounded-3xl bg-[#f8f9fa] hover:bg-white p-5 sm:p-7 border border-transparent hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[210px] sm:min-h-[250px]">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-6 shadow-sm">
                  <Cpu size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  AI Face Engine
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-normal">
                  Calculates 128 face landmark points instantly in under 30ms without storing any video or personal photos.
                </p>
              </div>
              <div className="pt-6 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-blue-600">
                <span>Smart AI Detection</span>
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>

            {/* 5. Exam Proctoring */}
            <div className="group rounded-2xl sm:rounded-3xl bg-[#f8f9fa] hover:bg-white p-5 sm:p-7 border border-transparent hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[210px] sm:min-h-[250px]">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-6 shadow-sm">
                  <GraduationCap size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  Exam Proctoring
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-normal">
                  Helps teachers and universities make sure the enrolled student is actively and honestly taking their test.
                </p>
              </div>
              <div className="pt-6 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-blue-600">
                <span>Student Monitoring</span>
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>

            {/* 6. Intruder Alerts */}
            <div className="group rounded-2xl sm:rounded-3xl bg-[#f8f9fa] hover:bg-white p-5 sm:p-7 border border-transparent hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[210px] sm:min-h-[250px]">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-6 shadow-sm">
                  <AlertTriangle size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  Intruder Alerts
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-normal">
                  Takes a quick encrypted photo if an unregistered person sits in front of the screen and alerts the admin.
                </p>
              </div>
              <div className="pt-6 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-blue-600">
                <span>Unknown Person Alert</span>
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>

            {/* 7. Organization Code */}
            <div className="group rounded-2xl sm:rounded-3xl bg-[#f8f9fa] hover:bg-white p-5 sm:p-7 border border-transparent hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[210px] sm:min-h-[250px]">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-6 shadow-sm">
                  <Building2 size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  Organization Code
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-normal">
                  Join your college or university using a code like COMSATS-2026, or leave blank to register as an individual.
                </p>
              </div>
              <div className="pt-6 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-blue-600">
                <span>University / Team Code</span>
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>

            {/* 8. Admin Dashboard */}
            <div className="group rounded-2xl sm:rounded-3xl bg-[#f8f9fa] hover:bg-white p-5 sm:p-7 border border-transparent hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[210px] sm:min-h-[250px]">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-6 shadow-sm">
                  <Activity size={22} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  Admin Dashboard
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-normal">
                  Lets administrators see live active users, check security alerts, and inspect verification records in real time.
                </p>
              </div>
              <div className="pt-6 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-blue-600">
                <span>Live Security Console</span>
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Customer Stories (Screenshot 4 Style) ─────────────────────────── */}
      <section id="stories" className="py-14 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 sm:mb-12 mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Where it fits</p>
            <h2 className="mt-2 font-editorial text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              Rooms it was made for
            </h2>
            <p className="mt-2 text-sm text-slate-600">Exams, bank desks, and remote engineering teams.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-8">
            
            {STORIES.map((story) => (
              <ProCard key={story.title} item={story} className="w-full" />
            ))}

          </div>
        </div>
      </section>

      {/* ── Ready to Get Started Call to Action ────────────────────────────── */}
      <section className="py-16 sm:py-24 px-5 sm:px-6 lg:px-8 bg-white text-center">
        <div className="max-w-4xl mx-auto space-y-5 sm:space-y-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Start here</p>
          <h2 className="font-editorial text-3xl sm:text-4xl md:text-6xl font-normal text-slate-900 tracking-tight">
            Open an account and register a face
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-3 sm:pt-4">
            <button
              onClick={() => navigate("/signup")}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/30 transition-all hover:scale-105"
            >
              Get started today
            </button>
            <a
              href="/biomonitor-extension.zip"
              download="biomonitor-extension.zip"
              className="w-full sm:w-auto text-center px-8 py-3.5 rounded-full bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm border border-slate-300 shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <Download size={16} className="text-blue-600" />
              <span>Download Extension (.zip)</span>
            </a>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="bg-white border-t border-slate-100 text-slate-600 text-xs py-10 sm:py-14 px-5 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-6 sm:gap-8 mb-8 sm:mb-12">
          <div className="col-span-2 space-y-3 sm:space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
                <ShieldCheck size={18} />
              </div>
              <span className="font-extrabold text-slate-900 text-sm sm:text-base">BioMonitor</span>
            </div>
            <p className="text-slate-500 leading-relaxed max-w-sm text-[11px] sm:text-xs">
              Efficient Biometric and Monitoring System providing zero-trust endpoint assurance and continuous facial vector authentication.
            </p>
            <div className="text-slate-400 text-[10px] sm:text-[11px]">
              Final Year Project (FYP) • Computer Science Department
            </div>
          </div>

          <div>
            <div className="font-bold text-slate-900 mb-3 uppercase tracking-wider text-[11px]">Products</div>
            <ul className="space-y-2">
              <li><a href="#products" className="hover:text-blue-600">Face Verification</a></li>
              <li><a href="#products" className="hover:text-blue-600">Auto Screen Blur</a></li>
              <li><a href="#products" className="hover:text-blue-600">Chrome Extension</a></li>
              <li><a href="#products" className="hover:text-blue-600">AI Face Engine</a></li>
            </ul>
          </div>

          <div>
            <div className="font-bold text-slate-900 mb-3 uppercase tracking-wider text-[11px]">Solutions</div>
            <ul className="space-y-2">
              <li><a href="#stories" className="hover:text-blue-600">Higher Education</a></li>
              <li><a href="#stories" className="hover:text-blue-600">Financial Services</a></li>
              <li><a href="#stories" className="hover:text-blue-600">Enterprise BPO</a></li>
              <li><a href="#stories" className="hover:text-blue-600">Exam Proctoring</a></li>
            </ul>
          </div>

          <div>
            <div className="font-bold text-slate-900 mb-3 uppercase tracking-wider text-[11px]">Portals</div>
            <ul className="space-y-2">
              <li><button onClick={() => navigate("/login")} className="hover:text-blue-600">Student Sign In</button></li>
              <li><button onClick={() => navigate("/signup")} className="hover:text-blue-600">Enrollment Portal</button></li>
              <li><button onClick={() => navigate("/admin")} className="hover:text-blue-600">Admin Console</button></li>
              <li><a href="/biomonitor-extension.zip" download className="hover:text-blue-600">Extension (.zip)</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 sm:pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-slate-400 text-[10px] sm:text-[11px] text-center sm:text-left">
          <div>
            &copy; 2026 BioMonitor EBMS. All rights reserved. Zero-Trust Autonomous Identity Assurance.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <button onClick={() => setTransModalOpen(true)} className="text-blue-600 font-bold hover:underline">
              🌐 All Languages
            </button>
            <span className="hover:text-slate-600 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-600 cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </footer>

      {/* ── Zoom Floating Virtual Agent Bubble ─────────────────────────────── */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
        {!isAgentOpen && (
          <button
            onClick={() => setIsAgentOpen(true)}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-blue-600 hover:bg-blue-500 text-white shadow-2xl flex items-center justify-center transition-transform hover:scale-105 group relative"
            title="Chat with BioMonitor AI Assistant"
          >
            <MessageSquare size={26} />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-white animate-pulse" />
          </button>
        )}
      </div>

      {/* ── AI Assistant Interactive Chat Window ───────────────────────────── */}
      <BioMonitorVirtualAgent
        isOpen={isAgentOpen}
        onClose={() => setIsAgentOpen(false)}
      />

      {/* ── Global Translation Modal (goodwayamc.online style) ─────────────── */}
      <GlobalTranslationModal
        isOpen={transModalOpen}
        onClose={() => setTransModalOpen(false)}
      />

    </div>
  );
};

export default LandingPage;
