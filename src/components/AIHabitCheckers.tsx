/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Camera, Mic, Monitor, Shield, Award, AlertTriangle, Play, Square, FastForward, CheckCircle2 } from "lucide-react";
import { sound } from "../utils/audio";

interface AIHabitCheckersProps {
  onVerifyPosture: (xpGained: number, crystalsGained: number) => void;
  onVerifyMeditation: (xpGained: number, crystalsGained: number) => void;
  onVerifyFocus: (xpGained: number, crystalsGained: number) => void;
  postureVerified: boolean;
  meditationVerified: boolean;
  focusVerified: boolean;
}

export function AIHabitCheckers({
  onVerifyPosture,
  onVerifyMeditation,
  onVerifyFocus,
  postureVerified,
  meditationVerified,
  focusVerified,
}: AIHabitCheckersProps) {
  const [activeTab, setActiveTab] = useState<"posture" | "meditation" | "focus">("posture");

  // --- POSTURE SCANNER (Camera) ---
  const [postureScanning, setPostureScanning] = useState(false);
  const [postureTimer, setPostureTimer] = useState(30);
  const [postureResult, setPostureResult] = useState<"success" | "slouch" | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [isSlouchedMock, setIsSlouchedMock] = useState(false); // Sandbox alignment control
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // --- MEDITATION SCANNER (Mic) ---
  const [meditationScanning, setMeditationScanning] = useState(false);
  const [meditationTimer, setMeditationTimer] = useState(15);
  const [meditationResult, setMeditationResult] = useState<"success" | "tense" | null>(null);
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [isTenseMock, setIsTenseMock] = useState(false); // Sandbox stress alignment control
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // --- FOCUS SESSION (Clock & Screen Time simulation) ---
  const [focusActive, setFocusActive] = useState(false);
  const [focusTimeLeft, setFocusTimeLeft] = useState(45 * 60); // 45 minutes
  const [focusResult, setFocusResult] = useState<"success" | "distracted" | null>(null);
  const [focusLogs, setFocusLogs] = useState<string[]>([]);
  const [hasSwitchedApp, setHasSwitchedApp] = useState(false); // Simulates distraction

  // --- STREAM CLEANUP ---
  const stopAllMediaStreams = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    if (micStream) {
      micStream.getTracks().forEach((track) => track.stop());
      setMicStream(null);
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  useEffect(() => {
    return () => stopAllMediaStreams();
  }, [cameraStream, micStream]);

  // Focus ticker loop
  useEffect(() => {
    let interval: any = null;
    if (focusActive && focusTimeLeft > 0) {
      interval = setInterval(() => {
        setFocusTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setFocusActive(false);
            if (hasSwitchedApp) {
              setFocusResult("distracted");
              sound.playError();
              onVerifyFocus(5, 5);
            } else {
              setFocusResult("success");
              sound.playCompletion();
              onVerifyFocus(25, 25);
            }
            return 0;
          }
          return prev - 1;
        });

        // Periodic immersive logs
        if (focusTimeLeft > 0 && focusTimeLeft % 15 === 0 && !hasSwitchedApp) {
          const logMessages = [
            "👁 Eye of Horus focus locked.",
            "✍ High precision typing velocity detected.",
            "𓂀 Mind synced to temple scrolls.",
          ];
          const randomMsg = logMessages[Math.floor(Math.random() * logMessages.length)];
          setFocusLogs((prev) => [...prev, randomMsg]);
        }
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [focusActive, focusTimeLeft, hasSwitchedApp]);

  // --- AI SIMULATION DELAY STATE ---
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisType, setAnalysisType] = useState<"posture" | "meditation" | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatusText, setAnalysisStatusText] = useState("");

  const triggerSimulation = (type: "posture" | "meditation") => {
    setIsAnalyzing(true);
    setAnalysisType(type);
    setAnalysisProgress(0);

    let msg = "";
    if (type === "posture") {
      msg = "AI is analyzing your posture...";
    } else if (type === "meditation") {
      msg = "Measuring meditation depth...";
    }
    setAnalysisStatusText(msg);

    const duration = 2000; // Exact 2-second requirement
    const intervalTime = 50;
    const totalSteps = duration / intervalTime;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const progress = Math.min((currentStep / totalSteps) * 100, 100);
      setAnalysisProgress(progress);

      // Play ticking click sound to denote weight of AI compute
      if (currentStep % 6 === 0) {
        sound.playClick();
      }

      if (progress >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          setIsAnalyzing(false);
          setAnalysisType(null);

          if (type === "posture") {
            setPostureScanning(false);
            stopAllMediaStreams();
            if (isSlouchedMock) {
              setPostureResult("slouch");
              sound.playError();
            } else {
              setPostureResult("success");
              sound.playCompletion();
              onVerifyPosture(10, 5);
            }
          } else if (type === "meditation") {
            setMeditationScanning(false);
            stopAllMediaStreams();
            if (isTenseMock) {
              setMeditationResult("tense");
              sound.playError();
            } else {
              setMeditationResult("success");
              sound.playCompletion();
              onVerifyMeditation(15, 15);
            }
          }
        }, 120);
      }
    }, intervalTime);
  };

  // --- POSTURE LOGIC ---
  const startPostureScan = async () => {
    sound.playClick();
    setPostureResult(null);
    setPostureTimer(15);
    setPostureScanning(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (e) {
      console.warn("Camera denied or not available. Using elite mystical holographic simulator.");
    }

    triggerSimulation("posture");
  };

  // --- MEDITATION MIC ANALYSER WAVEFORM LOOP ---
  const drawWaveform = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyserRef.current.fftSize;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);
      analyserRef.current!.getByteTimeDomainData(dataArray);

      ctx.fillStyle = "#111827";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2;
      ctx.strokeStyle = isTenseMock ? "#F87171" : "#06B6D4"; // red wave for tense, cyan wave for calm
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };

    draw();
  };

  const startMeditationScan = async () => {
    sound.playClick();
    setMeditationResult(null);
    setMeditationTimer(10);
    setMeditationScanning(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicStream(stream);

      // Create Audio Context for live visual feedback
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      setTimeout(() => drawWaveform(), 100);
    } catch (e) {
      console.warn("Microphone denied. Drawing animated wave simulator.");
    }

    triggerSimulation("meditation");
  };

  // --- FOCUS LOGIC ---
  const startFocusSession = () => {
    sound.playClick();
    setFocusActive(true);
    setFocusResult(null);
    setFocusTimeLeft(45 * 60);
    setFocusLogs(["📜 Practice Altar initiated.", "👁 Monitoring typing flow patterns...", "⚡ Distraction shields online."]);
    setHasSwitchedApp(false);
  };

  const stopFocusSession = () => {
    sound.playClick();
    setFocusActive(false);
  };

  const triggerMockDistraction = () => {
    sound.playError();
    setHasSwitchedApp(true);
    setFocusLogs((prev) => [...prev, "🔺 WARNING: Social Media link activity detected!", "🔺 Scribe's concentration broke."]);
  };

  const fastForwardFocus = () => {
    setFocusTimeLeft(5);
    setFocusLogs((prev) => [...prev, "⏳ Fast-forwarding session timeline via Sands of Time..."]);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="rounded-2xl p-4.5 bg-[#1A1A2E]/95 flex flex-col gap-3.5 relative overflow-hidden" style={{
      border: '1px solid #D4A373',
      boxShadow: '0 0 0 1px #F8ED62, 0 0 0 3px #1E3A8A'
    }}>
      <div className="flex justify-between items-center border-b border-[#D4A373]/30 pb-2 relative z-10">
        <h4 className="font-cinzel text-[13px] font-black tracking-widest text-[#F8ED62] flex items-center gap-1.5" style={{
          textShadow: '0 2px 4px rgba(248, 237, 98, 0.4)'
        }}>
          <span>𓂀</span>
          Sacred AI Proofs
        </h4>
        <span className="text-[9px] text-[#D4A373] font-mono tracking-widest uppercase">Ra's Obelisk Sensors</span>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 bg-[#0D0E1A] p-1.5 rounded-lg border border-[#D4A373]/25 relative z-10">
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab("posture");
            stopAllMediaStreams();
          }}
          className={`py-1.5 text-[9px] font-cinzel rounded transition-all font-bold tracking-wider flex flex-col items-center gap-1 border ${
            activeTab === "posture" 
              ? "bg-gradient-to-b from-[#F8ED62] to-[#D4A373] text-[#0D0E1A] border-[#F8ED62] shadow-[0_0_8px_rgba(248,237,98,0.35)]" 
              : "text-amber-100/60 border-transparent hover:text-white"
          }`}
        >
          <Camera className="w-3 h-3" />
          Body Posture
        </button>
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab("meditation");
            stopAllMediaStreams();
          }}
          className={`py-1.5 text-[9px] font-cinzel rounded transition-all font-bold tracking-wider flex flex-col items-center gap-1 border ${
            activeTab === "meditation" 
              ? "bg-gradient-to-b from-[#F8ED62] to-[#D4A373] text-[#0D0E1A] border-[#F8ED62] shadow-[0_0_8px_rgba(248,237,98,0.35)]" 
              : "text-amber-100/60 border-transparent hover:text-white"
          }`}
        >
          <Mic className="w-3 h-3" />
          Mind Aura
        </button>
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab("focus");
            stopAllMediaStreams();
          }}
          className={`py-1.5 text-[9px] font-cinzel rounded transition-all font-bold tracking-wider flex flex-col items-center gap-1 border ${
            activeTab === "focus" 
              ? "bg-gradient-to-b from-[#F8ED62] to-[#D4A373] text-[#0D0E1A] border-[#F8ED62] shadow-[0_0_8px_rgba(248,237,98,0.35)]" 
              : "text-amber-100/60 border-transparent hover:text-white"
          }`}
        >
          <Monitor className="w-3 h-3" />
          Scribe Focus
        </button>
      </div>

      {/* BODY POSTURE PANEL */}
      {activeTab === "posture" && (
        <div className="flex flex-col gap-2.5">
          <div className="text-[11px] text-gray-300 leading-relaxed bg-bg-dark p-2.5 rounded-lg border border-primary/10">
            <span className="text-accent font-semibold">Requirement: </span>
            Keep spine vertical and head proudly elevated. Scanning validates your majestic posture alignment.
          </div>

          {/* Camera View mock or stream */}
          <div className="relative w-full aspect-video bg-bg-dark rounded-xl border border-primary/20 overflow-hidden flex items-center justify-center">
            {postureScanning ? (
              <div className="absolute inset-0">
                {cameraStream ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                ) : (
                  <div className="absolute inset-0 bg-card-dark flex flex-col items-center justify-center text-center gap-1.5 p-3">
                    <span className="text-xl animate-spin">𓋹</span>
                    <span className="text-[10px] text-gray-400 font-mono">MYSITCAL EMULATOR FEED ACTIVE</span>
                  </div>
                )}

                {/* Cyber-Egyptian grid scanlines */}
                <div className="absolute inset-0 border-2 border-dashed border-primary/40 animate-pulse pointer-events-none" />
                <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-green-400/80 shadow-lg shadow-green-500/50 animate-[bounce_1.5s_infinite_ease-in-out] pointer-events-none" />
                
                {/* Simulated shoulder lock box */}
                <div className="absolute top-1/3 left-1/4 right-1/4 bottom-1/4 border-2 border-accent/70 rounded-full flex items-center justify-center animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                </div>

                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/80 px-2.5 py-1 rounded-md text-[10px] font-mono text-amber-200">
                  {postureTimer}s Remaining
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 text-center p-4">
                {postureVerified ? (
                  <div className="text-emerald-400 flex flex-col items-center gap-1">
                    <CheckCircle2 className="w-8 h-8 animate-bounce text-emerald-400" />
                    <span className="text-xs font-semibold uppercase tracking-widest font-cinzel">Posture Sanctioned By Ra</span>
                    <span className="text-[10px] text-gray-400 mt-0.5">Checked today. Pharaoh spine is erect and noble!</span>
                  </div>
                ) : postureResult === "success" ? (
                  <div className="text-accent flex flex-col items-center gap-1">
                    <Award className="w-8 h-8 text-accent animate-bounce" />
                    <span className="text-xs font-semibold uppercase tracking-widest font-cinzel">PERFECT ALIGNMENT!</span>
                    <span className="text-[10px] text-emerald-400">+10 XP Awarded to Crown</span>
                  </div>
                ) : postureResult === "slouch" ? (
                  <div className="text-red-400 flex flex-col items-center gap-1 p-2">
                    <AlertTriangle className="w-6 h-6 text-red-500 animate-pulse" />
                    <span className="text-xs font-semibold font-cinzel">🔺 SLOUCH DETECTED</span>
                    <span className="text-[10.5px] text-gray-300">"Stand tall and proud like an obelisk of Karnak!"</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Camera className="w-8 h-8 text-gray-500" />
                    <span className="text-xs font-mono text-gray-400">Camera scanning is offline</span>
                    <button
                      onClick={startPostureScan}
                      className="mt-1 px-4 py-1.5 bg-primary text-bg-dark border border-white/10 text-xs font-cinzel font-bold tracking-wide rounded-lg active:scale-95 duration-100"
                    >
                      ENGAGE SCANNER
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sandbox Controls */}
          {!postureVerified && (
            <div className="bg-bg-dark p-2 rounded-lg flex justify-between items-center border border-primary/10">
              <span className="text-[10.5px] text-gray-450 font-mono">Alignment Modality:</span>
              <button
                onClick={() => {
                  sound.playClick();
                  setIsSlouchedMock(!isSlouchedMock);
                }}
                className={`px-2.5 py-1 text-[9.5px] rounded border font-mono ${
                  isSlouchedMock
                    ? "bg-red-950/40 text-red-400 border-red-850"
                    : "bg-emerald-950/40 text-emerald-400 border-emerald-800"
                }`}
              >
                {isSlouchedMock ? "Test: Slouched Spine (Fails)" : "Test: Erect Spinal Column (Succeeds)"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* MIND MEDITATION PANEL */}
      {activeTab === "meditation" && (
        <div className="flex flex-col gap-2.5">
          <div className="text-[11px] text-gray-300 leading-relaxed bg-bg-dark p-2.5 rounded-lg border border-primary/10">
            <span className="text-accent font-semibold">Spirit Chant: </span>
            Speak for 10 seconds. The voice analyzer evaluates sound frequency patterns for tranquil harmonics of the Nile.
          </div>

          {/* Audio Viz Waveform Wave space */}
          <div className="relative w-full aspect-video bg-bg-dark rounded-xl border border-primary/20 overflow-hidden flex items-center justify-center">
            {meditationScanning ? (
              <div className="absolute inset-0 w-full h-full">
                <canvas ref={canvasRef} className="w-full h-full block" width="280" height="150" />
                
                {/* Scan parameters overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                <div className="absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 border border-cyan-500/20 text-[9px] font-mono text-cyan-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                  ANALYZING TRANQUILITY DEVIATION
                </div>

                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/80 px-2.5 py-1 rounded-md text-[10px] font-mono text-amber-200">
                  {meditationTimer}s Microphone Calibration
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 text-center p-4">
                {meditationVerified ? (
                  <div className="text-cyan-400 flex flex-col items-center gap-1">
                    <span className="text-3xl animate-pulse">𓂀</span>
                    <span className="text-xs font-semibold uppercase tracking-widest font-cinzel">CALM MIND RECOGNIZED</span>
                    <span className="text-[10px] text-gray-400">Tranquil resonance synced to the celestial skies of Bastet.</span>
                  </div>
                ) : meditationResult === "success" ? (
                  <div className="text-cyan-400 flex flex-col items-center gap-1">
                    <span className="text-3xl animate-bounce">𓂀</span>
                    <span className="text-xs font-semibold uppercase tracking-widest font-cinzel">CALM MIND HIEROGLYPH REVEALED</span>
                    <span className="text-[10px] text-gray-300">"Voice is harmonized, low stress. +15 XP Granted."</span>
                  </div>
                ) : meditationResult === "tense" ? (
                  <div className="text-rose-400 flex flex-col items-center gap-1 p-2">
                    <AlertTriangle className="w-6 h-6 text-rose-500 animate-pulse" />
                    <span className="text-xs font-semibold font-cinzel">🔺 ANXIOUS WAVEFORMS DETECTED</span>
                    <span className="text-[10.5px] text-gray-300">"Breathe like the Nile — try 2 more minutes to slow down."</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Mic className="w-8 h-8 text-gray-500" />
                    <span className="text-xs font-mono text-gray-400">Microphone monitoring offline</span>
                    <button
                      onClick={startMeditationScan}
                      className="mt-1 px-4 py-1.5 bg-primary text-bg-dark border border-white/10 text-xs font-cinzel font-bold tracking-wide rounded-lg active:scale-95 duration-100"
                    >
                      ACTIVATE RESONATOR
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Stress Mock toggle */}
          {!meditationVerified && (
            <div className="bg-bg-dark p-2 rounded-lg flex justify-between items-center border border-primary/10">
              <span className="text-[10.5px] text-gray-405 font-mono">Resonance Filter:</span>
              <button
                onClick={() => {
                  sound.playClick();
                  setIsTenseMock(!isTenseMock);
                }}
                className={`px-2.5 py-1 text-[9.5px] rounded border font-mono ${
                  isTenseMock
                    ? "bg-rose-950/40 text-rose-400 border-rose-800"
                    : "bg-cyan-950/35 text-cyan-400 border-cyan-800"
                }`}
              >
                {isTenseMock ? "Stress Level: Frantic/Rushed" : "Stress Level: Serene Chanting"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* FOCUS TIMER COGNITIVE PANEL */}
      {activeTab === "focus" && (
        <div className="flex flex-col gap-2.5">
          <div className="text-[11px] text-gray-300 leading-relaxed bg-bg-dark p-2.5 rounded-lg border border-primary/10">
            <span className="text-accent font-semibold">Scribe Practice: </span>
            A 45-minute distraction-free practicing zone. Concentrating grants exclusive celestial knowledge bonuses.
          </div>

          <div className="bg-bg-dark rounded-xl p-4 border border-primary/20 flex flex-col items-center gap-3">
            {focusActive ? (
              <div className="w-full flex flex-col items-center gap-3">
                {/* Big Countdown Timer */}
                <div className="text-3xl font-mono text-accent font-bold tracking-widest animate-pulse">
                  {formatTime(focusTimeLeft)}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={stopFocusSession}
                    className="px-3 py-1 bg-red-950 text-red-400 border border-red-800 rounded-md text-xs font-mono flex items-center gap-1 font-bold active:scale-95 duration-100"
                  >
                    <Square className="w-3 h-3" />
                    ABANDON
                  </button>
                  <button
                    onClick={fastForwardFocus}
                    className="px-3 py-1 bg-amber-950 text-amber-200 border border-amber-800 rounded-md text-xs font-mono flex items-center gap-1 font-bold active:scale-95 duration-100"
                  >
                    <FastForward className="w-3 h-3" />
                    ACCELERATE
                  </button>
                  <button
                    onClick={triggerMockDistraction}
                    className="px-3 py-1 bg-primary text-bg-dark text-xs font-mono flex items-center gap-1 font-bold active:scale-95 duration-100"
                  >
                    TRIGGER REDIRECT
                  </button>
                </div>

                {/* Digital Log list */}
                <div className="w-full h-24 bg-black p-2 rounded-lg border border-primary/10 font-mono text-[9px] text-emerald-400 overflow-y-auto leading-relaxed flex flex-col gap-0.5">
                  {focusLogs.map((log, index) => (
                    <div key={index}>{log}</div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 p-2">
                {focusVerified ? (
                  <div className="text-emerald-400 flex flex-col items-center gap-1">
                    <Award className="w-8 h-8 text-accent animate-bounce" />
                    <span className="text-xs font-semibold uppercase tracking-widest font-cinzel text-emerald-400">📜 Scribe's Focus Unlocked</span>
                    <span className="text-[10px] text-gray-400 mt-0.5">45-min sanctuary achieved! +25 XP offering synced.</span>
                  </div>
                ) : focusResult === "success" ? (
                  <div className="text-emerald-400 flex flex-col items-center gap-1">
                    <Award className="w-8 h-8 text-accent animate-bounce" />
                    <span className="text-xs font-semibold uppercase tracking-widest font-cinzel">"📜 SCRIBE'S FOCUS" ACHIEVEMENT</span>
                    <span className="text-[10px] text-gray-300">Completed without external links. +25 XP & coin bonus earned!</span>
                  </div>
                ) : focusResult === "distracted" ? (
                  <div className="text-amber-500 flex flex-col items-center gap-1">
                    <AlertTriangle className="w-6 h-6 text-amber-500" />
                    <span className="text-xs font-semibold font-cinzel text-amber-500">🔻 FOCUS INTERRUPTED</span>
                    <span className="text-[10.5px] text-gray-300">Warning logged. Social apps accessed. Crystal rewards compromised 50%.</span>
                    <button
                      onClick={startFocusSession}
                      className="mt-2 px-3 py-1 bg-primary text-bg-dark text-xs font-cinzel font-bold rounded"
                    >
                      TRY AGAIN
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1 text-center">
                    <Monitor className="w-8 h-8 text-gray-600 mb-1" />
                    <span className="text-xs text-gray-400 font-mono">Focus chamber is dormant</span>
                    <button
                      onClick={startFocusSession}
                      className="mt-2 px-4 py-1.5 bg-primary text-bg-dark border border-white/10 text-xs font-cinzel font-bold tracking-wide rounded-lg active:scale-95 duration-100"
                    >
                      INITIATE 45-MIN FOCUS
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      {/* AI PROCESSING SIMULATION GLASSY OVERLAY */}
      {isAnalyzing && (
        <div 
          className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0C15]/95 backdrop-blur-md p-6 border-2 border-[#D4A373] rounded-2xl animate-fade-in"
          style={{
            boxShadow: "0 0 35px rgba(248, 237, 98, 0.25)"
          }}
        >
          {/* Posture: Scanning laser effect */}
          {analysisType === "posture" && (
            <div 
              className="absolute left-0 right-0 h-1 opacity-75 shadow-lg pointer-events-none" 
              style={{
                background: "linear-gradient(90deg, transparent, #F05252, transparent)",
                textShadow: "0 0 15px #F05252",
                boxShadow: "0 0 15px #F05252",
                animation: "scanLine 2s infinite ease-in-out",
                top: 0
              }}
            />
          )}

          {/* Meditation: Pulsing Ring waves */}
          {analysisType === "meditation" && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
              <div className="absolute w-48 h-48 rounded-full border border-cyan-500/10 animate-ping opacity-30" style={{ animationDuration: "2.5s" }} />
              <div className="absolute w-64 h-64 rounded-full border border-cyan-400/5 animate-ping opacity-20" style={{ animationDuration: "3.5s" }} />
            </div>
          )}

          <style dangerouslySetInnerHTML={{__html: `
            @keyframes scanLine {
              0% { top: 3%; opacity: 0.3; }
              50% { top: 97%; opacity: 1; }
              100% { top: 3%; opacity: 0.3; }
            }
            @keyframes pulseScale {
              0%, 100% { transform: scale(1); opacity: 0.8; }
              50% { transform: scale(1.05); opacity: 1; }
            }
            @keyframes spinSlow {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
          `}} />

          {/* Holographic Glowing Progress Oracle Grid */}
          <div className="relative flex items-center justify-center w-24 h-24 mb-5">
            {/* Spinning decorative glyph wheel */}
            <div 
              className="absolute inset-0 border border-dashed border-[#D4A373]/30 rounded-full animate-spin"
              style={{ animationDuration: "12s" }}
            />
            {analysisType === "meditation" && (
              <div 
                className="absolute inset-2 border-2 border-dashed border-[#06B6D4]/30 rounded-full animate-spin"
                style={{ animationDuration: "8s", animationDirection: "reverse" }}
              />
            )}

            {/* Pulsing Concentric SVG Progress Circle */}
            <svg className="absolute w-24 h-24 transform -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="42"
                className="stroke-gray-800"
                strokeWidth="4"
                fill="transparent"
              />
              <circle
                cx="48"
                cy="48"
                r="42"
                className={analysisType === "meditation" ? "stroke-[#06B6D4]" : "stroke-[#F8ED62]"}
                strokeWidth="5"
                fill="transparent"
                strokeDasharray="263.8"
                strokeDashoffset={263.8 - (263.8 * analysisProgress) / 100}
                strokeLinecap="round"
                style={{
                  transition: "stroke-dashoffset 0.04s linear",
                  filter: `drop-shadow(0 0 5px ${analysisType === "meditation" ? "#06B6D4" : "#F8ED62"})`
                }}
              />
            </svg>

            {/* Thematic Hieroglyphic Symbol / Pulsing ring center */}
            <div 
              className={`text-3xl font-semibold select-none z-10 ${analysisType === "meditation" ? "text-cyan-400" : "text-[#F8ED62]"}`}
              style={{
                animation: "pulseScale 1.2s ease-in-out infinite"
              }}
            >
              {analysisType === "posture" ? "𓇚" : "𓇳"}
            </div>
          </div>

          {/* Heading & Dynamic Text Status Messages */}
          <div className="flex flex-col items-center text-center max-w-xs px-2 z-10 w-full">
            <h4 
              className={`font-cinzel text-[13px] font-black tracking-widest uppercase mb-1.5 ${analysisType === "meditation" ? "text-cyan-400" : "text-[#F8ED62]"}`}
              style={{
                textShadow: `0 2px 5px ${analysisType === "meditation" ? "rgba(6, 182, 212, 0.3)" : "rgba(248, 237, 98, 0.3)"}`
              }}
            >
              {analysisType === "posture" ? "Checking spinal alignment..." : "Measuring meditation depth..."}
            </h4>
            
            <p className="text-[11.5px] font-sans text-amber-100/90 font-semibold mb-3 tracking-wide h-6 overflow-hidden">
              {analysisType === "posture" ? "AI is analyzing your posture..." : "AI is analyzing your voice for calmness..."}
            </p>

            {/* Simulated live soundwave visualization lines for Meditation */}
            {analysisType === "meditation" && (
              <div className="flex items-end justify-center gap-1 h-6 mb-3">
                <div className="w-[3px] h-3 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: "0.1s" }} />
                <div className="w-[3px] h-5 bg-cyan-500 rounded-full animate-pulse" style={{ animationDelay: "0.3s" }} />
                <div className="w-[3px] h-4 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: "0.5s" }} />
                <div className="w-[3px] h-2 bg-cyan-500 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }} />
                <div className="w-[3px] h-5 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }} />
              </div>
            )}

            {/* Glowing Digital Computing Bar */}
            <div className="w-40 h-2 bg-gray-900 border border-[#D4A373]/20 rounded-full overflow-hidden mb-3.5 p-0.5">
              <div 
                className={`h-full rounded-full bg-gradient-to-r ${analysisType === "meditation" ? "from-cyan-600 to-cyan-400" : "from-[#D4A373] to-[#F8ED62]"}`}
                style={{
                  width: `${analysisProgress}%`,
                  transition: "width 0.05s linear",
                  boxShadow: `0 0 8px ${analysisType === "meditation" ? "#06B6D4" : "#F8ED62"}`
                }}
              />
            </div>

            {/* Dynamic Status Metric */}
            <div className={`font-mono text-[10.5px] font-black tracking-widest bg-black/70 border px-3.5 py-1 rounded-md mb-2 ${analysisType === "meditation" ? "text-cyan-400 border-cyan-500/30" : "text-[#F8ED62] border-[#D4A373]/30"}`}>
              {Math.round(analysisProgress)}% {analysisType === "posture" ? "SPINAL MATRICES COMPUTED" : "RESONANCE COMPLETED"}
            </div>

            {/* Mystical custom guidelines below */}
            <p className="text-[8.5px] text-gray-400 font-mono italic leading-relaxed uppercase tracking-wider">
              {analysisType === "posture" && "𓂀 Scanning spinal obelisk rectitude with Horus sensors..."}
              {analysisType === "meditation" && "𓂀 Tuning voice frequency harmonics to Ra's golden resonance..."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
