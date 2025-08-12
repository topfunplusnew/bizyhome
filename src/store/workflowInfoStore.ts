import { create } from 'zustand';

interface WorkflowInfoState {
  checksum: string | null;
  contentKey: string | null;
  setChecksum: (checksum: string | null) => void;
  setContentKey: (contentKey: string | null) => void;
  setWorkflowInfo: (checksum: string | null, contentKey: string | null) => void;
  clearWorkflowInfo: () => void;
}

export const useWorkflowInfoStore = create<WorkflowInfoState>(set => ({
  checksum: null,
  contentKey: null,
  setChecksum: (checksum: string | null) => set({ checksum }),
  setContentKey: (contentKey: string | null) => set({ contentKey }),
  setWorkflowInfo: (checksum: string | null, contentKey: string | null) =>
    set({ checksum, contentKey }),
  clearWorkflowInfo: () => set({ checksum: null, contentKey: null }),
}));
