import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Webcam from "react-webcam";
import {
  Shield,
  ShieldCheck,
  Menu,
  X,
  Activity,
  User,
  LogOut,
  Camera,
  Clock,
  AlertCircle,
  CheckCircle,
  Home,
  Settings,
  BarChart3,
  Bell,
  Loader,
  AlertTriangle,
  Eye,
  EyeOff,
  Monitor,
  Wifi,
  WifiOff,
  Volume2,
  VolumeX,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  PieChart,
  Zap,
  Lock,
  Unlock,
  Save,
  ToggleLeft,
  ToggleRight,
  Info,
  Maximize2,
  Minimize2
} from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { faceService, eventService } from "../../../services/api";
import { connectSocket, disconnectSocket, socket } from "../../../services/socket";

// Helper function to convert canvas to image blob
const captureCanvasFrame = async (webcamRef) => {
  if (!webcamRef.current) return null;
  
  try {
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return null;
    
    const blob = await fetch(imageSrc).then(res => res.blob());
    return blob;
  } catch (error) {
    console.error("Error capturing frame:", error);
    return null;
  }
};

const UserDashboard = () => {
  // ============= STATE MANAGEMENT =============
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard | live-feed | analytics | settings
  const [status, setStatus] = useState("active"); // active | locked | verifying
  const [verificationResult, setVerificationResult] = useState(null); // VALID | INVALID | NO_FACE
  const [confidence, setConfidence] = useState(0);
  const [isCapturing, setIsCapturing] = useState(true);
  const [recentEvents, setRecentEvents] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [responseTime, setResponseTime] = useState(0);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [guidance, setGuidance] = useState(null);
  const [cameraOn, setCameraOn] = useState(true);
  const [cameraKey, setCameraKey] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [forceLogout, setForceLogout] = useState(false);
  const [verifiedToday, setVerifiedToday] = useState(0);
  const [lockReason, setLockReason] = useState("");
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [responseTimeHistory, setResponseTimeHistory] = useState([]);
  const [confidenceHistory, setConfidenceHistory] = useState([]);
  const [liveFeedFullscreen, setLiveFeedFullscreen] = useState(false);
  
  // Settings state
  const [settingCaptureInterval, setSettingCaptureInterval] = useState(parseInt(import.meta.env.VITE_WEBCAM_INTERVAL || "10000") / 1000);
  const [settingMirrorCamera, setSettingMirrorCamera] = useState(true);
  const [settingShowOverlay, setSettingShowOverlay] = useState(true);
  const [settingSoundAlerts, setSettingSoundAlerts] = useState(true);
  const [settingAutoLock, setSettingAutoLock] = useState(true);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // ============= REFS =============
  const webcamRef = useRef(null);   const verificationInFlightRef = useRef(false);
  const verificationInFlightRef = useRef(false);
  const captureIntervalRef = useRef(null);
  const logoutTimeoutRef = useRef(null);
  const audioCtxRef = useRef(null);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  // ============= SOUND ALERT FUNCTION (Classic Alarm Call - Web Audio API) =============
  const playAlertSound = useCallback((type = 'invalid') => {
    if (!settingSoundAlerts) return;
    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      // Compressor for volume boost
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -3;
      compressor.knee.value = 2;
      compressor.ratio.value = 12;
      compressor.attack.value = 0.001;
      compressor.release.value = 0.05;
      compressor.connect(ctx.destination);

      // Classic alarm call: single square-wave burst at given time
      // freq: alarm frequency, startT: start time, onDur: beep on duration, gainVal: volume
      const alarmBurst = (freq, startT, onDur, gainVal = 0.55) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        // Sharp attack & release like a real alarm
        gain.gain.setValueAtTime(0, startT);
        gain.gain.linearRampToValueAtTime(gainVal, startT + 0.005);
        gain.gain.setValueAtTime(gainVal, startT + onDur - 0.005);
        gain.gain.linearRampToValueAtTime(0, startT + onDur);
        osc.connect(gain);
        gain.connect(compressor);
        osc.start(startT);
        osc.stop(startT + onDur);
      };

      // Play N bursts in a row: burstCount beeps, each onDur long, offDur gap
      const alarmGroup = (freq, startT, burstCount, onDur, offDur, gainVal = 0.55) => {
        for (let i = 0; i < burstCount; i++) {
          alarmBurst(freq, startT + i * (onDur + offDur), onDur, gainVal);
        }
        return startT + burstCount * (onDur + offDur);
      };

      const now = ctx.currentTime;

      if (type === 'noface') {
        // === NO FACE: Rapid alarm call — 4 quick beeps × 2 groups ===
        // Like a security scanner: BEEP BEEP BEEP BEEP ... BEEP BEEP BEEP BEEP
        const groupEnd = alarmGroup(960, now, 4, 0.10, 0.07, 0.6);
        alarmGroup(960, groupEnd + 0.15, 4, 0.10, 0.07, 0.6);

      } else if (type === 'invalid') {
        // === INVALID: Classic alarm call pattern — 3 beeps, pause, 3 beeps ===
        // Slightly lower pitch for "warning" feel
        const groupEnd = alarmGroup(800, now, 3, 0.12, 0.08, 0.58);
        alarmGroup(800, groupEnd + 0.20, 3, 0.12, 0.08, 0.58);

      } else if (type === 'locked') {
        // === LOCKED: Full alarm call — 3 groups of 4 beeps (like fire alarm) ===
        // GROUP 1
        let t = alarmGroup(1000, now, 4, 0.11, 0.07, 0.65);
        // Brief pause
        t += 0.18;
        // GROUP 2
        t = alarmGroup(1000, t, 4, 0.11, 0.07, 0.65);
        t += 0.18;
        // GROUP 3
        alarmGroup(1000, t, 4, 0.11, 0.07, 0.65);
      }
    } catch (err) {
      console.warn('Sound alert error:', err);
    }
  }, [settingSoundAlerts]);

  // ============= REAL-TIME SOCKET LISTENERS =============
  useEffect(() => {
    connectSocket();

    if (user?.id) {
      // Initialize user socket room
      socket.emit('user:init', user.id);

      // Listen for force logout events
      socket.on(`user:forceLogout:${user.id}`, (data) => {
        console.warn('⚠️ Force logout received:', data);
        setForceLogout(true);
        setStatus('locked');
        const reason = data?.message || '⚠️ Security Alert: Session locked';
        setLockReason(reason);

        toast.error(reason, {
          toastId: "force-logout-socket-warning",
          autoClose: 6000,
        });
        
        addEventToList({
          time: new Date().toLocaleTimeString(),
          action: reason,
          status: 'failed',
        });

        // Auto logout after 3 seconds
        if (!logoutTimeoutRef.current) {
          logoutTimeoutRef.current = setTimeout(() => {
            logout();
            navigate('/login');
          }, 3000);
        }
      });

      // Listen for regular logout events
      socket.on(`user:logout:${user.id}`, () => {
        console.log('User logout event received');
        logout();
        navigate('/login');
      });

      // Listen for real-time confidence updates (for testing/admin panel)
      socket.on(`user:confidence:${user.id}`, (data) => {
        console.log('📊 Real-time confidence update:', data);
        if (data.confidence !== undefined) {
          setConfidence(data.confidence);
        }
      });
    }

    return () => {
      if (logoutTimeoutRef.current) {
        clearTimeout(logoutTimeoutRef.current);
      }
      socket.off(`user:forceLogout:${user.id}`);
      socket.off(`user:logout:${user.id}`);
      socket.off(`user:confidence:${user.id}`);
      disconnectSocket();
    };
  }, [user?.id, logout, navigate]);

  // ============= WEBCAM CAPTURE EFFECT =============
  useEffect(() => {
    if (!isCapturing || status === "locked" || !cameraOn) return;

    const captureAndVerify = async () => {       if (verificationInFlightRef.current) return;       verificationInFlightRef.current = true;
      try {
        if (!webcamRef.current) return;

        // Capture image from webcam
        const imageSrc = webcamRef.current.getScreenshot();
        if (!imageSrc) return;

        // Convert base64 to Blob
        const blob = await fetch(imageSrc).then(res => res.blob());

        // Start timer for response time
        const startTime = Date.now();
        setStatus("verifying");

        // ============= SEND TO BACKEND =============
        // TODO: Replace with actual backend URL when Node.js is ready
        // Current: http://localhost:5000/api/verify-face
        if (!user?.id) {
          // No authenticated user available; skip verification
          return;
        }

        const response = await faceService.verifyFace(blob, user.id);

        const responseTimeMs = Date.now() - startTime;
        setResponseTime(responseTimeMs);

        // ============= HANDLE RESPONSE =============
        const { status: verifyStatus, confidence: conf, guidance: guide, forceLogout: shouldLogout } = response.data;

        setVerificationResult(verifyStatus);
        setConfidence(conf || 0);
        setGuidance(guide || null);

        if (verifyStatus === "VALID") {
          setStatus("active");
          setFailedAttempts(0);
          setVerifiedToday(prev => prev + 1);

          // Log successful verification
          const event = {
            userId: user.id,
            status: "VALID",
            confidence: conf,
            timestamp: new Date().toISOString(),
          };
          
          await eventService.logEvent(event);
          
          // Add to recent events
          addEventToList({
            time: new Date().toLocaleTimeString(),
            action: "✅ Face verified & session secured",
            status: "success",
          });
        } else if (verifyStatus === "INVALID") {
          // 🔊 Play warning sound
          playAlertSound('invalid');
          const newFailedAttempts = failedAttempts + 1;
          setFailedAttempts(newFailedAttempts);

          // Capture suspicious face image
          const suspiciousFaceBlob = await captureCanvasFrame(webcamRef);
          
          // Send suspicious face to admin
          if (suspiciousFaceBlob) {
            try {
              await faceService.reportSuspiciousFace(suspiciousFaceBlob, user.id, conf);
            } catch (error) {
              console.error("Error reporting suspicious face:", error);
            }
          }

          // Lock session after 3 failed attempts or if server says to logout
          if (newFailedAttempts >= 3 || shouldLogout) {
            setStatus("locked");
            setForceLogout(true);
            // 🔊 Play locked alarm sound
            playAlertSound('locked');
            const warningMsg = "🔴 Session locked - Unauthorized face detected";
            setLockReason(warningMsg);

            toast.error(warningMsg, {
              toastId: "unauthorized-face-warning",
              autoClose: 6000,
            });
            
            // Log threat event
            const event = {
              userId: user.id,
              status: "THREAT",
              confidence: conf,
              timestamp: new Date().toISOString(),
            };
            await eventService.logEvent(event);

            // ========== AUTO-LOGOUT ON FAILED VERIFICATION ==========
            addEventToList({
              time: new Date().toLocaleTimeString(),
              action: warningMsg,
              status: "failed",
            });

            // Wait a brief moment for UI update, then logout
            logoutTimeoutRef.current = setTimeout(() => {
              logout();
              navigate("/login");
            }, 3000);
            
            return; // Exit early, don't continue
          } else {
            setStatus("active");
          }

          // Log failed verification
          const event = {
            userId: user.id,
            status: "INVALID",
            confidence: conf,
            timestamp: new Date().toISOString(),
          };
          await eventService.logEvent(event);

          addEventToList({
            time: new Date().toLocaleTimeString(),
            action: `⚠️ Unauthorized face detected (${newFailedAttempts}/3 attempts)`,
            status: "failed",
          });
        } else if (verifyStatus === "NO_FACE") {
          // ==================== IMMEDIATE NO-FACE LOCK & WARNING ====================
          // When no face is detected, IMMEDIATELY show warning and lock the session
          console.warn("⚠️ NO_FACE detected: Immediately locking session with warning!");
          // 🔊 Play 3 rapid beeps for no-face alert
          playAlertSound('noface');
          setStatus("locked");
          setForceLogout(true);
          const warningMsg = "⚠️ Security Warning: No face detected! Session has been locked immediately.";
          setLockReason(warningMsg);

          toast.error(warningMsg, {
            toastId: "no-face-lock-warning",
            autoClose: 6000,
          });

          // Log NO_FACE event
          const event = {
            userId: user.id,
            status: "NO_FACE",
            confidence: 0,
            timestamp: new Date().toISOString(),
          };
          try {
            await eventService.logEvent(event);
          } catch (e) {
            console.error("Error logging NO_FACE event:", e);
          }

          addEventToList({
            time: new Date().toLocaleTimeString(),
            action: "⚠️ No face detected - Session locked immediately",
            status: "failed",
          });

          // Terminate/redirect after brief delay allowing user to clearly see the warning
          logoutTimeoutRef.current = setTimeout(() => {
            logout();
            navigate("/login");
          }, 3000);

          return;
        }
      } catch (error) {
        console.error("Verification error:", error);
        console.error("Error details:", error.response?.data || error.message);
        console.error("Request method:", error.config?.method);
        console.error("Request URL:", error.config?.url);
        setStatus("active");
        
        addEventToList({
          time: new Date().toLocaleTimeString(),
          action: "Verification error - retrying",
          status: "error",
        });
      }
    };

    // Capture every 7-10 seconds (configurable, default 10s to avoid timeouts)
    const captureInterval = parseInt(import.meta.env.VITE_WEBCAM_INTERVAL || "10000");
    captureIntervalRef.current = setInterval(captureAndVerify, captureInterval);

    return () => {
      if (captureIntervalRef.current) {
        clearInterval(captureIntervalRef.current);
      }
    };
  }, [isCapturing, status, user?.id, cameraOn, playAlertSound]);

  // ============= LOAD RECENT EVENTS =============
  useEffect(() => {
    const loadEvents = async () => {
      if (!user?.id) return;
      try {
        const response = await eventService.getUserEvents(user.id, 50); // Get more events to correctly calculate 'Today'
        const events = response.data.events || [];
        
        // Store all events for analytics
        setAllEvents(events);
        
        setRecentEvents(
          events.slice(0, 5).map((event) => ({
            time: new Date(event.timestamp).toLocaleTimeString(),
            action: `${event.eventType || 'Authentication'} (${event.status})`,
            status: event.status === "VALID" ? "success" : event.status === "INVALID" ? "failed" : "info",
          }))
        );

        // Count Verified Today dynamically
        const todayStr = new Date().toDateString();
        const countToday = events.filter(e => e.status === "VALID" && new Date(e.timestamp).toDateString() === todayStr).length;
        setVerifiedToday(countToday);
      } catch (error) {
        console.error("Error loading recent events:", error);
        // Don't show error to user, just log it - this is a non-critical feature
        // Set empty recent events to avoid placeholder
        setRecentEvents([]);
        setAllEvents([]);
      }
    };
    
    // Load events once on mount
    loadEvents();
    
    // Optional: Reload every 30 seconds if user is idle
    const eventReloadInterval = setInterval(loadEvents, 30000);
    
    return () => {
      if (eventReloadInterval) clearInterval(eventReloadInterval);
    };
  }, [user?.id]);

  // ============= HELPER FUNCTIONS =============
  const addEventToList = (newEvent) => {
    setRecentEvents(prev => [newEvent, ...prev.slice(0, 4)]);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleCapture = () => {
    setIsCapturing((prev) => !prev);
  };

  const stopCamera = () => {
    if (webcamRef.current?.stream) {
      webcamRef.current.stream.getTracks().forEach((track) => track.stop());
    }
    setCameraOn(false);
  };

  const startCamera = () => {
    setCameraOn(true);
    setCameraKey((prev) => prev + 1);
  };

  const stats = [
    { icon: CheckCircle, label: "Verified Today", value: `${verifiedToday}`, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { icon: Clock, label: "Response Time", value: `${responseTime}ms`, color: "text-blue-400", bg: "bg-blue-500/10" },
    { icon: Activity, label: "Failed Attempts", value: `${failedAttempts}/3`, color: failedAttempts >= 2 ? "text-red-400" : "text-cyan-400", bg: failedAttempts >= 2 ? "bg-red-500/10" : "bg-cyan-500/10" },
  ];

  const telemetryData = [
    { label: "Recognition Time", value: `${responseTime}ms`, icon: "⚡" },
    { label: "Confidence Score", value: `${Math.round(confidence)}%`, icon: "✓" },
    { label: "Status", value: status === "locked" ? "LOCKED" : status === "verifying" ? "VERIFYING" : "Active", icon: "●" },
  ];

  const navItems = [
    { icon: Home, label: "Dashboard", tab: "dashboard" },
    { icon: Camera, label: "Live Feed", tab: "live-feed" },
    { icon: BarChart3, label: "Analytics", tab: "analytics" },
    { icon: Settings, label: "Settings", tab: "settings" },
  ];

  // Track response time & confidence history for analytics charts
  useEffect(() => {
    if (responseTime > 0) {
      setResponseTimeHistory(prev => [...prev.slice(-19), { time: new Date().toLocaleTimeString(), value: responseTime }]);
    }
  }, [responseTime]);

  useEffect(() => {
    if (confidence > 0) {
      setConfidenceHistory(prev => [...prev.slice(-19), { time: new Date().toLocaleTimeString(), value: Math.round(confidence) }]);
    }
  }, [confidence]);

  // ============= ANALYTICS COMPUTED DATA =============
  const analyticsData = useMemo(() => {
    const todayStr = new Date().toDateString();
    const todayEvents = allEvents.filter(e => new Date(e.timestamp).toDateString() === todayStr);
    const validCount = allEvents.filter(e => e.status === "VALID").length;
    const invalidCount = allEvents.filter(e => e.status === "INVALID").length;
    const noFaceCount = allEvents.filter(e => e.status === "NO_FACE").length;
    const totalCount = allEvents.length;
    const successRate = totalCount > 0 ? Math.round((validCount / totalCount) * 100) : 0;
    
    // Group by hour for today
    const hourlyData = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
    todayEvents.forEach(e => {
      const hour = new Date(e.timestamp).getHours();
      hourlyData[hour].count++;
    });

    // Last 7 days breakdown
    const dailyData = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dayStr = d.toDateString();
      const dayEvents = allEvents.filter(e => new Date(e.timestamp).toDateString() === dayStr);
      return {
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        valid: dayEvents.filter(e => e.status === "VALID").length,
        invalid: dayEvents.filter(e => e.status === "INVALID").length,
        noFace: dayEvents.filter(e => e.status === "NO_FACE").length,
      };
    });

    return { validCount, invalidCount, noFaceCount, totalCount, successRate, hourlyData, dailyData, todayEvents };
  }, [allEvents]);

  // Settings save handler
  const handleSaveSettings = useCallback(() => {
    setSettingsSaved(true);
    toast.success("Settings saved successfully!", { toastId: "settings-saved", autoClose: 2000 });
    setTimeout(() => setSettingsSaved(false), 2000);
  }, []);

  // ============= TOP BAR TITLE PER TAB =============
  const tabTitles = {
    "dashboard": "Live Face Authentication",
    "live-feed": "Live Camera Feed",
    "analytics": "Verification Analytics",
    "settings": "System Settings",
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white overflow-hidden flex">

      {/* ============= SIDEBAR ============= */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-900/80 backdrop-blur-xl border-r border-white/10 flex flex-col transition-all duration-300 fixed h-full z-40 lg:relative`}>
        
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <div className="flex items-center gap-3 w-full">
            <div className={`p-2 bg-gradient-to-br rounded-xl ${status === "locked" ? "from-red-600 to-red-700" : "from-blue-600 to-blue-700"}`}>
              <Shield className="text-white" size={24} />
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold truncate">FaceShield</h2>
                <p className={`text-xs truncate ${status === "locked" ? "text-red-400" : "text-slate-400"}`}>
                  {status === "locked" ? "Session Locked" : "Biometric System"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-2">
          {navItems.map((item, idx) => (
            <button
              key={idx}
              onClick={() => setActiveTab(item.tab)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activeTab === item.tab
                  ? "bg-blue-600/20 border border-blue-500/30 text-blue-400 shadow-lg shadow-blue-500/5"
                  : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
              }`}
            >
              <item.icon size={20} className="flex-shrink-0" />
              {sidebarOpen && <span className="truncate">{item.label}</span>}
              {sidebarOpen && activeTab === item.tab && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              )}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={20} className="flex-shrink-0" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* ============= MAIN CONTENT ============= */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Bar */}
        <div className="h-20 border-b border-white/10 bg-slate-900/50 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="text-xl font-bold">{tabTitles[activeTab]}</h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Status Badge */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${
              status === "locked"
                ? "border-red-500/30 bg-red-500/10 text-red-400"
                : status === "verifying"
                ? "border-yellow-500/30 bg-yellow-500/10 text-yellow-400"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
            }`}>
              {status === "locked" ? (
                <AlertCircle size={18} />
              ) : status === "verifying" ? (
                <Loader size={18} className="animate-spin" />
              ) : (
                <ShieldCheck size={18} />
              )}
              <span className="text-sm font-semibold">
                {status === "locked" ? "Session Locked" : status === "verifying" ? "Verifying..." : "Secure"}
              </span>
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
              >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <User size={16} />
              </div>
              <span className="text-sm font-medium">{user?.username || "User"}</span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-slate-900/90 border border-white/10 rounded-xl shadow-xl p-3 z-50">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Profile</p>
                  <div className="text-sm text-slate-300 mb-3">
                    <div>{user?.username || "User"}</div>
                    <div className="text-xs text-slate-500">{user?.email || "—"}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-all text-sm"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ============= SESSION LOCKED BANNER ============= */}
        {status === "locked" && (
          <div className="bg-red-950/80 border-b border-red-500/60 px-6 py-4 flex items-center justify-between animate-pulse">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-400 flex-shrink-0 animate-bounce" size={28} />
              <div>
                <p className="text-red-400 font-bold text-base">⚠️ Session Locked</p>
                <p className="text-sm text-red-200">
                  {lockReason || "Biometric verification failed or face missing. Session locked for security."}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-red-600/30 cursor-pointer"
            >
              Return to Login
            </button>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">

            {/* ============================= DASHBOARD TAB ============================= */}
            {activeTab === "dashboard" && (
              <>
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {stats.map((stat, idx) => (
                    <div key={idx} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:border-white/20 transition-all hover:bg-white/[0.08]">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`p-2 sm:p-3 rounded-lg sm:rounded-xl ${stat.bg}`}>
                          <stat.icon className={`${stat.color}`} size={20} />
                        </div>
                      </div>
                      <p className="text-slate-400 text-xs sm:text-sm mb-1">{stat.label}</p>
                      <p className={`text-xl sm:text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                  ))}
                </div>

                {/* Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                  {/* Camera Feed */}
                  <div className="lg:col-span-2">
                    <div className={`bg-white/5 backdrop-blur-xl border rounded-xl sm:rounded-2xl overflow-hidden h-64 sm:h-80 lg:h-96 relative group transition-all ${
                      status === "locked" ? "border-red-500/50" : "border-white/10"
                    }`}>
                      {permissionDenied ? (
                        <div className="absolute inset-0 z-30 bg-red-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center border-2 border-red-500/50">
                          <div className="p-4 bg-red-500/20 border border-red-500/60 rounded-full mb-3 text-red-400 animate-pulse shadow-lg shadow-red-500/30">
                            <AlertTriangle size={42} className="animate-bounce" />
                          </div>
                          <h4 className="text-xl font-extrabold text-red-400 mb-2 tracking-wide uppercase">
                            Webcam Blocked / Camera Permission Denied
                          </h4>
                          <p className="text-sm text-red-200/90 max-w-md mb-4 leading-relaxed font-medium">
                            The browser or operating system has denied camera access. Please grant camera permissions via the browser address bar icon to resume biometric monitoring.
                          </p>
                          <button
                            onClick={() => {
                              setPermissionDenied(false);
                              startCamera();
                            }}
                            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-red-600/40 cursor-pointer"
                          >
                            Retry Camera Access
                          </button>
                        </div>
                      ) : null}

                      {cameraOn ? (
                        <Webcam
                          key={cameraKey}
                          ref={webcamRef}
                          className="w-full h-full object-cover"
                          mirrored={settingMirrorCamera}
                          screenshotFormat="image/jpeg"
                          videoConstraints={{ facingMode: "user" }}
                          onUserMedia={() => setPermissionDenied(false)}
                          onUserMediaError={(err) => {
                            console.error("Webcam permission/access error:", err);
                            setPermissionDenied(true);
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2 bg-slate-900/60">
                          <Camera size={32} className="text-slate-600" />
                          <p className="text-sm font-medium">Webcam Disabled (Camera is OFF)</p>
                          <button
                            onClick={startCamera}
                            className="px-3 py-1 bg-blue-600/30 hover:bg-blue-600/50 text-blue-400 border border-blue-500/30 rounded-lg text-xs transition-all"
                          >
                            Enable Camera
                          </button>
                        </div>
                      )}

                      {/* Overlay */}
                      {settingShowOverlay && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className={`w-56 h-56 border-2 rounded-full animate-pulse group-hover:border-opacity-60 transition-all ${
                            status === "locked"
                              ? "border-red-500/40 group-hover:border-red-500/60"
                              : verificationResult === "VALID"
                              ? "border-emerald-500/40 group-hover:border-emerald-500/60"
                              : verificationResult === "INVALID"
                              ? "border-red-500/40 group-hover:border-red-500/60"
                              : "border-blue-500/40 group-hover:border-blue-500/60"
                          }`} />
                        </div>
                      )}

                      {/* Session Locked Overlay */}
                      {status === "locked" && !permissionDenied && (
                        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
                          <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-full mb-3 animate-pulse shadow-lg shadow-red-500/20">
                            <AlertTriangle size={40} className="text-red-400 animate-bounce" />
                          </div>
                          <h3 className="text-xl font-bold text-red-400 tracking-wider">⚠️ SESSION LOCKED</h3>
                          <p className="text-sm text-red-200 mt-2 max-w-md font-medium">
                            {lockReason || "No face detected in webcam! Continuous biometric monitoring requires face visibility at all times."}
                          </p>
                          <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                            <Loader size={14} className="animate-spin text-red-400" />
                            <span>Redirecting to login screen...</span>
                          </div>
                        </div>
                      )}

                      {/* Status Overlay */}
                      {verificationResult && status !== "locked" && (
                        <div className={`absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity`}>
                          <div className={`text-center text-2xl font-bold ${
                            verificationResult === "VALID" ? "text-emerald-400" : "text-red-400"
                          }`}>
                            {verificationResult}
                          </div>
                        </div>
                      )}

                      {/* Camera Label */}
                      <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-slate-950/80 backdrop-blur px-4 py-2 rounded-xl text-sm font-medium">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                        Live Camera Feed
                      </div>

                      {/* Recording Indicator */}
                      <div className="absolute top-4 right-4 flex items-center gap-2 bg-slate-950/80 backdrop-blur px-4 py-2 rounded-xl text-sm">
                        {isCapturing ? (
                          <>
                            <Camera size={16} className="text-red-400" />
                            <span className="text-red-400">Capturing</span>
                          </>
                        ) : (
                          <>
                            <Camera size={16} className="text-slate-400" />
                            <span className="text-slate-400">Paused</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="mt-3 sm:mt-4 flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
                      <button
                        onClick={toggleCapture}
                        className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-medium transition-all"
                      >
                        {isCapturing ? "Pause Capture" : "Resume Capture"}
                      </button>
                      {cameraOn ? (
                        <button
                          onClick={stopCamera}
                          className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs sm:text-sm font-medium text-red-400 transition-all"
                        >
                          Stop Camera
                        </button>
                      ) : (
                        <button
                          onClick={startCamera}
                          className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-xs sm:text-sm font-medium text-emerald-400 transition-all"
                        >
                          Start Camera
                        </button>
                      )}
                    </div>

                    {/* Guidance */}
                    <div className="mt-3 sm:mt-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4">
                      <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">Live Guidance</p>
                      <p className="text-xs sm:text-sm text-slate-300">
                        {verificationResult === "NO_FACE" 
                          ? "User not fully registered or face missing. Please re-register your face!" 
                          : (guidance?.message || "Align your face within the frame for verification.")
                        }
                      </p>
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>Confidence</span>
                          <span>{Math.round(confidence)}%</span>
                        </div>
                        <div className="mt-1 h-2 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${confidence >= 60 ? "bg-emerald-500" : confidence >= 45 ? "bg-amber-500" : "bg-red-500"}`}
                            style={{ width: `${Math.min(Math.max(confidence, 0), 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Panel */}
                  <div className="flex flex-col gap-4 sm:gap-6">
                    {/* Telemetry Card */}
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                        <Activity size={16} className="text-blue-400" />
                        System Telemetry
                      </h3>
                      <div className="space-y-3 sm:space-y-4">
                        {telemetryData.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center pb-3 sm:pb-4 border-b border-white/5 last:pb-0 last:border-0">
                            <span className="text-slate-400 text-xs sm:text-sm">{item.label}</span>
                            <span className={`font-semibold text-sm sm:text-base ${
                              item.label === "Status" && status === "locked" ? "text-red-400" : "text-blue-400"
                            }`}>
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent Activity Logs */}
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-6 flex-1 flex flex-col">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                        <Bell size={16} className="text-cyan-400" />
                        Recent Activity
                      </h3>
                      <div className="space-y-2 sm:space-y-3 flex-1 overflow-auto">
                        {recentEvents.length > 0 ? (
                          recentEvents.map((event, idx) => (
                            <div key={idx} className={`p-2 sm:p-3 rounded-lg border transition-all ${
                              event.status === "success"
                                ? "bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-500/50"
                                : event.status === "failed"
                                ? "bg-red-500/10 border-red-500/30 hover:border-red-500/50"
                                : "bg-white/5 border-white/10 hover:border-white/20"
                            }`}>
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs sm:text-sm text-slate-300 truncate">{event.action}</p>
                                  <p className="text-xs text-slate-500 mt-0.5">{event.time}</p>
                                </div>
                                {event.status === "success" ? (
                                  <CheckCircle size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                                ) : event.status === "failed" ? (
                                  <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                                ) : (
                                  <Clock size={16} className="text-slate-400 flex-shrink-0 mt-0.5" />
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-slate-500 text-xs sm:text-sm text-center py-4">No activity yet...</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ============================= LIVE FEED TAB ============================= */}
            {activeTab === "live-feed" && (
              <>
                {/* Live Feed Header Controls */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      cameraOn ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : "bg-red-500/15 text-red-400 border border-red-500/30"
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${cameraOn ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
                      {cameraOn ? "Camera Active" : "Camera Off"}
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      isCapturing ? "bg-blue-500/15 text-blue-400 border border-blue-500/30" : "bg-slate-500/15 text-slate-400 border border-slate-500/30"
                    }`}>
                      {isCapturing ? <Eye size={14} /> : <EyeOff size={14} />}
                      {isCapturing ? "Monitoring" : "Paused"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={toggleCapture}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                        isCapturing 
                          ? "bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25"
                          : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25"
                      }`}
                    >
                      {isCapturing ? "Pause Monitoring" : "Resume Monitoring"}
                    </button>
                    <button
                      onClick={() => setLiveFeedFullscreen(!liveFeedFullscreen)}
                      className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                    >
                      {liveFeedFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                    </button>
                    <button
                      onClick={cameraOn ? stopCamera : startCamera}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                        cameraOn
                          ? "bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25"
                          : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25"
                      }`}
                    >
                      {cameraOn ? "Stop Camera" : "Start Camera"}
                    </button>
                  </div>
                </div>

                {/* Full-Width Live Feed */}
                <div className={`bg-white/5 backdrop-blur-xl border rounded-2xl overflow-hidden relative group transition-all ${
                  liveFeedFullscreen ? "h-[calc(100vh-260px)]" : "h-[420px] sm:h-[500px]"
                } ${
                  status === "locked" ? "border-red-500/50" : "border-white/10"
                }`}>
                  {permissionDenied ? (
                    <div className="absolute inset-0 z-30 bg-red-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center border-2 border-red-500/50">
                      <div className="p-4 bg-red-500/20 border border-red-500/60 rounded-full mb-3 text-red-400 animate-pulse shadow-lg shadow-red-500/30">
                        <AlertTriangle size={42} className="animate-bounce" />
                      </div>
                      <h4 className="text-xl font-extrabold text-red-400 mb-2 tracking-wide uppercase">Camera Permission Denied</h4>
                      <p className="text-sm text-red-200/90 max-w-md mb-4 leading-relaxed font-medium">
                        Grant camera permissions via the browser address bar icon to resume monitoring.
                      </p>
                      <button
                        onClick={() => { setPermissionDenied(false); startCamera(); }}
                        className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-red-600/40 cursor-pointer"
                      >
                        Retry Camera Access
                      </button>
                    </div>
                  ) : null}

                  {cameraOn ? (
                    <Webcam
                      key={cameraKey + 100}
                      ref={webcamRef}
                      className="w-full h-full object-cover"
                      mirrored={settingMirrorCamera}
                      screenshotFormat="image/jpeg"
                      videoConstraints={{ facingMode: "user" }}
                      onUserMedia={() => setPermissionDenied(false)}
                      onUserMediaError={(err) => {
                        console.error("Webcam permission/access error:", err);
                        setPermissionDenied(true);
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-3 bg-slate-900/60">
                      <Camera size={48} className="text-slate-600" />
                      <p className="text-base font-medium">Camera is turned off</p>
                      <button onClick={startCamera} className="px-4 py-2 bg-blue-600/30 hover:bg-blue-600/50 text-blue-400 border border-blue-500/30 rounded-lg text-sm transition-all">
                        Enable Camera
                      </button>
                    </div>
                  )}

                  {/* Session Locked Overlay */}
                  {status === "locked" && !permissionDenied && (
                    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
                      <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-full mb-3 animate-pulse shadow-lg shadow-red-500/20">
                        <AlertTriangle size={40} className="text-red-400 animate-bounce" />
                      </div>
                      <h3 className="text-xl font-bold text-red-400 tracking-wider">⚠️ SESSION LOCKED</h3>
                      <p className="text-sm text-red-200 mt-2 max-w-md font-medium">
                        {lockReason || "Session locked due to biometric verification failure."}
                      </p>
                    </div>
                  )}

                  {/* Face Detection Overlay */}
                  {settingShowOverlay && cameraOn && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className={`w-64 h-64 border-2 rounded-full animate-pulse transition-all ${
                        status === "locked" ? "border-red-500/40"
                          : verificationResult === "VALID" ? "border-emerald-500/50"
                          : verificationResult === "INVALID" ? "border-red-500/50"
                          : "border-blue-500/40"
                      }`} />
                    </div>
                  )}

                  {/* Live Feed HUD */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    <div className="bg-slate-950/80 backdrop-blur px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      LIVE
                    </div>
                    <div className="bg-slate-950/80 backdrop-blur px-4 py-2 rounded-xl text-xs">
                      <span className="text-slate-400">Confidence: </span>
                      <span className={`font-bold ${confidence >= 60 ? "text-emerald-400" : confidence >= 45 ? "text-amber-400" : "text-red-400"}`}>
                        {Math.round(confidence)}%
                      </span>
                    </div>
                  </div>

                  <div className="absolute top-4 right-4 flex flex-col gap-2">
                    <div className={`bg-slate-950/80 backdrop-blur px-4 py-2 rounded-xl text-xs font-semibold ${
                      verificationResult === "VALID" ? "text-emerald-400" : verificationResult === "INVALID" ? "text-red-400" : "text-blue-400"
                    }`}>
                      {verificationResult || "Waiting..."}
                    </div>
                    <div className="bg-slate-950/80 backdrop-blur px-4 py-2 rounded-xl text-xs">
                      <span className="text-slate-400">Response: </span>
                      <span className="text-blue-400 font-bold">{responseTime}ms</span>
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur px-4 py-2 rounded-xl text-xs">
                    <span className="text-slate-400">User: </span>
                    <span className="text-white font-semibold">{user?.username || "Unknown"}</span>
                  </div>
                  <div className="absolute bottom-4 right-4 bg-slate-950/80 backdrop-blur px-4 py-2 rounded-xl text-xs">
                    <span className="text-slate-400">{new Date().toLocaleTimeString()}</span>
                  </div>
                </div>

                {/* Live Feed Stats Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                  {[
                    { label: "Confidence", value: `${Math.round(confidence)}%`, icon: ShieldCheck, color: confidence >= 60 ? "text-emerald-400" : "text-amber-400" },
                    { label: "Response Time", value: `${responseTime}ms`, icon: Zap, color: "text-blue-400" },
                    { label: "Failed Attempts", value: `${failedAttempts}/3`, icon: AlertCircle, color: failedAttempts >= 2 ? "text-red-400" : "text-cyan-400" },
                    { label: "Session Status", value: status === "locked" ? "LOCKED" : "Active", icon: status === "locked" ? Lock : Unlock, color: status === "locked" ? "text-red-400" : "text-emerald-400" },
                  ].map((s, i) => (
                    <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-white/20 transition-all">
                      <div className="flex items-center gap-2 mb-2">
                        <s.icon size={16} className={s.color} />
                        <span className="text-xs text-slate-400">{s.label}</span>
                      </div>
                      <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ============================= ANALYTICS TAB ============================= */}
            {activeTab === "analytics" && (
              <>
                {/* Analytics Overview Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {[
                    { label: "Total Verifications", value: analyticsData.totalCount, icon: Activity, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
                    { label: "Successful", value: analyticsData.validCount, icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
                    { label: "Failed", value: analyticsData.invalidCount, icon: AlertCircle, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
                    { label: "Success Rate", value: `${analyticsData.successRate}%`, icon: TrendingUp, color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20" },
                  ].map((card, idx) => (
                    <div key={idx} className={`bg-white/5 backdrop-blur-xl border ${card.border} rounded-2xl p-5 hover:bg-white/[0.08] transition-all group`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className={`p-2.5 rounded-xl ${card.bg}`}>
                          <card.icon className={card.color} size={20} />
                        </div>
                      </div>
                      <p className="text-slate-400 text-xs mb-1">{card.label}</p>
                      <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  {/* Verification Distribution - Visual Bar Chart */}
                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-sm font-bold text-slate-300 mb-5 flex items-center gap-2">
                      <PieChart size={16} className="text-purple-400" />
                      Verification Distribution
                    </h3>
                    <div className="space-y-4">
                      {[
                        { label: "Valid", count: analyticsData.validCount, color: "bg-emerald-500", textColor: "text-emerald-400" },
                        { label: "Invalid", count: analyticsData.invalidCount, color: "bg-red-500", textColor: "text-red-400" },
                        { label: "No Face", count: analyticsData.noFaceCount, color: "bg-amber-500", textColor: "text-amber-400" },
                      ].map((item, idx) => {
                        const pct = analyticsData.totalCount > 0 ? (item.count / analyticsData.totalCount) * 100 : 0;
                        return (
                          <div key={idx}>
                            <div className="flex justify-between items-center mb-1.5">
                              <span className={`text-sm font-medium ${item.textColor}`}>{item.label}</span>
                              <span className="text-xs text-slate-400">{item.count} ({Math.round(pct)}%)</span>
                            </div>
                            <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                              <div className={`h-full ${item.color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Visual Donut */}
                    <div className="mt-6 flex items-center justify-center">
                      <div className="relative w-32 h-32">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                          {(() => {
                            const total = analyticsData.totalCount || 1;
                            const validPct = (analyticsData.validCount / total) * 251.2;
                            const invalidPct = (analyticsData.invalidCount / total) * 251.2;
                            const noFacePct = (analyticsData.noFaceCount / total) * 251.2;
                            return (
                              <>
                                <circle cx="50" cy="50" r="40" fill="none" stroke="#10b981" strokeWidth="12" strokeDasharray={`${validPct} 251.2`} strokeDashoffset="0" className="transition-all duration-700" />
                                <circle cx="50" cy="50" r="40" fill="none" stroke="#ef4444" strokeWidth="12" strokeDasharray={`${invalidPct} 251.2`} strokeDashoffset={`${-validPct}`} className="transition-all duration-700" />
                                <circle cx="50" cy="50" r="40" fill="none" stroke="#f59e0b" strokeWidth="12" strokeDasharray={`${noFacePct} 251.2`} strokeDashoffset={`${-(validPct + invalidPct)}`} className="transition-all duration-700" />
                              </>
                            );
                          })()}
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <p className="text-2xl font-bold text-white">{analyticsData.successRate}%</p>
                            <p className="text-[10px] text-slate-400">Success</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Weekly Activity Bar Chart */}
                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-sm font-bold text-slate-300 mb-5 flex items-center gap-2">
                      <BarChart3 size={16} className="text-blue-400" />
                      Weekly Activity
                    </h3>
                    <div className="flex items-end gap-2 h-48">
                      {analyticsData.dailyData.map((day, idx) => {
                        const maxCount = Math.max(...analyticsData.dailyData.map(d => d.valid + d.invalid + d.noFace), 1);
                        const total = day.valid + day.invalid + day.noFace;
                        const heightPct = (total / maxCount) * 100;
                        const validH = total > 0 ? (day.valid / total) * heightPct : 0;
                        const invalidH = total > 0 ? (day.invalid / total) * heightPct : 0;
                        const noFaceH = total > 0 ? (day.noFace / total) * heightPct : 0;
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                            <div className="text-[10px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">{total}</div>
                            <div className="w-full flex flex-col-reverse gap-0.5" style={{ height: `${Math.max(heightPct, 2)}%` }}>
                              {validH > 0 && <div className="bg-emerald-500/80 rounded-sm transition-all duration-500" style={{ height: `${(validH / heightPct) * 100}%` }} />}
                              {invalidH > 0 && <div className="bg-red-500/80 rounded-sm transition-all duration-500" style={{ height: `${(invalidH / heightPct) * 100}%` }} />}
                              {noFaceH > 0 && <div className="bg-amber-500/80 rounded-sm transition-all duration-500" style={{ height: `${(noFaceH / heightPct) * 100}%` }} />}
                              {total === 0 && <div className="bg-white/5 rounded-sm w-full min-h-[4px]" />}
                            </div>
                            <span className="text-[10px] text-slate-500 mt-1">{day.day}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-4 mt-4 justify-center">
                      {[
                        { label: "Valid", color: "bg-emerald-500" },
                        { label: "Invalid", color: "bg-red-500" },
                        { label: "No Face", color: "bg-amber-500" },
                      ].map((legend, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-xs text-slate-400">
                          <div className={`w-2.5 h-2.5 rounded-sm ${legend.color}`} />
                          {legend.label}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Response Time & Confidence History */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  {/* Response Time Trend */}
                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                      <Zap size={16} className="text-amber-400" />
                      Response Time Trend
                    </h3>
                    {responseTimeHistory.length > 0 ? (
                      <div className="flex items-end gap-1 h-32">
                        {responseTimeHistory.map((entry, idx) => {
                          const maxVal = Math.max(...responseTimeHistory.map(e => e.value), 1);
                          const hPct = (entry.value / maxVal) * 100;
                          return (
                            <div key={idx} className="flex-1 group relative flex flex-col items-center justify-end h-full">
                              <div className="absolute -top-5 text-[9px] text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{entry.value}ms</div>
                              <div className="w-full bg-blue-500/60 hover:bg-blue-400/80 rounded-sm transition-all duration-300" style={{ height: `${Math.max(hPct, 3)}%` }} />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="h-32 flex items-center justify-center text-xs text-slate-500">
                        Waiting for data... Verifications will appear here.
                      </div>
                    )}
                  </div>

                  {/* Confidence Score Trend */}
                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                      <TrendingUp size={16} className="text-emerald-400" />
                      Confidence Score Trend
                    </h3>
                    {confidenceHistory.length > 0 ? (
                      <div className="flex items-end gap-1 h-32">
                        {confidenceHistory.map((entry, idx) => {
                          const hPct = entry.value;
                          return (
                            <div key={idx} className="flex-1 group relative flex flex-col items-center justify-end h-full">
                              <div className="absolute -top-5 text-[9px] text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{entry.value}%</div>
                              <div className={`w-full rounded-sm transition-all duration-300 ${
                                entry.value >= 60 ? "bg-emerald-500/60 hover:bg-emerald-400/80" : entry.value >= 45 ? "bg-amber-500/60 hover:bg-amber-400/80" : "bg-red-500/60 hover:bg-red-400/80"
                              }`} style={{ height: `${Math.max(hPct, 3)}%` }} />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="h-32 flex items-center justify-center text-xs text-slate-500">
                        Waiting for data... Verifications will appear here.
                      </div>
                    )}
                  </div>
                </div>

                {/* Full Event Log Table */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6">
                  <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                    <Bell size={16} className="text-cyan-400" />
                    Complete Verification Log
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="text-left py-3 px-3 text-xs text-slate-400 font-medium">Time</th>
                          <th className="text-left py-3 px-3 text-xs text-slate-400 font-medium">Status</th>
                          <th className="text-left py-3 px-3 text-xs text-slate-400 font-medium">Confidence</th>
                          <th className="text-left py-3 px-3 text-xs text-slate-400 font-medium">Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allEvents.length > 0 ? allEvents.slice(0, 15).map((event, idx) => (
                          <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-2.5 px-3 text-xs text-slate-300">{new Date(event.timestamp).toLocaleString()}</td>
                            <td className="py-2.5 px-3">
                              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                                event.status === "VALID" ? "bg-emerald-500/15 text-emerald-400"
                                : event.status === "INVALID" ? "bg-red-500/15 text-red-400"
                                : "bg-amber-500/15 text-amber-400"
                              }`}>
                                {event.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-xs text-slate-300">{event.confidence != null ? `${Math.round(event.confidence)}%` : "—"}</td>
                            <td className="py-2.5 px-3 text-xs text-slate-400">{event.eventType || "Authentication"}</td>
                          </tr>
                        )) : (
                          <tr>
                            <td colSpan="4" className="py-8 text-center text-xs text-slate-500">No verification events recorded yet.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* ============================= SETTINGS TAB ============================= */}
            {activeTab === "settings" && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">

                  {/* Camera Settings */}
                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-sm font-bold text-slate-300 mb-5 flex items-center gap-2">
                      <Camera size={16} className="text-blue-400" />
                      Camera Settings
                    </h3>
                    <div className="space-y-5">
                      {/* Mirror Camera */}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-300 font-medium">Mirror Camera</p>
                          <p className="text-xs text-slate-500">Flip the webcam feed horizontally</p>
                        </div>
                        <button
                          onClick={() => setSettingMirrorCamera(!settingMirrorCamera)}
                          className={`p-1 rounded-full transition-all ${settingMirrorCamera ? "text-blue-400" : "text-slate-500"}`}
                        >
                          {settingMirrorCamera ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                        </button>
                      </div>

                      {/* Show Overlay */}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-300 font-medium">Face Detection Overlay</p>
                          <p className="text-xs text-slate-500">Show circular face detection guide</p>
                        </div>
                        <button
                          onClick={() => setSettingShowOverlay(!settingShowOverlay)}
                          className={`p-1 rounded-full transition-all ${settingShowOverlay ? "text-blue-400" : "text-slate-500"}`}
                        >
                          {settingShowOverlay ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                        </button>
                      </div>

                      {/* Camera Status */}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-300 font-medium">Camera Status</p>
                          <p className="text-xs text-slate-500">{cameraOn ? "Camera is currently active" : "Camera is turned off"}</p>
                        </div>
                        <button
                          onClick={cameraOn ? stopCamera : startCamera}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                            cameraOn
                              ? "bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25"
                              : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25"
                          }`}
                        >
                          {cameraOn ? "Turn Off" : "Turn On"}
                        </button>
                      </div>

                      {/* Capture Interval */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="text-sm text-slate-300 font-medium">Capture Interval</p>
                            <p className="text-xs text-slate-500">Time between automatic verifications</p>
                          </div>
                          <span className="text-sm font-bold text-blue-400">{settingCaptureInterval}s</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="30"
                          value={settingCaptureInterval}
                          onChange={(e) => setSettingCaptureInterval(parseInt(e.target.value))}
                          className="w-full h-1.5 rounded-full bg-white/10 appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                          <span>5s</span>
                          <span>15s</span>
                          <span>30s</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Security Settings */}
                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-sm font-bold text-slate-300 mb-5 flex items-center gap-2">
                      <Shield size={16} className="text-purple-400" />
                      Security Settings
                    </h3>
                    <div className="space-y-5">
                      {/* Sound Alerts */}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-300 font-medium">Sound Alerts</p>
                          <p className="text-xs text-slate-500">Play sound on verification failure</p>
                        </div>
                        <button
                          onClick={() => setSettingSoundAlerts(!settingSoundAlerts)}
                          className={`p-1 rounded-full transition-all ${settingSoundAlerts ? "text-purple-400" : "text-slate-500"}`}
                        >
                          {settingSoundAlerts ? <Volume2 size={24} /> : <VolumeX size={24} />}
                        </button>
                      </div>

                      {/* Auto Lock on Failure */}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-300 font-medium">Auto-Lock Session</p>
                          <p className="text-xs text-slate-500">Automatically lock on no face / unauthorized</p>
                        </div>
                        <button
                          onClick={() => setSettingAutoLock(!settingAutoLock)}
                          className={`p-1 rounded-full transition-all ${settingAutoLock ? "text-purple-400" : "text-slate-500"}`}
                        >
                          {settingAutoLock ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                        </button>
                      </div>

                      {/* Capture Monitoring */}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-300 font-medium">Continuous Monitoring</p>
                          <p className="text-xs text-slate-500">{isCapturing ? "Monitoring is active" : "Monitoring is paused"}</p>
                        </div>
                        <button
                          onClick={toggleCapture}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                            isCapturing
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25"
                              : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25"
                          }`}
                        >
                          {isCapturing ? "Pause" : "Resume"}
                        </button>
                      </div>

                      {/* Max Failed Attempts Info */}
                      <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-3">
                        <div className="flex items-start gap-2">
                          <Info size={16} className="text-blue-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs text-blue-300 font-medium">Max Failed Attempts: 3</p>
                            <p className="text-[11px] text-slate-400 mt-1">Session will be locked automatically after 3 consecutive unauthorized face detections.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Profile Info */}
                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-sm font-bold text-slate-300 mb-5 flex items-center gap-2">
                      <User size={16} className="text-cyan-400" />
                      Profile Information
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                          <User size={28} className="text-white" />
                        </div>
                        <div>
                          <p className="text-base font-bold text-white">{user?.username || "User"}</p>
                          <p className="text-xs text-slate-400">{user?.email || "—"}</p>
                          <p className="text-xs text-slate-500 mt-0.5">User ID: {user?.id ? user.id.slice(0, 8) + "..." : "—"}</p>
                        </div>
                      </div>
                      <div className="border-t border-white/10 pt-4 space-y-3">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">Role</span>
                          <span className="text-slate-300 font-medium">{user?.role || "User"}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">Session Status</span>
                          <span className={`font-medium ${status === "locked" ? "text-red-400" : "text-emerald-400"}`}>
                            {status === "locked" ? "Locked" : "Active"}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">Verifications Today</span>
                          <span className="text-slate-300 font-medium">{verifiedToday}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* System Info */}
                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-sm font-bold text-slate-300 mb-5 flex items-center gap-2">
                      <Monitor size={16} className="text-amber-400" />
                      System Information
                    </h3>
                    <div className="space-y-3">
                      {[
                        { label: "AI Engine", value: "Flask (Port 5001)", status: true },
                        { label: "Backend API", value: "Node.js (Port 5000)", status: true },
                        { label: "Recognition Model", value: "face_recognition (dlib)", status: true },
                        { label: "Database", value: "MongoDB Atlas", status: true },
                        { label: "Socket.IO", value: "Real-time Events", status: true },
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                          <span className="text-xs text-slate-400">{item.label}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-300 font-medium">{item.value}</span>
                            <div className={`w-2 h-2 rounded-full ${item.status ? "bg-emerald-400" : "bg-red-400"}`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                  <button
                    onClick={handleSaveSettings}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all shadow-lg ${
                      settingsSaved
                        ? "bg-emerald-600 text-white shadow-emerald-600/30"
                        : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/30"
                    }`}
                  >
                    {settingsSaved ? <CheckCircle size={18} /> : <Save size={18} />}
                    {settingsSaved ? "Saved!" : "Save Settings"}
                  </button>
                </div>
              </>
            )}

          </div>
        </div>

      </main>

    </div>
  );
};

// Simple arrow component
const ArrowUpRight = ({ className, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M7 17L17 7M17 7H7M17 7V17" />
  </svg>
);

export default UserDashboard;
