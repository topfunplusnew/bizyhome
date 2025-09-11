'use client';

import React, { useEffect, useState, forwardRef, useImperativeHandle, useRef } from 'react';
import { ChevronsRight, ListFilter, Settings, Check, ChevronsLeft, HelpCircle } from 'lucide-react';
import VTooltip from '@/components/pc/models/vTooltip';
import TaskList, { TaskListRef } from './TaskList';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useTaskStore } from '@/store/taskStore';
import LineSwitcherDrawer from '@/components/pc/models/LineSwitcherDrawer';
interface TaskSidebarProps {
  showRightSidebar: boolean;
  setShowRightSidebar: (show: boolean) => void;
  onToggleClick?: () => void; // 可选的额外点击处理函数
  title?: string; // 可自定义标题
  children?: React.ReactNode; // 可以传入自定义内容替代TaskList
  type?: 'WEBAPP' | 'ONLINE_COMFYUI';
  isExportMode?: boolean; // 新增发布模式参数
  isEditWorkflowMode?: boolean;
}

export interface TaskSidebarRef {
  resetScroll: () => void;
}

const TaskSidebar = forwardRef<TaskSidebarRef, TaskSidebarProps>(
  (
    {
      showRightSidebar,
      setShowRightSidebar,
      onToggleClick,
      title = '任务列表',
      children,
      type,
      isExportMode,
      isEditWorkflowMode,
    },
    ref
  ) => {
    const [suppressPreviewOutput, setSuppressPreviewOutput] = useState(true);
    const [showLineDrawer, setShowLineDrawer] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const taskListRef = useRef<TaskListRef>(null);
    const lineDrawerTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const { selectedStatuses, toggleStatus, getData } = useTaskStore();

    // 暴露重置滚动位置的方法给父组件
    useImperativeHandle(ref, () => ({
      resetScroll: () => {
        taskListRef.current?.resetScroll();
      },
    }));

    const handleToggleClick = () => {
      setShowRightSidebar(!showRightSidebar);
      onToggleClick?.(); // 执行额外的点击处理函数
    };

    const ChangeSwitch = (checked: boolean) => {
      setSuppressPreviewOutput(checked);
      localStorage.setItem('suppress_preview_output', checked ? 'true' : 'false');
    };

    const handleLineDrawerMouseEnter = () => {
      if (lineDrawerTimeoutRef.current) {
        clearTimeout(lineDrawerTimeoutRef.current);
        lineDrawerTimeoutRef.current = null;
      }
      setShowLineDrawer(true);
    };

    const handleLineDrawerMouseLeave = () => {
      lineDrawerTimeoutRef.current = setTimeout(() => {
        setShowLineDrawer(false);
      }, 300); // 300ms 延迟hover
    };

    useEffect(() => {
      const suppress_preview_output =
        localStorage.getItem('suppress_preview_output') === 'true' ||
        !localStorage.getItem('suppress_preview_output');
      setSuppressPreviewOutput(suppress_preview_output);
    }, []);

    // 清理定时器
    useEffect(() => {
      return () => {
        if (lineDrawerTimeoutRef.current) {
          clearTimeout(lineDrawerTimeoutRef.current);
        }
      };
    }, []);

    // 当筛选条件改变时重新获取数据
    useEffect(() => {
      getData(1, false);
    }, [selectedStatuses, getData]);

    // 状态选项
    const statusOptions = [
      { value: 'Running', label: '生成中' },
      { value: 'Queuing', label: '排队中' },
      { value: 'Preparing', label: '准备中' },
      { value: 'Failed', label: '失败' },
      { value: 'Success', label: '完成' },
    ];

    return (
      <div
        className={`relative h-full transition-all duration-300 overflow-hidden ${
          showRightSidebar ? 'w-72' : 'w-8'
        }`}
      >
        {/* 主侧边栏 */}
        <div className="h-full w-72 flex flex-col bg-[#232734] text-white p-3 pr-0 box-border relative">
          <div className="h-12 p-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-base">{title}</div>
              <span className="flex items-center gap-2">
                <VTooltip content="筛选">
                  <Popover>
                    <PopoverTrigger asChild>
                      <ListFilter className="w-4 h-4 cursor-pointer" />
                    </PopoverTrigger>
                    <PopoverContent className="w-56">
                      {/* 筛选条件 */}
                      <div className="space-y-2">
                        {statusOptions.map(option => (
                          <div
                            key={option.value}
                            className="hover:bg-[#2b3448] cursor-pointer flex items-center text-sm"
                            onClick={() => toggleStatus(option.value)}
                          >
                            <div
                              className={cn(
                                'mr-2 flex h-4 w-4 items-center justify-center rounded border border-[#35394a]',
                                selectedStatuses.includes(option.value)
                                  ? 'bg-[#8256e0] border-[#8256e0]'
                                  : ''
                              )}
                            >
                              {selectedStatuses.includes(option.value) && (
                                <Check className="h-3 w-3 text-white" />
                              )}
                            </div>
                            {option.label}
                          </div>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                </VTooltip>
                <VTooltip content="设置">
                  <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
                    <PopoverTrigger asChild>
                      <Settings className="w-4 h-4 cursor-pointer" />
                    </PopoverTrigger>
                    <PopoverContent className="w-56 relative overflow-visible">
                      <div className="grid grid-cols-[40px_1fr] items-center">
                        <Switch
                          checked={suppressPreviewOutput}
                          onCheckedChange={ChangeSwitch}
                          id="airplane-mode"
                          className="justify-self-start"
                        />
                        <Label className="text-xs" htmlFor="airplane-mode">
                          屏蔽Preview节点出图
                        </Label>
                      </div>
                      <div
                        className="relative mt-4"
                        onMouseEnter={handleLineDrawerMouseEnter}
                        onMouseLeave={handleLineDrawerMouseLeave}
                      >
                        <div className="grid grid-cols-[40px_1fr] items-center cursor-pointer">
                          <ChevronsLeft className="w-4 h-4 justify-self-start" />
                          <div className="flex items-center gap-1">
                            <Label className="text-xs cursor-pointer">切换线路</Label>
                            <VTooltip content="获取专属线路">
                              <a
                                href="https://siliconflow.feishu.cn/share/base/form/shrcnk0Rp7z2kOlu2NWjRPmBDxc"
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={e => e.stopPropagation()}
                                aria-label="帮助"
                              >
                                <HelpCircle className="w-3.5 h-3.5 text-white/80 hover:text-white cursor-pointer" />
                              </a>
                            </VTooltip>
                          </div>
                        </div>
                        <LineSwitcherDrawer isOpen={showLineDrawer} type={type} />
                      </div>
                    </PopoverContent>
                  </Popover>
                </VTooltip>
                <VTooltip content="收起">
                  <ChevronsRight onClick={handleToggleClick} className="w-6 h-6 cursor-pointer" />
                </VTooltip>
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-hidden">
            {showRightSidebar &&
              (children || (
                <TaskList
                  ref={taskListRef}
                  type={type}
                  isExportMode={isExportMode}
                  isEditWorkflowMode={isEditWorkflowMode}
                />
              ))}
          </div>
        </div>

        {/* 收起时的窄侧边栏 */}
        <div
          className={`absolute right-0 top-0 w-8 h-full bg-slate-800 transition-all duration-300 ${
            showRightSidebar ? '-left-8' : 'left-0'
          }`}
        >
          <VTooltip content="展开">
            <ChevronsRight
              onClick={handleToggleClick}
              className="w-6 h-6 cursor-pointer rotate-180 mx-auto mt-3"
            />
          </VTooltip>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col gap-4">
            <div className="w-4 h-4 rounded-full bg-[#0F516A]" />
            <div className="w-4 h-4 rounded-full bg-green-700" />
            <div className="w-4 h-4 rounded-full bg-[#DC2626]" />
            <div className="w-4 h-4 rounded-full bg-slate-600" />
          </div>
        </div>
      </div>
    );
  }
);

TaskSidebar.displayName = 'TaskSidebar';

export default TaskSidebar;
