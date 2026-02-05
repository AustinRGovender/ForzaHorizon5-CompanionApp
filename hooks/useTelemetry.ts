import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { DEFAULT_TELEMETRY, TelemetryData } from '../types/telemetry';

// Use the same IP that Expo/Metro detected for this PC
// CHANGE THIS TO YOUR PC'S LOCAL IP ADDRESS BEFORE RUNNING THE APP
const SERVER_IP = 'YOUR_PC_IP_ADDRESS_HERE'; // e.g. '192.168.1.000'
const WS_URL = Platform.OS === 'web'
  ? 'ws://localhost:8765'
  : `ws://${SERVER_IP}:8765`;
const RECONNECT_DELAY = 2000;

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';

export function useTelemetry() {
  const [telemetry, setTelemetry] = useState<TelemetryData>(DEFAULT_TELEMETRY);
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    setStatus('connecting');
    console.log(`[Telemetry] Connecting to ${WS_URL}...`);

    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus('connected');
        console.log('[Telemetry] Connected to bridge server');
      };

      ws.onmessage = (event) => {
        try {
          // React Native may deliver data as string, Blob, or ArrayBuffer
          const raw = event.data;
          if (typeof raw === 'string') {
            const data: TelemetryData = JSON.parse(raw);
            setTelemetry(data);
          } else if (raw instanceof ArrayBuffer) {
            const text = new TextDecoder().decode(raw);
            const data: TelemetryData = JSON.parse(text);
            setTelemetry(data);
          } else if (raw instanceof Blob) {
            raw.text().then((text: string) => {
              const data: TelemetryData = JSON.parse(text);
              setTelemetry(data);
            });
          }
        } catch {
          // ignore parse errors
        }
      };

      ws.onclose = (e) => {
        console.log(`[Telemetry] Disconnected (code: ${e.code}, reason: ${e.reason})`);
        setStatus('disconnected');
        wsRef.current = null;
        // Auto-reconnect
        reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY);
      };

      ws.onerror = (e) => {
        console.log('[Telemetry] WebSocket error:', e);
        ws.close();
      };
    } catch {
      setStatus('disconnected');
      reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY);
    }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return { telemetry, status };
}
