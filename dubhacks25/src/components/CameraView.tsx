"use client";

import { useEffect, useRef, useState } from "react";

interface CameraViewProps {
  onCapture: (imageData: string) => void;
}

export default function CameraView({ onCapture }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    startCamera();

    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment", // Use back camera on mobile
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        setHasPermission(true);
        setError(null);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setHasPermission(false);
      if (err instanceof Error) {
        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
          setError("Camera access denied. Please enable camera permissions.");
        } else if (err.name === "NotFoundError") {
          setError("No camera found on this device.");
        } else {
          setError("Unable to access camera. Please try again.");
        }
      }
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      if (context) {
        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw the current video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Convert canvas to data URL
        const imageData = canvas.toDataURL("image/jpeg", 0.95);
        onCapture(imageData);

        // Stop the camera after capture
        stopCamera();
      }
    }
  };

  if (hasPermission === false || error) {
    return (
      <div className="w-full h-full bg-gray-100 flex flex-col items-center justify-center p-8">
        <div className="w-16 h-16 mb-4 bg-gray-300 rounded-full flex items-center justify-center">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-gray-600"
          >
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
            <circle cx="12" cy="13" r="4" />
            <line x1="4" y1="4" x2="20" y2="20" />
          </svg>
        </div>
        <div className="text-center">
          <div className="text-gray-900 text-base font-bold font-[var(--font-nunito)] mb-2">
            Camera Access Required
          </div>
          <div className="text-gray-600 text-sm font-normal font-[var(--font-nunito)] mb-4">
            {error || "Please enable camera access to scan cards"}
          </div>
          <button
            onClick={startCamera}
            className="px-4 py-2 bg-sky-500 text-white rounded-xl text-sm font-bold font-[var(--font-nunito)]"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative bg-black">
      {/* Video Stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      />

      {/* Hidden canvas for capturing */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Camera Controls Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top Right - Flash/Settings Button */}
        <div className="absolute top-3 right-3 pointer-events-auto">
          <button className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-lg">
            <div className="w-5 h-5 relative overflow-hidden">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="3" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            </div>
          </button>
        </div>

        {/* Bottom - Capture Button */}
        <div className="absolute bottom-8 left-0 right-0 flex justify-center pointer-events-auto">
          <button
            onClick={capturePhoto}
            className="w-16 h-16 bg-white rounded-full border-4 border-white shadow-xl hover:bg-gray-100 active:scale-95 transition-transform"
          >
            <div className="w-full h-full bg-sky-400 rounded-full" />
          </button>
        </div>

        {/* Scanning Frame Guide */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-4/5 h-3/5 border-2 border-white/50 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
