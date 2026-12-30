import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { api, apiUrl } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

export type CallInfo = {
  id: number;
  caller_id: number;
  recipient_id: number;
  peer_id: number;
  peer_name: string;
  peer_avatar?: string | null;
  call_type: 'audio' | 'video';
  status: 'ringing' | 'accepted' | 'rejected' | 'missed' | 'ended' | 'busy' | 'cancelled' | 'failed';
  is_caller: boolean;
  created_at: string;
  accepted_at?: string | null;
  ended_at?: string | null;
  end_reason?: string | null;
};

type CallConfig = {
  ice_servers: RTCIceServer[];
  ice_transport_policy: RTCIceTransportPolicy;
  poll_interval_ms?: number;
  ring_timeout_seconds?: number;
  turn_configured?: boolean;
  recording_enabled?: boolean;
  notice?: string;
};

type CallPhase = 'idle' | 'ringing' | 'connecting' | 'connected' | 'ended';

type MediaDeviceLists = { audio: MediaDeviceInfo[]; video: MediaDeviceInfo[] };

type CallContextValue = {
  incoming: CallInfo | null;
  call: CallInfo | null;
  phase: CallPhase;
  statusText: string;
  callError: string;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  micMuted: boolean;
  cameraOff: boolean;
  facingMode: 'user' | 'environment';
  connectionState: string;
  elapsedSeconds: number;
  devices: MediaDeviceLists;
  selectedAudioId: string;
  selectedVideoId: string;
  startCall: (peerId: number, callType: 'audio' | 'video') => Promise<void>;
  acceptCall: () => Promise<void>;
  rejectCall: () => Promise<void>;
  endCall: () => Promise<void>;
  toggleMic: () => void;
  toggleCamera: () => void;
  switchCamera: () => Promise<void>;
  selectDevice: (kind: 'audio' | 'video', deviceId: string) => Promise<void>;
};

const CallContext = createContext<CallContextValue | null>(null);

function endStatusMessage(status: string): string {
  switch (status) {
    case 'rejected': return 'Call declined';
    case 'missed': return 'Missed call';
    case 'cancelled': return 'Call cancelled';
    case 'busy': return 'The person is on another call';
    case 'failed': return 'Call could not connect';
    case 'ended': return 'Call ended';
    default: return 'Call ended';
  }
}

