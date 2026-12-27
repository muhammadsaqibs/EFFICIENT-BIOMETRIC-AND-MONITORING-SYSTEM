import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Webcam from "react-webcam";
import { Camera, Upload, Check, ArrowLeft, ShieldCheck, Loader, Focus } from "lucide-react";
import { faceService } from "../../services/api";

const FaceRegistration = () => {
  const [faceSnapshot, setFaceSnapshot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const webcamRef = useRef(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);




  const dataUrlToBlob = async (dataUrl) => {
    const response = await fetch(dataUrl);
    return response.blob();
  };

  const captureFace = async () => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (!imageSrc) return;
      setFaceSnapshot(imageSrc);
      setError("");
    }
  };

  const handleRegisterFace = async () => {

    if (!faceSnapshot) {
      setError("Facial scan is required.");
      return;
    }

    setLoading(true);

    try {
      const faceBlob = await dataUrlToBlob(faceSnapshot);
      const response = await faceService.registerFace(faceBlob, user.id);
      if (!response.data?.success) {
        const message = response.data?.message || response.data?.guidance?.message || "Registration failed. Please try again.";
        setError(message);
        setLoading(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        navigate("/dashboard");
      }, 2500);
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 font-sans relative overflow-hidden">
        {/* Ambient Celebration Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-teal-500/20 rounded-full blur-[100px] mix-blend-screen opacity-80 animate-pulse"></div>
        
        <div className="relative z-10 text-center flex flex-col items-center animate-in zoom-in duration-700">
          <div className="relative mb-8 group">
            <div className="absolute -inset-4 bg-teal-500/30 rounded-full blur-xl animate-pulse"></div>
            <div className="w-28 h-28 bg-[#0a0a0b] border-2 border-teal-400 rounded-full flex items-center justify-center relative shadow-[0_0_50px_rgba(45,212,191,0.4)]">
              <Check size={56} className="text-teal-400 drop-shadow-[0_0_10px_rgba(45,212,191,0.8)]" strokeWidth={3} />
            </div>
          </div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-200 mb-3 tracking-tight">
            Biometric Profile Secured
          </h2>
          <p className="text-zinc-400 max-w-sm mx-auto text-sm leading-relaxed">
            Your facial topography and identity documents have been encrypted and stored. Redirecting to your secure dashboard...
          </p>
          <div className="mt-8 flex gap-2 justify-center">
             <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
             <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
             <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#050505] selection:bg-indigo-500/30 overflow-hidden font-sans py-12">
      {/* Premium Ambient Background */}
      <div className="absolute top-[-20%] left-[-10%] w-[50rem] h-[50rem] bg-indigo-600/20 rounded-full blur-[120px] mix-blend-screen opacity-60 animate-pulse"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50rem] h-[50rem] bg-teal-600/20 rounded-full blur-[120px] mix-blend-screen opacity-60 animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="relative z-10 w-full max-w-[540px] px-6">
        
        {/* Header Content */}
        <div className="flex flex-col items-center mb-8 transform transition-all duration-700 hover:scale-105">
          <div className="relative group mb-5">
            <div className="absolute -inset-1 bg-gradient-to-r from-teal-400 to-indigo-500 rounded-2xl blur opacity-40 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-[#0a0a0b] ring-1 ring-white/10 p-4 rounded-2xl flex items-center justify-center shadow-2xl">
               <Focus className="w-10 h-10 text-teal-400 drop-shadow-[0_0_15px_rgba(45,212,191,0.5)]" />
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-zinc-400 mb-2 text-center">
            Biometric Setup
          </h1>
          <p className="text-sm text-zinc-400 text-center max-w-[300px]">
            Map your facial topography for secure authentication
          </p>
        </div>

        {/* Form Card */}
        <div className="relative group/card">
          <div className="absolute -inset-[1px] bg-gradient-to-b from-white/10 to-white/5 rounded-3xl opacity-0 transition-opacity duration-500 group-hover/card:opacity-100 pointer-events-none"></div>
          <div className="bg-[#0a0a0b]/80 backdrop-blur-2xl rounded-3xl border border-white/5 p-6 sm:p-8 shadow-[0_0_40px_-10px_rgba(0,0,0,0.5)]">
            
            {error && (
              <div className="mb-6 p-3 bg-red-900/20 border border-red-500/20 rounded-xl overflow-hidden relative">
                <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                <p className="text-xs text-red-400 ml-2 font-medium flex items-center gap-2">
                  <span className="bg-red-500/20 rounded-full w-4 h-4 flex items-center justify-center text-[10px] text-red-500">!</span>
                  {error}
                </p>
              </div>
            )}

              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                {faceSnapshot ? (
                  <div className="space-y-5">
                    <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black group p-2">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
                      <img src={faceSnapshot} alt="Biometric Scan" className="w-full h-auto max-h-64 object-cover rounded-xl transition-transform duration-700 group-hover:scale-105" />
                      
                      <div className="absolute top-4 right-4 z-20 bg-teal-500/20 backdrop-blur-md border border-teal-500/50 text-teal-300 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(45,212,191,0.2)]">
                        <Check size={14} strokeWidth={3} /> Acquired
                      </div>

                      <button
                         onClick={() => setFaceSnapshot(null)}
                         className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 bg-zinc-900/80 backdrop-blur-md border border-white/10 text-white hover:text-teal-400 py-2 px-4 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2"
                      >
                         <ArrowLeft size={14} /> Retake Scan
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 mt-2">

                       <button
                         onClick={handleRegisterFace}
                         disabled={loading}
                         className="relative overflow-hidden bg-white text-zinc-900 font-bold py-3 px-4 rounded-xl transition-all duration-300 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:hover:scale-100 disabled:hover:shadow-none flex items-center justify-center gap-2 text-sm group/btn2"
                       >
                          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-teal-50 to-indigo-50 opacity-0 group-hover/btn2:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                          {loading ? (
                             <div className="w-4 h-4 border-[2px] border-zinc-800 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                             <>
                               <span className="relative z-10">Link Profile</span>
                               <Check size={16} className="relative z-10 text-emerald-600" strokeWidth={3} />
                             </>
                          )}
                       </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Webcam Area */}
                    <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black aspect-[4/3] flex items-center justify-center shadow-inner group">
                      <Webcam
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        width={640}
                        height={480}
                        className="w-full h-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                        videoConstraints={{ facingMode: "user" }}
                      />
                      
                      {/* Technical Scanner Overlay */}
                      <div className="absolute inset-0 pointer-events-none custom-scanner"></div>
                      <div className="absolute inset-0 pointer-events-none border-[1.5px] border-teal-500/20 m-6 rounded-3xl"></div>
                      
                      {/* Face Target Ring */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-40 h-52 border-2 border-teal-400/40 rounded-[100px] border-dashed animate-[spin_10s_linear_infinite] opacity-50"></div>
                        <div className="absolute w-36 h-48 border border-white/10 rounded-[100px] shadow-[0_0_50px_rgba(45,212,191,0.1)_inset]"></div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <button
                        onClick={captureFace}
                        className="relative w-full overflow-hidden rounded-xl bg-white text-zinc-900 font-bold py-3.5 px-4 transition-all duration-300 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 group/btn"
                      >
                         <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-teal-50 to-indigo-50 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                         <Camera size={18} className="relative z-10" />
                         <span className="relative z-10">Capture Topography</span>
                      </button>
                    </div>

                  </div>
                )}
              </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default FaceRegistration;
