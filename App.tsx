import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw } from 'lucide-react';
import Experience from './components/Experience';
import { TrackingData, ButterflyConfig } from './types';
import { generateButterflyTheme } from './services/geminiService';

const DEFAULT_BUTTERFLIES: ButterflyConfig[] = [
  { id: '1', name: 'Monarch', primaryColor: '#ffaa00', secondaryColor: '#220000', wingPattern: 'monarch', size: 1.0, flapSpeed: 1.0 },
  { id: '2', name: 'Morpho', primaryColor: '#0088ff', secondaryColor: '#000033', wingPattern: 'morpho', size: 1.1, flapSpeed: 1.2 },
  { id: '3', name: 'Swallowtail', primaryColor: '#ffffaa', secondaryColor: '#000000', wingPattern: 'swallowtail', size: 1.2, flapSpeed: 0.9 },
  { id: '4', name: 'Emerald', primaryColor: '#00ff44', secondaryColor: '#002200', wingPattern: 'simple', size: 0.8, flapSpeed: 1.5 },
  { id: '5', name: 'Amethyst', primaryColor: '#aa00ff', secondaryColor: '#110022', wingPattern: 'morpho', size: 0.9, flapSpeed: 1.3 },
];

function App() {
  const webcamRef = useRef<Webcam>(null);
  const trackingDataRef = useRef<TrackingData | null>(null);
  
  const [butterflyConfigs, setButterflyConfigs] = useState<ButterflyConfig[]>(DEFAULT_BUTTERFLIES);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [cameraPermissionGranted, setCameraPermissionGranted] = useState(false);
  const [isModelReady, setIsModelReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize MediaPipe Pose manually without the conflicting Camera utility
  useEffect(() => {
    let pose: any;
    let animationFrameId: number;
    let isCancelled = false;

    const onResults = (results: any) => {
      if (!results.poseLandmarks) {
        trackingDataRef.current = null;
        return;
      }
      const lm = results.poseLandmarks;
      trackingDataRef.current = {
        nose: lm[0],
        leftShoulder: lm[11],
        rightShoulder: lm[12],
        leftIndex: lm[19],
        rightIndex: lm[20],
      };
      
      // If we are getting results, the model is definitely ready
      if (!isModelReady) setIsModelReady(true);
    };

    const initPose = async () => {
      if (!window.Pose) {
        // Wait for script to load
        setTimeout(initPose, 100);
        return;
      }

      try {
        pose = new window.Pose({
          locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
        });

        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        pose.onResults(onResults);

        // Start the detection loop
        const detectLoop = async () => {
          if (isCancelled) return;

          if (
            webcamRef.current &&
            webcamRef.current.video &&
            webcamRef.current.video.readyState === 4
          ) {
            // Only send data when video is fully ready
            await pose.send({ image: webcamRef.current.video });
          }

          animationFrameId = requestAnimationFrame(detectLoop);
        };

        detectLoop();
      } catch (err) {
        console.error("Failed to initialize MediaPipe:", err);
        setError("Failed to load vision model.");
      }
    };

    initPose();

    return () => {
      isCancelled = true;
      cancelAnimationFrame(animationFrameId);
      if (pose) pose.close();
    };
  }, []); // Run once on mount

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const newConfigs = await generateButterflyTheme(prompt);
      if (newConfigs && newConfigs.length > 0) {
        setButterflyConfigs(newConfigs);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const isLoading = !isModelReady || !cameraPermissionGranted;

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans text-white selection:bg-purple-500/30">
      
      {/* Loading Overlay - Prevents Black Screen confusion */}
      {isLoading && !error && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-purple-900 rounded-full animate-spin border-t-purple-400"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Camera className="w-6 h-6 text-purple-400 opacity-50" />
            </div>
          </div>
          <h2 className="mt-6 text-xl font-medium text-purple-100 animate-pulse">
            Initializing Magic Mirror...
          </h2>
          <p className="mt-2 text-sm text-white/40">
            {!cameraPermissionGranted ? "Please allow camera access" : "Loading vision models..."}
          </p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-6 text-center">
           <div className="bg-red-500/10 p-4 rounded-full mb-4">
             <RefreshCw className="w-8 h-8 text-red-400" />
           </div>
           <p className="text-red-200 text-lg mb-2">{error}</p>
           <button 
             onClick={() => window.location.reload()}
             className="px-4 py-2 bg-red-600 rounded-lg hover:bg-red-500 transition-colors"
           >
             Reload App
           </button>
        </div>
      )}

      {/* 3D Experience Layer (Top) */}
      <div className={`absolute inset-0 z-10 transition-opacity duration-1000 ${isModelReady ? 'opacity-100' : 'opacity-0'}`}>
        <Experience trackingData={trackingDataRef} butterflyConfigs={butterflyConfigs} />
      </div>

      {/* Webcam Layer (Background) */}
      <div className="absolute inset-0 flex items-center justify-center z-0">
         <Webcam
            ref={webcamRef}
            audio={false}
            mirrored={true} // Use built-in prop for mirroring
            className="absolute min-w-full min-h-full object-cover"
            onUserMedia={() => setCameraPermissionGranted(true)}
            onUserMediaError={(e) => setError("Camera permission denied or not found.")}
            screenshotFormat="image/jpeg"
            videoConstraints={{
                facingMode: "user",
                width: 1280,
                height: 720
            }}
          />
      </div>

      {/* UI Layer */}
      <div className={`absolute inset-x-0 bottom-0 z-20 p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col items-center transition-all duration-700 ${isModelReady ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        
        <h1 className="text-3xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 drop-shadow-lg tracking-tight">
          Butterfly Magic Mirror
        </h1>

        <div className="w-full max-w-lg flex flex-col gap-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe a theme (e.g., 'Neon Cyberpunk')..."
                className="flex-1 bg-white/10 backdrop-blur-md border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all shadow-lg"
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              />
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 shadow-lg
                  ${isGenerating 
                    ? 'bg-purple-900/50 cursor-not-allowed text-white/50' 
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 active:scale-95 text-white'
                  }`}
              >
                {isGenerating ? (
                   <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Camera size={18} />
                    <span>Summon</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-center text-white/30 mt-2">
              Step back to show your upper body. <br/>
              Powered by MediaPipe & Gemini 2.5 Flash
            </p>
        </div>
      </div>
      
      {/* Decorative Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-radial-gradient from-transparent to-black/80 z-5" />
    </div>
  );
}

export default App;