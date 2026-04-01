import { create } from 'zustand';
import type { ConnectedReport, VisualData } from '../types';

interface AppState {
  // Selected report
  selectedReport: ConnectedReport | null;
  setSelectedReport: (report: ConnectedReport | null) => void;
  
  // Selected visual (for insights)
  selectedVisual: VisualData | null;
  setSelectedVisual: (visual: VisualData | null) => void;
  
  // Insights panel visibility
  showInsights: boolean;
  setShowInsights: (show: boolean) => void;
  toggleInsights: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Report
  selectedReport: null,
  setSelectedReport: (report) => set({ selectedReport: report }),
  
  // Visual
  selectedVisual: null,
  setSelectedVisual: (visual) => set({ selectedVisual: visual }),
  
  // Insights panel
  showInsights: false,
  setShowInsights: (show) => set({ showInsights: show }),
  toggleInsights: () => set((state) => ({ showInsights: !state.showInsights })),
}));
