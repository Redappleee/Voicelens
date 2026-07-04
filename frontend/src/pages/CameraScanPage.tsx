import { Camera, ScanText, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "../components/Button";
import { SpeechPlayer } from "../components/SpeechPlayer";

export function CameraScanPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [text, setText] = useState("Point the camera at text, capture a frame, and pass it through the OCR service.");

  async function openCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    if (videoRef.current) videoRef.current.srcObject = stream;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Camera capture</p>
        <h1 className="mt-2 text-3xl font-black tracking-normal">Live camera scan</h1>
        <p className="mt-2 text-on-surface-variant dark:text-slate-300">Camera stream and real-time reading surface prepared for live OCR detection.</p>
      </div>
      <section className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="glass-card rounded-xl bg-black p-3">
          <video ref={videoRef} className="aspect-video w-full rounded-lg object-cover" autoPlay muted playsInline />
        </div>
        <div className="glass-card rounded-xl p-5">
          <div className="mb-5 rounded-xl bg-primary-fixed p-4 text-primary">
            <Sparkles className="h-6 w-6" />
            <p className="mt-3 text-sm font-bold">Capture a frame, extract text, and listen instantly.</p>
          </div>
          <Button onClick={openCamera} className="w-full"><Camera className="h-4 w-4" /> Open camera</Button>
          <Button variant="secondary" className="mt-3 w-full" onClick={() => setText("This captured text is ready to be converted to speech instantly.")}>
            <ScanText className="h-4 w-4" /> Capture text
          </Button>
          <p className="mt-5 rounded-xl bg-surface-container-low p-4 text-sm leading-6 dark:bg-slate-900">{text}</p>
        </div>
      </section>
      <SpeechPlayer text={text} />
    </div>
  );
}
