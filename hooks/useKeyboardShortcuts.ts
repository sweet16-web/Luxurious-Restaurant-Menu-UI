import { useEffect } from 'react';

interface UseKeyboardShortcutsProps {
  onAdminDashboard: () => void;
  onCapacityMonitor: () => void;
}

export function useKeyboardShortcuts({ 
  onAdminDashboard, 
  onCapacityMonitor 
}: UseKeyboardShortcutsProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key === 'A') {
        event.preventDefault();
        onAdminDashboard();
      } else if (event.ctrlKey && event.shiftKey && event.key === 'C') {
        event.preventDefault();
        onCapacityMonitor();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onAdminDashboard, onCapacityMonitor]);
}