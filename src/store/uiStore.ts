import { create } from 'zustand';

interface UiStoreState {
  loginDialogOpen: boolean;
  openLoginDialog: () => void;
  closeLoginDialog: () => void;
  toggleLoginDialog: (open?: boolean) => void;
  bindPhoneDialogOpen: boolean;
  openBindPhoneDialog: () => void;
  closeBindPhoneDialog: () => void;
  thirdPartyAuthDialogOpen: boolean;
  openThirdPartyAuthDialog: () => void;
  closeThirdPartyAuthDialog: () => void;
}

export const useUiStore = create<UiStoreState>(set => ({
  loginDialogOpen: false,
  openLoginDialog: () => set({ loginDialogOpen: true }),
  closeLoginDialog: () => set({ loginDialogOpen: false }),
  toggleLoginDialog: open => set(state => ({ loginDialogOpen: open ?? !state.loginDialogOpen })),
  bindPhoneDialogOpen: false,
  openBindPhoneDialog: () => set({ bindPhoneDialogOpen: true }),
  closeBindPhoneDialog: () => set({ bindPhoneDialogOpen: false }),
  thirdPartyAuthDialogOpen: false,
  openThirdPartyAuthDialog: () => set({ thirdPartyAuthDialogOpen: true }),
  closeThirdPartyAuthDialog: () => set({ thirdPartyAuthDialogOpen: false }),
}));
