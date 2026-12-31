import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { API_BASE_URL } from '../services/api';

export interface AdminRealtimeEvent {
  type: string;
  method?: string;
  path?: string;
  timestamp: string;
}

type Listener = (event: AdminRealtimeEvent) => void;

interface AdminRealtimeContextValue {
  isConnected: boolean;
  lastEvent: AdminRealtimeEvent | null;
  subscribe: (listener: Listener) => () => void;
}

const AdminRealtimeContext = createContext<AdminRealtimeContextValue>({
  isConnected: false,
  lastEvent: null,
  subscribe: () => () => {},
});

export const AdminRealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<AdminRealtimeEvent | null>(null);
  const listenersRef = useRef<Set<Listener>>(new Set());

  const notifyListeners = (event: AdminRealtimeEvent) => {
    setLastEvent(event);
    listenersRef.current.forEach((listener) => {
      try {
        listener(event);
      } catch {
        // Ignore individual listener errors
      }
    });
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const streamUrl = token
      ? `${API_BASE_URL}/admin/events/stream?token=${encodeURIComponent(token)}`
      : `${API_BASE_URL}/admin/events/stream`;

    let eventSource: EventSource | null = null;
    let fallbackTimer: number | null = null;
    let closed = false;

    const startFallbackPolling = () => {
      if (fallbackTimer !== null) return;
      fallbackTimer = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          notifyListeners({
            type: 'sync',
            timestamp: new Date().toISOString(),
          });
        }
      }, 15000);
    };

    const stopFallbackPolling = () => {
      if (fallbackTimer !== null) {
        window.clearInterval(fallbackTimer);
        fallbackTimer = null;
      }
    };

    try {
      eventSource = new EventSource(streamUrl, { withCredentials: true });

      eventSource.addEventListener('connected', () => {
        if (closed) return;
        setIsConnected(true);
        stopFallbackPolling();
      });

      eventSource.addEventListener('admin-update', (msg: MessageEvent) => {
        if (closed) return;
        try {
          const parsed = JSON.parse(msg.data) as AdminRealtimeEvent;
          notifyListeners(parsed);
        } catch {
          notifyListeners({ type: 'platform', timestamp: new Date().toISOString() });
        }
      });

      eventSource.onerror = () => {
        if (closed) return;
        setIsConnected(false);
        startFallbackPolling();
      };
    } catch {
      setIsConnected(false);
      startFallbackPolling();
    }

    return () => {
      closed = true;
      stopFallbackPolling();
      eventSource?.close();
    };
  }, []);

  const subscribe = (listener: Listener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  };

  return (
    <AdminRealtimeContext.Provider value={{ isConnected, lastEvent, subscribe }}>
      {children}
    </AdminRealtimeContext.Provider>
  );
};

/**
 * Subscribes an Admin page or component to real-time platform updates.
 * Debounces rapid bursts of events (default 250ms) to avoid redundant API calls.
 */
export const useAdminRealtime = (
  onUpdate: (event: AdminRealtimeEvent) => void,
  debounceMs = 250
) => {
  const { subscribe, isConnected, lastEvent } = useContext(AdminRealtimeContext);
  const callbackRef = useRef(onUpdate);
  callbackRef.current = onUpdate;

  useEffect(() => {
    let timer: number | null = null;
    const unsubscribe = subscribe((event) => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        callbackRef.current(event);
      }, debounceMs);
    });

    return () => {
      if (timer !== null) window.clearTimeout(timer);
      unsubscribe();
    };
  }, [subscribe, debounceMs]);

  return { isConnected, lastEvent };
};
