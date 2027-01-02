import { useEffect, useRef, useState } from 'react';
import { Phone, PhoneOff, Video, Mic, MicOff, VideoOff, SwitchCamera, ShieldCheck } from 'lucide-react';
import { useCall } from '@/contexts/CallContext';

function formatDuration(total: number): string {
  const m = Math.floor(total / 60).toString().padStart(2, '0');
  const s = Math.floor(total % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function initials(name?: string): string {
  return (name || 'Member').split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'M';
}

function resolveMedia(url?: string | null): string {
  if (!url) return '';
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  return `${import.meta.env.BASE_URL}${url.replace(/^\.?\//, '')}`;
}

export default function CallOverlay() {
  const {
    incoming, call, phase, statusText, callError, localStream, remoteStream,
    micMuted, cameraOff, facingMode, connectionState, elapsedSeconds, devices,
    selectedAudioId, selectedVideoId, acceptCall, rejectCall, endCall, toggleMic, toggleCamera, switchCamera, selectDevice,
  } = useCall();

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);

  useEffect(() => {
    if (localVideoRef.current) localVideoRef.current.srcObject = localStream;
  }, [localStream, call?.id]);

  useEffect(() => {
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = remoteStream;
  }, [remoteStream, call?.id]);

  useEffect(() => {
    if (!incoming) return;
    try { navigator.vibrate?.([220, 180, 220]); } catch { /* vibration not supported */ }
  }, [incoming?.id]);

  if (incoming && !call) {
    return (
      <div className="fixed inset-0 z-[100] bg-gradient-to-br from-midnight via-[#16264A] to-burgundy/80 backdrop-blur-md flex items-center justify-center p-4 safe-bottom safe-top" role="dialog" aria-modal="true" aria-label="Incoming call">
        <div className="w-full max-w-sm bg-white/[0.06] border border-gold/25 rounded-2xl p-7 text-center text-ivory shadow-2xl">
          <p className="font-accent text-[10px] tracking-[0.3em] uppercase text-gold mb-5">Incoming {incoming.call_type === 'video' ? 'video' : 'audio'} call</p>
          <div className="w-24 h-24 mx-auto rounded-full bg-gold/15 border-2 border-gold/50 flex items-center justify-center font-display text-3xl text-gold mb-4 overflow-hidden">
            {incoming.peer_avatar && failedAvatar !== incoming.peer_avatar ? <img src={resolveMedia(incoming.peer_avatar)} alt="" className="w-full h-full object-cover" onError={() => setFailedAvatar(incoming.peer_avatar || null)} /> : initials(incoming.peer_name)}
          </div>
          <h2 className="font-display text-2xl mb-1 break-words">{incoming.peer_name}</h2>
          <p className="text-ivory/60 text-sm mb-7 inline-flex items-center gap-2 justify-center">{incoming.call_type === 'video' ? <Video size={15} /> : <Phone size={15} />} Calling you live</p>
          <div className="flex items-center justify-center gap-5 mb-6">
            <button type="button" onClick={rejectCall} className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg transition" aria-label="Decline call"><PhoneOff size={26} /></button>
            <button type="button" onClick={acceptCall} className="w-16 h-16 rounded-full bg-green-600 hover:bg-green-500 text-white flex items-center justify-center shadow-lg transition animate-pulse" aria-label="Accept call">
              {incoming.call_type === 'video' ? <Video size={26} /> : <Phone size={26} />}
            </button>
          </div>
          <p className="text-[11px] text-ivory/45 leading-relaxed">Microphone and camera stay off until you accept. Calls are live only and are never recorded or stored.</p>
        </div>
      </div>
    );
  }

  if (!call) return null;

  const isVideo = call.call_type === 'video';
  const isEnded = phase === 'ended';
  const isRinging = phase === 'ringing';
  const isConnected = phase === 'connected';
  const otherParticipants = isRinging
    ? (call.is_caller ? `Calling ${call.peer_name}…` : 'Connecting…')
    : (phase === 'connecting' ? 'Connecting live audio/video…' : (statusText || (isConnected ? 'Connected' : '')));

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-br from-[#0A1020] via-midnight to-[#1B1630] text-ivory flex flex-col safe-top safe-bottom" role="dialog" aria-modal="true" aria-label="Active call">
      <div className="flex-1 relative overflow-hidden">
        {isVideo && !isEnded && (
          <>
            <video ref={remoteVideoRef} autoPlay playsInline className={`absolute inset-0 w-full h-full object-cover bg-black ${remoteStream ? '' : 'opacity-0'}`} />
            {!remoteStream && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-midnight to-burgundy/50">
                <div className="w-28 h-28 rounded-full bg-gold/15 border-2 border-gold/40 flex items-center justify-center font-display text-4xl text-gold">{initials(call.peer_name)}</div>
                <p className="font-display text-2xl">{call.peer_name}</p>
              </div>
            )}
            {localStream && (
              <div className="absolute right-3 bottom-3 w-28 sm:w-40 aspect-[3/4] sm:aspect-video rounded-lg overflow-hidden border border-gold/35 bg-black shadow-xl">
                <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }} />
                {cameraOff && <div className="absolute inset-0 bg-midnight/90 flex items-center justify-center text-[10px] uppercase tracking-wider text-ivory/60">Camera off</div>}
              </div>
            )}
          </>
        )}
        {(!isVideo || isEnded) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center">
            <div className="w-28 h-28 rounded-full bg-gold/15 border-2 border-gold/45 flex items-center justify-center font-display text-4xl text-gold overflow-hidden">
              {call.peer_avatar && failedAvatar !== call.peer_avatar ? <img src={resolveMedia(call.peer_avatar)} alt="" className="w-full h-full object-cover" onError={() => setFailedAvatar(call.peer_avatar || null)} /> : initials(call.peer_name)}
            </div>
            <div>
              <h2 className="font-display text-3xl break-words">{call.peer_name}</h2>
              <p className="text-ivory/65 text-sm mt-2">{isEnded ? (statusText || 'Call ended') : otherParticipants}</p>
              {!isEnded && (phase === 'connected' || phase === 'connecting') && (
                <p className="font-accent text-gold tracking-[0.2em] text-sm mt-3">{formatDuration(elapsedSeconds)}</p>
              )}
              {isEnded && callError && <p className="text-red-300 text-sm mt-3 max-w-sm">{callError}</p>}
            </div>
          </div>
        )}
        <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

        {isVideo && !isEnded && (
          <div className="absolute top-0 inset-x-0 p-4 pt-[max(1rem,env(safe-area-inset-top))] flex items-start justify-between gap-3 bg-gradient-to-b from-black/65 to-transparent pointer-events-none">
            <div className="min-w-0">
              <p className="font-display text-lg truncate">{call.peer_name}</p>
              <p className="text-xs text-ivory/75">{otherParticipants}{(isConnected || phase === 'connecting') ? ` · ${formatDuration(elapsedSeconds)}` : ''}</p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 border border-gold/25 text-[10px] uppercase tracking-wider text-gold">
              <ShieldCheck size={12} /> Live · not recorded
            </span>
          </div>
        )}
      </div>

      {!isEnded && (callError || connectionState === 'failed' || connectionState === 'disconnected') && (
        <div className="mx-4 mb-2 p-3 bg-red-950/70 border border-red-400/40 text-red-100 text-xs rounded-lg text-center" role="alert">
          {callError || (connectionState === 'disconnected' ? 'Connection interrupted. Attempting to reconnect…' : 'Connection failed.')}
        </div>
      )}

      {!isEnded && isVideo && (
        <div className="px-4 pb-1 flex flex-wrap items-center justify-center gap-2 text-[11px] text-ivory/60">
          {devices.audio.length > 1 && (
            <select value={selectedAudioId} onChange={event => selectDevice('audio', event.target.value)} aria-label="Choose microphone" className="max-w-[150px] bg-white/10 border border-ivory/20 rounded px-2 py-1.5 text-ivory text-xs">
              <option value="">Default microphone</option>
              {devices.audio.map((device, i) => <option key={device.deviceId || i} value={device.deviceId}>{device.label || `Microphone ${i + 1}`}</option>)}
            </select>
          )}
          {devices.video.length > 1 && (
            <select value={selectedVideoId} onChange={event => selectDevice('video', event.target.value)} aria-label="Choose camera" className="max-w-[150px] bg-white/10 border border-ivory/20 rounded px-2 py-1.5 text-ivory text-xs">
              <option value="">Default camera</option>
              {devices.video.map((device, i) => <option key={device.deviceId || i} value={device.deviceId}>{device.label || `Camera ${i + 1}`}</option>)}
            </select>
          )}
        </div>
      )}

      <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex items-center justify-center gap-3 sm:gap-4">
        {!isEnded && !isRinging && (
          <button type="button" onClick={toggleMic} aria-label={micMuted ? 'Unmute microphone' : 'Mute microphone'} aria-pressed={micMuted} className={`w-[52px] h-[52px] min-w-[52px] min-h-[52px] rounded-full flex items-center justify-center border transition ${micMuted ? 'bg-ivory text-midnight border-ivory' : 'bg-white/10 text-ivory border-ivory/25 hover:bg-white/20'}`}>
            {micMuted ? <MicOff size={21} /> : <Mic size={21} />}
          </button>
        )}
        {!isEnded && !isRinging && call.call_type === 'video' && (
          <button type="button" onClick={toggleCamera} aria-label={cameraOff ? 'Turn camera on' : 'Turn camera off'} aria-pressed={cameraOff} className={`w-[52px] h-[52px] min-w-[52px] min-h-[52px] rounded-full flex items-center justify-center border transition ${cameraOff ? 'bg-ivory text-midnight border-ivory' : 'bg-white/10 text-ivory border-ivory/25 hover:bg-white/20'}`}>
            {cameraOff ? <VideoOff size={21} /> : <Video size={21} />}
          </button>
        )}
        {!isEnded && !isRinging && call.call_type === 'video' && (
          <button type="button" onClick={switchCamera} aria-label="Switch camera" className="w-[52px] h-[52px] min-w-[52px] min-h-[52px] rounded-full bg-white/10 text-ivory border border-ivory/25 hover:bg-white/20 flex items-center justify-center transition">
            <SwitchCamera size={21} />
          </button>
        )}
        {isEnded ? (
          <button type="button" onClick={() => undefined} className="px-6 py-3 rounded-full bg-white/10 border border-ivory/20 text-sm font-semibold text-ivory">Call ended</button>
        ) : (
          <button type="button" onClick={endCall} aria-label={isRinging && call.is_caller ? 'Cancel call' : 'End call'} className="h-[52px] px-6 rounded-full bg-red-600 hover:bg-red-500 text-white font-semibold inline-flex items-center gap-2 shadow-lg transition">
            <PhoneOff size={20} /> {isRinging && call.is_caller ? 'Cancel' : 'End'}
          </button>
        )}
      </div>
      <p className="text-center text-[10px] text-ivory/35 pb-[max(0.75rem,env(safe-area-inset-bottom))] px-4">Live call only. No audio, video, frames or recordings are saved.</p>
    </div>
  );
}