export function CallProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [incoming, setIncoming] = useState<CallInfo | null>(null);
  const [call, setCall] = useState<CallInfo | null>(null);
  const [phase, setPhase] = useState<CallPhase>('idle');
  const [statusText, setStatusText] = useState('');
  const [callError, setCallError] = useState('');
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [connectionState, setConnectionState] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [devices, setDevices] = useState<MediaDeviceLists>({ audio: [], video: [] });
  const [selectedAudioId, setSelectedAudioId] = useState('');
  const [selectedVideoId, setSelectedVideoId] = useState('');

  const phaseRef = useRef<CallPhase>('idle');
  const callRef = useRef<CallInfo | null>(null);
  const configRef = useRef<CallConfig | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const lastSignalIdRef = useRef(0);
  const pendingCandidatesRef = useRef<any[]>([]);
  const mediaStartedRef = useRef(false);
  const mediaReadyRef = useRef(false);
  const resetTimerRef = useRef<number | null>(null);
  const facingRef = useRef<'user' | 'environment'>('user');
  const audioDeviceRef = useRef('');
  const videoDeviceRef = useRef('');
  const phaseSetter = useCallback((next: CallPhase) => { phaseRef.current = next; setPhase(next); }, []);
  const callSetter = useCallback((next: CallInfo | null) => { callRef.current = next; setCall(next); }, []);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { callRef.current = call; }, [call]);
  useEffect(() => { facingRef.current = facingMode; }, [facingMode]);
  useEffect(() => { audioDeviceRef.current = selectedAudioId; }, [selectedAudioId]);
  useEffect(() => { videoDeviceRef.current = selectedVideoId; }, [selectedVideoId]);

  const stopMedia = useCallback(() => {
    if (pcRef.current) {
      try { pcRef.current.onicecandidate = null; pcRef.current.ontrack = null; pcRef.current.onconnectionstatechange = null; pcRef.current.close(); } catch { /* already closed */ }
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => { try { track.stop(); } catch { /* noop */ } });
      localStreamRef.current = null;
    }
    if (remoteStreamRef.current) {
      remoteStreamRef.current.getTracks().forEach(track => { try { track.stop(); } catch { /* noop */ } });
      remoteStreamRef.current = null;
    }
    pendingCandidatesRef.current = [];
    lastSignalIdRef.current = 0;
    mediaStartedRef.current = false;
    mediaReadyRef.current = false;
    setLocalStream(null);
    setRemoteStream(null);
    setMicMuted(false);
    setCameraOff(false);
    setConnectionState('');
    setFacingMode('user');
    setElapsedSeconds(0);
  }, []);

  const refreshDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const all = await navigator.mediaDevices.enumerateDevices();
      setDevices({ audio: all.filter(d => d.kind === 'audioinput'), video: all.filter(d => d.kind === 'videoinput') });
    } catch { /* device labels may be unavailable until permission is granted */ }
  }, []);

  const breakDown = useCallback((endPhaseText?: string) => {
    stopMedia();
    setIncoming(null);
    setStatusText(endPhaseText || 'Call ended');
    phaseSetter('ended');
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => {
      callSetter(null);
      setStatusText('');
      setCallError('');
      phaseSetter('idle');
    }, 3200);
  }, [callSetter, phaseSetter, stopMedia]);

  const loadConfig = useCallback(async (): Promise<CallConfig> => {
    if (configRef.current) return configRef.current;
    const cfg = await api.get<CallConfig>('/calls/config');
    configRef.current = cfg;
    return cfg;
  }, []);

  const postSignal = useCallback(async (callId: number, signalType: 'offer' | 'answer' | 'ice', payload: any) => {
    await api.post(`/calls/${callId}/signal`, { signal_type: signalType, payload });
  }, []);

  const flushPendingCandidates = useCallback(async () => {
    const pc = pcRef.current;
    if (!pc || !pc.remoteDescription || pendingCandidatesRef.current.length === 0) return;
    const queued = pendingCandidatesRef.current.splice(0, pendingCandidatesRef.current.length);
    for (const candidate of queued) {
      try { await pc.addIceCandidate(candidate); } catch { /* ignore a stale candidate */ }
    }
  }, []);

  const createPeerConnection = useCallback(async (cfg: CallConfig) => {
    if (pcRef.current) return pcRef.current;
    if (typeof RTCPeerConnection === 'undefined') throw new Error('This browser does not support live audio/video calls.');
    const pc = new RTCPeerConnection({ iceServers: cfg.ice_servers || [], iceTransportPolicy: cfg.ice_transport_policy || 'all' });
    const callId = callRef.current?.id;
    pc.onicecandidate = (event) => {
      if (event.candidate && callId) {
        const payload = typeof event.candidate.toJSON === 'function' ? event.candidate.toJSON() : event.candidate;
        postSignal(callId, 'ice', payload).catch(() => { /* signaling will retry on next ICE candidate */ });
      }
    };
    pc.ontrack = (event) => {
      let stream = event.streams && event.streams[0];
      if (!stream) {
        stream = remoteStreamRef.current || new MediaStream();
        stream.addTrack(event.track);
      } else if (remoteStreamRef.current && remoteStreamRef.current !== stream) {
        if (!stream.getTracks().some(t => t.id === event.track.id)) stream.addTrack(event.track);
      }
      remoteStreamRef.current = stream;
      setRemoteStream(stream);
    };
    pc.onconnectionstatechange = () => {
      const state = pc.connectionState || '';
      setConnectionState(state);
      if (state === 'connected') {
        phaseSetter('connected');
        setStatusText('');
        setCallError('');
      } else if (state === 'failed') {
        setCallError('Connection failed. A TURN relay may be required on mobile networks, or the other person lost connection.');
      } else if (state === 'disconnected') {
        setStatusText('Reconnecting…');
      }
    };
    pcRef.current = pc;
    return pc;
  }, [phaseSetter, postSignal]);

  const getLocalMedia = useCallback(async (callType: 'audio' | 'video', requestFacing?: 'user' | 'environment') => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera and microphone access requires HTTPS and a supported mobile or desktop browser.');
    }
    const audioId = audioDeviceRef.current;
    const videoId = videoDeviceRef.current;
    const constraints: MediaStreamConstraints = {
      audio: audioId ? { deviceId: { exact: audioId }, echoCancellation: true, noiseSuppression: true } : { echoCancellation: true, noiseSuppression: true },
      video: callType === 'video'
        ? (videoId ? { deviceId: { exact: videoId }, width: { ideal: 1280 }, height: { ideal: 720 } } : { facingMode: { ideal: requestFacing || facingRef.current }, width: { ideal: 1280 }, height: { ideal: 720 } })
        : false,
    };
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    localStreamRef.current = stream;
    setLocalStream(stream);
    setMicMuted(false);
    setCameraOff(false);
    refreshDevices();
    return stream;
  }, [refreshDevices]);

  const attachTracks = useCallback((pc: RTCPeerConnection, stream: MediaStream) => {
    stream.getTracks().forEach(track => {
      const existing = pc.getSenders().find(s => s.track && s.track.kind === track.kind);
      if (existing) existing.replaceTrack(track).catch(() => { /* sender may be closing */ });
      else pc.addTrack(track, stream);
    });
  }, []);

  const beginCallerMediaAndOffer = useCallback(async () => {
    const current = callRef.current;
    if (!current || mediaStartedRef.current) return;
    mediaStartedRef.current = true;
    try {
      const cfg = await loadConfig();
      const pc = await createPeerConnection(cfg);
      const stream = await getLocalMedia(current.call_type);
      attachTracks(pc, stream);
      mediaReadyRef.current = true;
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await postSignal(current.id, 'offer', { type: offer.type, sdp: pc.localDescription?.sdp || offer.sdp });
      phaseSetter('connecting');
    } catch (error: any) {
      mediaStartedRef.current = false;
      const message = error?.name === 'NotAllowedError'
        ? 'Permission denied. Allow microphone and camera access in your browser to make this call.'
        : error?.name === 'NotFoundError'
          ? 'No microphone or camera was found on this device.'
          : (error?.message || 'Unable to start live audio/video. Check device permissions and HTTPS.');
      setCallError(message);
      try { await api.post(`/calls/${current.id}/end`, { reason: 'media_error' }); } catch { /* call may already be ending */ }
      breakDown('Call could not start');
    }
  }, [attachTracks, breakDown, createPeerConnection, getLocalMedia, loadConfig, phaseSetter, postSignal]);

  const beginRecipientMedia = useCallback(async (callType: 'audio' | 'video') => {
    if (mediaStartedRef.current) return;
    mediaStartedRef.current = true;
    try {
      const cfg = await loadConfig();
      const pc = await createPeerConnection(cfg);
      const stream = await getLocalMedia(callType);
      attachTracks(pc, stream);
      mediaReadyRef.current = true;
      phaseSetter('connecting');
    } catch (error: any) {
      mediaStartedRef.current = false;
      const message = error?.name === 'NotAllowedError'
        ? 'Permission denied. Allow microphone and camera access in your browser to answer this call.'
        : error?.name === 'NotFoundError'
          ? 'No microphone or camera was found on this device.'
          : (error?.message || 'Unable to start live audio/video. Check device permissions and HTTPS.');
      setCallError(message);
      const current = callRef.current;
      if (current) { try { await api.post(`/calls/${current.id}/end`, { reason: 'media_error' }); } catch { /* call may already be ending */ } }
      breakDown('Call could not start');
    }
  }, [attachTracks, breakDown, createPeerConnection, getLocalMedia, loadConfig, phaseSetter]);

  const handleSignal = useCallback(async (callId: number, signal: any) => {
    const pc = pcRef.current;
    if (!pc) return;
    const payload = signal.payload;
    try {
      if (signal.signal_type === 'offer') {
        if (callRef.current?.is_caller) return;
        if (pc.signalingState !== 'stable') return;
        await pc.setRemoteDescription(new RTCSessionDescription(payload));
        await flushPendingCandidates();
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await postSignal(callId, 'answer', { type: answer.type, sdp: pc.localDescription?.sdp || answer.sdp });
      } else if (signal.signal_type === 'answer') {
        if (!callRef.current?.is_caller) return;
        if (pc.signalingState !== 'have-local-offer') return;
        await pc.setRemoteDescription(new RTCSessionDescription(payload));
        await flushPendingCandidates();
      } else if (signal.signal_type === 'ice') {
        if (pc.remoteDescription) {
          try { await pc.addIceCandidate(payload); } catch { /* ignore invalid candidate */ }
        } else {
          pendingCandidatesRef.current.push(payload);
        }
      }
    } catch (error: any) {
      setCallError(error?.message || 'Call connection encountered a signaling problem.');
    }
  }, [flushPendingCandidates, postSignal]);

  // Global incoming call polling (polling is compatible with shared hosting; no persistent socket required).
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    let timer: number | undefined;
    const check = async () => {
      if (!callRef.current && phaseRef.current === 'idle') {
        try {
          const result = await api.get<{ incoming: CallInfo[]; active: CallInfo[] }>('/calls/active');
          if (!cancelled && !callRef.current && phaseRef.current === 'idle') {
            setIncoming(result.incoming?.[0] || null);
          }
        } catch { /* keep polling; calling may be temporarily offline */ }
      }
      if (!cancelled) timer = window.setTimeout(check, 3000);
    };
    check();
    return () => { cancelled = true; if (timer) window.clearTimeout(timer); };
  }, [user?.id]);

  // Current call status polling + signal polling + media initiation.
  useEffect(() => {
    const current = call;
    if (!current || phase === 'idle' || phase === 'ended') return;
    let cancelled = false;
    let statusTimer: number | undefined;
    let signalTimer: number | undefined;
    let mediaTimer: number | undefined;

    const checkStatus = async () => {
      try {
        const result = await api.get<{ call: CallInfo }>(`/calls/${current.id}`);
        if (cancelled) return;
        const fresh = result.call;
        callSetter(fresh);
        if (['rejected', 'missed', 'cancelled', 'ended', 'busy', 'failed'].includes(fresh.status)) {
          breakDown(fresh.status === 'ended' && fresh.end_reason === 'media_error' ? 'Call could not start' : endStatusMessage(fresh.status));
          return;
        }
        if (fresh.status === 'accepted' && fresh.is_caller && !mediaStartedRef.current) {
          beginCallerMediaAndOffer();
        }
      } catch (error: any) {
        if (!cancelled && error?.status === 404) breakDown('Call ended');
      }
      if (!cancelled && phaseRef.current !== 'idle' && phaseRef.current !== 'ended') statusTimer = window.setTimeout(checkStatus, 1500);
    };

    const pollSignals = async () => {
      const live = callRef.current;
      if (!live || ['ended', 'rejected', 'missed', 'cancelled', 'failed', 'busy'].includes(live.status) || phaseRef.current === 'ended') return;
      try {
        const result = await api.get<{ data: any[]; last_id: number; call_status: string }>(`/calls/${current.id}/signals?after=${lastSignalIdRef.current}`);
        if (cancelled) return;
        if (Array.isArray(result.data)) {
          for (const signal of result.data) {
            if (signal.signal_type === 'offer' && !callRef.current?.is_caller && (!pcRef.current || !mediaReadyRef.current)) break;
            if ((signal.signal_type === 'ice' || signal.signal_type === 'answer') && !pcRef.current) break;
            await handleSignal(current.id, signal);
            if (typeof signal.id === 'number' && signal.id > lastSignalIdRef.current) lastSignalIdRef.current = signal.id;
          }
        }
      } catch { /* transient polling error; next poll retries */ }
      if (!cancelled && (phaseRef.current as string) !== 'idle' && (phaseRef.current as string) !== 'ended') signalTimer = window.setTimeout(pollSignals, 1000);
    };

    const startMedia = async () => {
      if (cancelled) return;
      const live = callRef.current;
      if (!live) return;
      if (live.status === 'accepted') {
        if (live.is_caller) {
          if (!mediaStartedRef.current) await beginCallerMediaAndOffer();
        } else {
          if (!mediaStartedRef.current) await beginRecipientMedia(live.call_type);
        }
      }
    };

    checkStatus();
    pollSignals();
    startMedia();

    return () => {
      cancelled = true;
      if (statusTimer) window.clearTimeout(statusTimer);
      if (signalTimer) window.clearTimeout(signalTimer);
      if (mediaTimer) window.clearTimeout(mediaTimer);
    };
  }, [call?.id, phase === 'idle' || phase === 'ended']); // eslint-disable-line react-hooks/exhaustive-deps

  // Call duration timer.
  useEffect(() => {
    if (phase !== 'connected' && phase !== 'connecting') return;
    const started = call?.accepted_at ? new Date(String(call.accepted_at).replace(' ', 'T') + (String(call.accepted_at).includes('Z') ? '' : 'Z')).getTime() : Date.now();
    const tick = () => setElapsedSeconds(Math.max(0, Math.floor((Date.now() - (Number.isNaN(started) ? Date.now() : started)) / 1000)));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [phase, call?.accepted_at]);

  // End active call cleanly on tab close without sending media anywhere.
  useEffect(() => {
    const onBeforeUnload = () => {
      const live = callRef.current;
      if (!live) return;
      const token = localStorage.getItem('altar_token');
      try {
        fetch(apiUrl(`/calls/${live.id}/end`), {
          method: 'POST', keepalive: true,
          headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify({ reason: 'page_closed' }),
        }).catch(() => { /* best effort */ });
      } catch { /* best effort */ }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  useEffect(() => () => {
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    stopMedia();
  }, [stopMedia]);

  const startCall = useCallback(async (peerId: number, callType: 'audio' | 'video') => {
    if (phaseRef.current !== 'idle' || callRef.current) return;
    setCallError('');
    setStatusText('Calling…');
    try {
      const cfg = await api.get<CallConfig>('/calls/config');
      configRef.current = cfg;
      const result = await api.post<{ ok: boolean; id: number; call: CallInfo }>('/calls/initiate', { recipient_id: peerId, call_type: callType });
      lastSignalIdRef.current = 0;
      mediaStartedRef.current = false;
      mediaReadyRef.current = false;
      callSetter(result.call);
      phaseSetter('ringing');
      setIncoming(null);
    } catch (error: any) {
      setCallError(error?.message || 'Unable to start the call.');
      setStatusText('');
      phaseSetter('idle');
      throw error;
    }
  }, [callSetter, phaseSetter]);

  const acceptCall = useCallback(async () => {
    const target = incoming;
    if (!target) return;
    setCallError('');
    try {
      const result = await api.post<{ ok: boolean; call: CallInfo }>(`/calls/${target.id}/accept`, {});
      setIncoming(null);
      lastSignalIdRef.current = 0;
      mediaStartedRef.current = false;
      mediaReadyRef.current = false;
      callSetter(result.call);
      phaseSetter('connecting');
      setStatusText('Connecting…');
    } catch (error: any) {
      setIncoming(null);
      setCallError(error?.message || 'Unable to answer this call.');
    }
  }, [incoming, callSetter, phaseSetter]);

  const rejectCall = useCallback(async () => {
    const target = incoming;
    if (!target) return;
    setIncoming(null);
    try { await api.post(`/calls/${target.id}/reject`, {}); } catch { /* already ended */ }
  }, [incoming]);

  const endCall = useCallback(async () => {
    const live = callRef.current;
    if (!live) return;
    stopMedia();
    phaseSetter('ended');
    setStatusText('Call ended');
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => { callSetter(null); setStatusText(''); setCallError(''); phaseSetter('idle'); }, 900);
    try { await api.post(`/calls/${live.id}/end`, { reason: 'ended_by_user' }); } catch { /* server cleanup will expire the call */ }
  }, [callSetter, phaseSetter, stopMedia]);

  const toggleMic = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const tracks = stream.getAudioTracks();
    if (!tracks.length) return;
    const currentlyMuted = tracks.every(track => !track.enabled);
    const nextMuted = !currentlyMuted;
    tracks.forEach(track => { track.enabled = !nextMuted; });
    setMicMuted(nextMuted);
  }, []);

  const toggleCamera = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const tracks = stream.getVideoTracks();
    if (!tracks.length) return;
    const currentlyOff = tracks.every(track => !track.enabled);
    const nextOff = !currentlyOff;
    tracks.forEach(track => { track.enabled = !nextOff; });
    setCameraOff(nextOff);
  }, []);

  const switchCamera = useCallback(async () => {
    const stream = localStreamRef.current;
    const pc = pcRef.current;
    if (!stream || !pc) return;
    const nextFacing: 'user' | 'environment' = facingRef.current === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    try {
      const fresh = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: nextFacing }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      const newTrack = fresh.getVideoTracks()[0];
      if (!newTrack) return;
      const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
      if (sender) await sender.replaceTrack(newTrack);
      stream.getVideoTracks().forEach(track => { track.stop(); stream.removeTrack(track); });
      stream.addTrack(newTrack);
      if (cameraOff) newTrack.enabled = false;
      setLocalStream(new MediaStream(stream.getTracks()));
    } catch {
      setCallError('Unable to switch camera on this device.');
    }
  }, [cameraOff]);

  const selectDevice = useCallback(async (kind: 'audio' | 'video', deviceId: string) => {
    if (kind === 'audio') setSelectedAudioId(deviceId); else setSelectedVideoId(deviceId);
    if (kind === 'audio') audioDeviceRef.current = deviceId; else videoDeviceRef.current = deviceId;
    const stream = localStreamRef.current;
    const pc = pcRef.current;
    if (!stream || !pc) return;
    const callType = callRef.current?.call_type || 'audio';
    try {
      const constraints: MediaStreamConstraints = kind === 'audio'
        ? { audio: { deviceId: { exact: deviceId }, echoCancellation: true, noiseSuppression: true }, video: false }
        : { video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };
      if (kind === 'video' && callType !== 'video') return;
      const fresh = await navigator.mediaDevices.getUserMedia(constraints);
      const newTrack = kind === 'audio' ? fresh.getAudioTracks()[0] : fresh.getVideoTracks()[0];
      if (!newTrack) return;
      const sender = pc.getSenders().find(s => s.track && s.track.kind === kind);
      if (sender) await sender.replaceTrack(newTrack);
      stream.getTracks().filter(t => t.kind === kind).forEach(t => { t.stop(); stream.removeTrack(t); });
      stream.addTrack(newTrack);
      if (kind === 'audio' && micMuted) newTrack.enabled = false;
      if (kind === 'video' && cameraOff) newTrack.enabled = false;
      setLocalStream(new MediaStream(stream.getTracks()));
    } catch {
      setCallError(kind === 'audio' ? 'Unable to switch microphone.' : 'Unable to switch camera device.');
    }
  }, [cameraOff, micMuted]);

  const value = useMemo<CallContextValue>(() => ({
    incoming, call, phase, statusText, callError, localStream, remoteStream, micMuted, cameraOff, facingMode,
    connectionState, elapsedSeconds, devices, selectedAudioId, selectedVideoId,
    startCall, acceptCall, rejectCall, endCall, toggleMic, toggleCamera, switchCamera, selectDevice,
  }), [incoming, call, phase, statusText, callError, localStream, remoteStream, micMuted, cameraOff, facingMode, connectionState, elapsedSeconds, devices, selectedAudioId, selectedVideoId, startCall, acceptCall, rejectCall, endCall, toggleMic, toggleCamera, switchCamera, selectDevice]);

  return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
}

export function useCall(): CallContextValue {
  const ctx = useContext(CallContext);
  if (!ctx) throw new Error('useCall must be used inside CallProvider');
  return ctx;
}
