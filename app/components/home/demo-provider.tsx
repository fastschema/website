import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  isLiveDemoSupported,
  launchDemo,
  resetDemo,
  subscribeDemoProgress,
} from '@/lib/wasm-demo-loader';

export const DEMO_UNSUPPORTED_MESSAGE =
  'Your browser does not support the live demo. Please use a recent version of Chrome, Firefox, Edge or Safari.';

export type DemoPhase = 'idle' | 'loading' | 'ready' | 'error';

type DemoContextValue = {
  phase: DemoPhase;
  percent: number;
  status: string;
  launch: () => Promise<void>;
  reset: () => Promise<void>;
};

const DemoContext = createContext<DemoContextValue | null>(null);

// Shared demo state so the launcher and the API playground agree on whether the
// backend is live, and either can start the same launch flow. Booting still
// happens only on an explicit user action (the launch call), never on mount.
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<DemoPhase>('idle');
  const [percent, setPercent] = useState(0);
  const [status, setStatus] = useState('');
  const downloadDone = useRef(false);

  useEffect(() => {
    const unsubscribe = subscribeDemoProgress(
      ({ ratio, loaded, total }) => {
        if (total > 0) {
          setPercent(Math.round(ratio * 90));
          setStatus(`Downloading runtime ${Math.round(ratio * 100)}%`);
          if (ratio >= 1 && !downloadDone.current) {
            downloadDone.current = true;
            setStatus('Starting FastSchema');
          }
        } else {
          setStatus(`Downloading runtime ${(loaded / 1048576).toFixed(1)} MB`);
        }
      },
      (message) => {
        setPhase('error');
        setStatus(
          message === 'unsupported-browser'
            ? DEMO_UNSUPPORTED_MESSAGE
            : `Failed to load runtime: ${message}`,
        );
      },
    );
    return unsubscribe;
  }, []);

  const launch = useCallback(async () => {
    setPhase((current) => {
      if (current === 'loading' || current === 'ready') return current;
      return 'loading';
    });
    if (!isLiveDemoSupported()) {
      setPhase('error');
      setStatus(DEMO_UNSUPPORTED_MESSAGE);
      return;
    }
    setStatus('Booting FastSchema');
    downloadDone.current = false;
    // Start the dash with its sidebar collapsed so the schema editor gets the
    // space. Same-origin, so the iframe reads this before it mounts.
    document.cookie = 'sidebar_state=false; path=/';
    try {
      await launchDemo();
      setPercent(100);
      setPhase('ready');
      setStatus('Running locally. Data persists across reloads.');
    } catch (error) {
      setPhase('error');
      setStatus(
        `Failed to start: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }, []);

  const reset = useCallback(() => resetDemo(), []);

  return (
    <DemoContext.Provider value={{ phase, percent, status, launch, reset }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo(): DemoContextValue {
  const value = useContext(DemoContext);
  if (!value) throw new Error('useDemo must be used within a DemoProvider');
  return value;
}
