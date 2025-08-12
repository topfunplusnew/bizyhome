# 字典数据请求迁移到 userStore 总结

## 修改概述

将 `clientFetch('/x/v1/dict')` 请求从各个组件中迁移到 `src/store/userStore.ts` 中，实现统一管理和缓存。

## 修改的文件

### 1. src/store/userStore.ts

- 添加了 `DictData` 接口定义
- 添加了 `dictData` 状态和 `lastDictFetchedTime` 缓存时间
- 添加了 `fetchDictData` 方法，支持缓存机制（24小时缓存）
- 在 `clearUserData` 方法中添加了字典数据的清理

### 2. src/app/pc/community/models/[type]/[id]/page.tsx

- 导入 `useUserStore`
- 移除本地的 `dictData` 状态
- 使用 store 中的 `fetchDictData` 和 `dictData`
- 修复了 `dictData` 可能为 null 的问题

### 3. src/app/wap/community/models/[type]/[id]/page.tsx

- 导入 `useUserStore`
- 移除本地的 `dictData` 状态
- 使用 store 中的 `fetchDictData` 和 `dictData`
- 修复了 `dictData` 可能为 null 的问题

### 4. src/app/pc/community/components/ModelList.tsx

- 导入 `useUserStore`
- 移除本地的 `dictData` 状态
- 使用 store 中的 `fetchDictData` 和 `dictData`
- 修复了 `dictData` 可能为 null 的问题

### 5. src/app/wap/community/components/ModelList.tsx

- 导入 `useUserStore`
- 移除本地的 `dictData` 状态
- 使用 store 中的 `fetchDictData` 和 `dictData`
- 修复了 `dictData` 可能为 null 的问题

## 主要改进

1. **统一管理**: 所有字典数据请求现在都通过 userStore 进行
2. **缓存机制**: 实现了24小时的缓存机制，减少重复请求
3. **错误处理**: 统一的错误处理逻辑
4. **类型安全**: 添加了 `DictData` 接口定义，提高类型安全性
5. **状态同步**: 字典数据状态在用户登出时会被正确清理

## 使用方式

在组件中使用字典数据：

```typescript
import { useUserStore } from '@/store/userStore';

const { fetchDictData, dictData } = useUserStore();

// 获取字典数据
const getDictData = async () => {
  await fetchDictData();
};

// 使用字典数据
const tagname = (tagId: string) => {
  const tag = dictData?.tags?.find((tag: any) => tag.id === tagId);
  return tag?.label || tagId;
};
```

## 缓存策略

- 字典数据缓存时间为 24 小时
- 支持强制刷新参数 `forceRefresh`
- 缓存过期后会自动重新获取

## 注意事项

- 所有使用 `dictData` 的地方都需要处理可能为 null 的情况
- 使用可选链操作符 `?.` 来安全访问字典数据
- 在组件卸载时，缓存会自动保留，下次访问时可以直接使用
