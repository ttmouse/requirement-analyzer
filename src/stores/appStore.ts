import { create } from 'zustand';
import type {
  ExcelRow,
  AnalysisItem,
  FieldMapping,
  AIConfig,
  FilterState,
  UploadStatus,
  AnalysisResult,
} from '../types';

interface AppState {
  excelData: ExcelRow[] | null;
  columnNames: string[];
  fieldMapping: FieldMapping;
  config: AIConfig;
  items: AnalysisItem[];
  progress: { total: number; completed: number; failed: number };
  uploadStatus: UploadStatus;
  filters: FilterState;
  selectedItemId: string | null;
  setExcelData: (data: ExcelRow[], columns: string[]) => void;
  setFieldMapping: (mapping: Partial<FieldMapping>) => void;
  setConfig: (config: Partial<AIConfig>) => void;
  setItems: (items: AnalysisItem[]) => void;
  addItems: (items: AnalysisItem[]) => void;
  updateItem: (id: string, updates: Partial<AnalysisItem>) => void;
  updateItemAnalysis: (id: string, analysis: AnalysisResult) => void;
  setProgress: (progress: Partial<{ total: number; completed: number; failed: number }>) => void;
  setUploadStatus: (status: UploadStatus) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  setSelectedItemId: (id: string | null) => void;
  reset: () => void;
}

const CONFIG_STORAGE_KEY = 'requirement-analyzer-config';

const defaultConfig: AIConfig = {
  providerType: 'anthropic-compatible',
  baseUrl: 'https://api.minimax.io/anthropic',
  apiKey: '',
  model: 'MiniMax-M2.7',
  maxConcurrency: 5,
  retryAttempts: 3,
};

function loadConfigFromStorage(): AIConfig {
  try {
    const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (stored) {
      return { ...defaultConfig, ...JSON.parse(stored) };
    }
  } catch {}
  return defaultConfig;
}

function saveConfigToStorage(config: AIConfig) {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {}
}

const initialState = {
  excelData: null,
  columnNames: [] as string[],
  fieldMapping: { description_field: '' } as FieldMapping,
  config: loadConfigFromStorage() as AIConfig,
  items: [] as AnalysisItem[],
  progress: { total: 0, completed: 0, failed: 0 },
  uploadStatus: 'idle' as UploadStatus,
  filters: {
    requestType: '全部' as const,
    isRealRequirement: '全部' as const,
    businessModule: '全部' as const,
    priority: '全部' as const,
    handlingSuggestion: '全部' as const,
  },
  selectedItemId: null as string | null,
};

export const useAppStore = create<AppState>((set) => ({
  ...initialState,

  setExcelData: (data, columns) => set({ excelData: data, columnNames: columns }),

  setFieldMapping: (mapping) =>
    set((state) => ({
      fieldMapping: { ...state.fieldMapping, ...mapping },
    })),

  setConfig: (config) =>
    set((state) => {
      const newConfig = { ...state.config, ...config };
      saveConfigToStorage(newConfig);
      return { config: newConfig };
    }),

  setItems: (items) => set({ items }),

  addItems: (newItems) =>
    set((state) => ({ items: [...state.items, ...newItems] })),

  updateItem: (id, updates) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    })),

  updateItemAnalysis: (id, analysis) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id
          ? {
              ...item,
              analysis,
              status: 'completed' as const,
              analyzedAt: new Date().toISOString(),
            }
          : item
      ),
    })),

  setProgress: (progress) =>
    set((state) => ({
      progress: { ...state.progress, ...progress },
    })),

  setUploadStatus: (status) => set({ uploadStatus: status }),

  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),

  resetFilters: () => set({ filters: initialState.filters }),

  setSelectedItemId: (id) => set({ selectedItemId: id }),

  reset: () => set(initialState),
}));
