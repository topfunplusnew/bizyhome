import { create } from 'zustand';
import { clientFetch } from '@/utils/clientFetch';
import { eventManager } from '@/lib/eventManager';
import Cookies from 'js-cookie';

// 用户元数据类型定义
export interface UserMetadata {
  id: string;
  name: string;
  status: 'normal' | 'disable';
  avatar?: string;
  introduction?: string;
  auth: 0 | 1 | 2;
  auth_type: 0 | 1;
  level?: number;
  online_tester?: boolean;
  third_party_binds?: {
    phone?: boolean;
    siliconcloud: boolean;
    wechat: boolean;
    discord?: boolean;
    github?: boolean;
    google?: boolean;
    h5wechat?: boolean;
  };
  homepages?: Array<{
    social_icon: 'bilibili' | 'xiaohongshu' | 'douyin' | 'tiktok' | 'weibo' | 'other';
    social_url: string;
  }>;
  space_banner?: string;
  counter?: {
    api_called_count: number;
    model_used_count: number;
    liked_count: number;
    forked_count: number;
    workflow_downloaded_count: number;
    follower_count: number;
    following_count: number;
  };
  followed?: boolean;
}

// 钱包信息类型定义
export interface UserWallet {
  charge_balance: string;
  gift_balance: string;
  total_balance: string;
  charge_today_expired: boolean;
  gift_today_expired: boolean;
  total_balance_amount: string;
  charge_balance_amount: string;
  gift_balance_amount: string;
}

// 字典数据类型定义
export interface DictData {
  tags?: Array<{ id: string; label: string; position?: string; class?: string }>;
  [key: string]: any;
}

interface UserState {
  // 用户数据
  metadata: UserMetadata | null;
  wallet: UserWallet | null;
  dictData: DictData | null;

  // 加载状态
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;

  // 缓存控制
  lastFetchedTime: number | null;
  lastDictFetchedTime: number | null;

  // 方法
  fetchUserMetadata: (forceRefresh?: boolean) => Promise<UserMetadata | null>;
  fetchUserWallet: (forceRefresh?: boolean) => Promise<UserWallet | null>;
  fetchDictData: (forceRefresh?: boolean) => Promise<DictData | null>;
  clearUserData: () => void;
  updateUserMetadata: (data: Partial<UserMetadata>) => Promise<boolean>;
}

// 缓存过期时间
const CACHE_EXPIRY_TIME = 2 * 60 * 60 * 1000; // 2小时
const DICT_CACHE_EXPIRY_TIME = 24 * 60 * 60 * 1000; // 24小时

export const useUserStore = create<UserState>((set, get) => ({
  metadata: null,
  wallet: null,
  dictData: null,
  isLoading: false,
  isError: false,
  errorMessage: '',
  lastFetchedTime: null,
  lastDictFetchedTime: null,

  fetchUserMetadata: async (forceRefresh = false) => {
    const { metadata, lastFetchedTime } = get();
    const now = Date.now();

    // 如果有缓存并且缓存未过期，且不强制刷新，则使用缓存
    if (!forceRefresh && metadata && lastFetchedTime && now - lastFetchedTime < CACHE_EXPIRY_TIME) {
      return metadata;
    }

    // 设置加载状态
    set({ isLoading: true, isError: false, errorMessage: '' });

    const metadataResponse = await clientFetch('/x/v1/user/metadata');

    if (metadataResponse && metadataResponse.data) {
      let userData = metadataResponse.data;
      const userId = userData.id;

      // 获取更详细的个人空间数据
      try {
        const detailResponse = await clientFetch(`/x/v1/userspace/${userId}/detail`);
        if (detailResponse && (detailResponse.success || detailResponse.code === 20000)) {
          userData = {
            ...userData,
            ...detailResponse.data.metadata,
            counter: detailResponse.data.counter,
            followed: detailResponse.data.followed,
          };
        }
      } catch (error) {
        console.error('获取个人空间详情失败:', error);
      }

      if (userData.online_tester) {
        Cookies.set('abtest', 'bza-849c108f-3d91-4600-ae04-65e6d0bc1345', {
          domain: '.bizyair.cn',
        });
      } else {
        Cookies.remove('abtest', { domain: '.bizyair.cn' });
      }
      // 更新状态
      set({
        metadata: userData,
        isLoading: false,
        lastFetchedTime: now,
      });

      return userData;
    } else {
      set({
        isLoading: false,
        isError: true,
        errorMessage: (metadataResponse && metadataResponse.error) || '获取用户信息失败',
      });
      return null;
    }
  },

  fetchUserWallet: async (forceRefresh = false) => {
    const { wallet, lastFetchedTime } = get();
    const now = Date.now();

    // 如果有缓存并且缓存未过期，且不强制刷新，则使用缓存
    if (!forceRefresh && wallet && lastFetchedTime && now - lastFetchedTime < CACHE_EXPIRY_TIME) {
      return wallet;
    }

    // 设置加载状态
    set({ isLoading: true, isError: false, errorMessage: '' });

    const walletResponse = await clientFetch('/y/v1/wallet');

    if (walletResponse.data) {
      const walletData = walletResponse.data;

      // 更新状态
      set({
        wallet: walletData,
        isLoading: false,
        lastFetchedTime: now,
      });

      return walletData;
    } else {
      // 处理错误情况
      set({
        isLoading: false,
        isError: true,
        errorMessage: walletResponse.error || '获取钱包信息失败',
      });
      return null;
    }
  },

  fetchDictData: async (forceRefresh = false) => {
    const { dictData, lastDictFetchedTime } = get();
    const now = Date.now();

    // 如果有缓存并且缓存未过期，且不强制刷新，则使用缓存
    if (
      !forceRefresh &&
      dictData &&
      lastDictFetchedTime &&
      now - lastDictFetchedTime < DICT_CACHE_EXPIRY_TIME
    ) {
      return dictData;
    }

    try {
      const dictResponse = await clientFetch('/x/v1/dict');

      if (dictResponse && dictResponse.data) {
        const dictData = dictResponse.data;

        // 更新状态
        set({
          dictData,
          lastDictFetchedTime: now,
        });

        return dictData;
      } else {
        console.error('获取字典数据失败:', dictResponse?.error || '未知错误');
        return null;
      }
    } catch (error) {
      console.error('获取字典数据失败:', error);
      return null;
    }
  },

  clearUserData: () => {
    set({
      metadata: null,
      wallet: null,
      dictData: null,
      lastFetchedTime: null,
      lastDictFetchedTime: null,
      isError: false,
      errorMessage: '',
    });
  },

  updateUserMetadata: async data => {
    set({ isLoading: true, isError: false, errorMessage: '' });

    const response = await clientFetch('/x/v1/userspace/update_user', {
      method: 'PUT',
      body: data,
    });

    if (response && (response.code === 20000 || response.code === 200)) {
      // 更新成功后，重新获取最新的用户数据
      await get().fetchUserMetadata(true);

      // 触发用户更新事件，通知其他组件
      eventManager.emit('user:update', { skipWalletDialog: true });

      set({ isLoading: false });
      return true;
    } else {
      set({
        isLoading: false,
        isError: true,
        errorMessage: (response && response.error) || '更新用户信息失败',
      });
      return false;
    }
  },
}));

// 监听登出事件，清除用户数据
eventManager.on('user:logout', () => {
  useUserStore.getState().clearUserData();
});
