'use client';

import { useEffect, useRef, useCallback } from 'react';
import { Check, Trash2, X, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';
import TaskListImage from './TaskListImage';
import { vConfirm } from '@/components/vConfirm';
import { useTaskStore } from '@/store/taskStore';
import VTooltip from './vTooltip';

import { Progress } from "@/components/pc/models/progress"

export default function TaskList() {
  const { 
    tasksList, 
    selectedStatuses, 
    hasMore, 
    loading, 
    getData, 
    loadMoreTasks, 
    toggleStatus, 
    cancelTask, 
    interruptTask, 
    removeTask 
  } = useTaskStore();

  const observer = useRef<IntersectionObserver | null>(null);
  const lastTaskElementRef = useCallback((node: HTMLDivElement | null) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadMoreTasks();
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore, loadMoreTasks]);

  const statusOptions = [
    { value: 'Running', label: '生成中' },
    { value: 'Queuing', label: '排队中' },
    { value: 'Failed', label: '失败' },
    { value: 'Success', label: '成功' }
  ];
  const formatSeconds = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  const formatDays = (expired_at: string) => {
    const expiredDate = new Date(expired_at);
    const now = new Date();
    const diffTime = expiredDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > 0) {
      return `${diffDays}天后过期`;
    } else {
      return '已过期';
    }
  };
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    getData(1, false);
  }, [selectedStatuses, getData]);

  // 添加调试代码检查重复的任务ID
  useEffect(() => {
    const taskIds = tasksList.map(task => task.id);
    const uniqueTaskIds = new Set(taskIds);
    
    if (taskIds.length !== uniqueTaskIds.size) {
      console.warn('发现重复的任务ID:', taskIds);
      const duplicates = taskIds.filter((id, index) => taskIds.indexOf(id) !== index);
      console.warn('重复的ID列表:', [...new Set(duplicates)]);
      
      // 显示重复任务的详细信息
      duplicates.forEach(duplicateId => {
        const duplicateTasks = tasksList.filter(task => task.id === duplicateId);
        console.warn(`ID ${duplicateId} 的重复任务:`, duplicateTasks);
      });
    }
  }, [tasksList]);
  
  // 添加点击外部关闭下拉菜单的事件监听
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        const dropdown = document.getElementById('status-dropdown');
        if (dropdown && !dropdown.classList.contains('hidden')) {
          dropdown.classList.add('hidden');
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  const toggleDropdown = () => {
    const dropdown = document.getElementById('status-dropdown');
    if (dropdown) {
      dropdown.classList.toggle('hidden');
    }
  };

  const statusMap = (task: any) => {

    const maps = {
      'Running': (
        <span className="bg-blue-400 text-xs px-2 py-0.5 rounded text-white mr-1">生成中</span>
      ),
      'Queuing': (
        <span className="bg-gray-400 text-xs px-1 py-0.5 rounded text-white mr-1">排队中</span>
      ),
      'Success': (
        <span className="bg-emerald-400 text-xs px-2 py-0.5 rounded text-white mr-1">完成</span>
      ),
              'Failed': (
          <VTooltip content={
            task.outputs?.find((output: any) => output?.error_msg)?.error_msg
          } >
          <span className="bg-red-600 text-xs px-2 py-0.5 rounded text-white mr-1 cursor-pointer">失败</span>
        </VTooltip>
      )
    }
    return maps[task.status as keyof typeof maps]
  }

  const handleCancelTask = async (taskId: string, index: number) => {
    const isConfirm = await vConfirm('确定要取消该任务吗？', {
      // confirmText: '取消',
      cancelText: '再想想',
      confirmColor: 'bg-red-600'
    })
    if (!isConfirm) return;
    await cancelTask(taskId, index);
  }

  const handleInterruptTask = async (taskId: string, index: number) => {
    const isConfirm = await vConfirm('确定要中断该任务吗？', {
      // confirmText: '中断',
      cancelText: '再想想',
      confirmColor: 'bg-red-600'
    })
    if (!isConfirm) return;
    await interruptTask(taskId, index);
  }

  const handleRemoveTask = async (taskId: string, index: number) => {
    const isConfirm = await vConfirm('确定要删除该任务吗？', {
      // confirmText: '删除',
      cancelText: '再想想',
      confirmColor: 'bg-red-600'
    })
    if (!isConfirm) return;
    await removeTask(taskId, index);
  }
  
  // 渲染任务操作按钮
  const renderActionButton = (status: string, taskId: string, index: number) => {
    if (status === 'Running') {
      return (
        <Pause 
          className='w-4 h-4 cursor-pointer text-slate-400 hover:text-white'
          onClick={() => handleInterruptTask(taskId, index)}
        />
      );
    } else if (status === 'Queuing') {
      return (
        <X 
          className='w-4 h-4 cursor-pointer text-slate-400 hover:text-white'
          onClick={() => handleCancelTask(taskId, index)}
        />
      );
    } else {
      return (
        <Trash2 
          className='w-4 h-4 cursor-pointer text-slate-400 hover:text-white'
          onClick={() => handleRemoveTask(taskId, index)}
        />
      );
    }
  };
  
  return (
    <div className='h-full flex flex-col'>
      <div className="relative w-full h-12 pr-3" ref={dropdownRef}>
        <div className="w-full bg-[#232734] border mt-3 border-[#35394a] rounded px-2 py-1 text-sm text-gray-300 focus:outline-none flex items-center justify-between cursor-pointer" onClick={toggleDropdown}>
          <div className="flex flex-wrap gap-1">
            {selectedStatuses.length === 0 && <span className="text-gray-400">按状态</span>}
            {selectedStatuses.map(status => (
              <span key={status} className="bg-[#2b3e4b] text-xs px-1 py-0.5 rounded">
                {statusOptions.find(opt => opt.value === status)?.label}
              </span>
            ))}
          </div>
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 opacity-50"><path d="M4.93179 5.43179C4.75605 5.60753 4.75605 5.89245 4.93179 6.06819C5.10753 6.24392 5.39245 6.24392 5.56819 6.06819L7.49999 4.13638L9.43179 6.06819C9.60753 6.24392 9.89245 6.24392 10.0682 6.06819C10.2439 5.89245 10.2439 5.60753 10.0682 5.43179L7.81819 3.18179C7.73379 3.0974 7.61933 3.04999 7.49999 3.04999C7.38064 3.04999 7.26618 3.0974 7.18179 3.18179L4.93179 5.43179ZM10.0682 9.56819C10.2439 9.39245 10.2439 9.10753 10.0682 8.93179C9.89245 8.75606 9.60753 8.75606 9.43179 8.93179L7.49999 10.8636L5.56819 8.93179C5.39245 8.75606 5.10753 8.75606 4.93179 8.93179C4.75605 9.10753 4.75605 9.39245 4.93179 9.56819L7.18179 11.8182C7.26618 11.9026 7.38064 11.95 7.49999 11.95C7.61933 11.95 7.73379 11.9026 7.81819 11.8182L10.0682 9.56819Z" fill="currentColor"></path></svg>
        </div>
        
        <div id="status-dropdown" className="hidden absolute z-50 w-full mt-1 bg-[#232734] border border-[#35394a] rounded shadow-lg">
          {statusOptions.map(option => (
            <div 
              key={option.value}
              className="px-2 py-1.5 hover:bg-[#2b3448] cursor-pointer flex items-center"
              onClick={() => toggleStatus(option.value)}
            >
              <div className={cn(
                "mr-2 flex h-4 w-4 items-center justify-center rounded border border-[#35394a]",
                selectedStatuses.includes(option.value) ? "bg-[#8256e0] border-[#8256e0]" : ""
              )}>
                {selectedStatuses.includes(option.value) && <Check className="h-3 w-3 text-white" />}
              </div>
              {option.label}
            </div>
          ))}
        </div>
      </div>
      
      <div className="flex flex-col gap-3 overflow-y-auto mt-3 flex-1 pr-3 scrollbar-custom">
        {
          tasksList.map((task, index) => (
            <div 
              key={`${task.id}-${index}-${task.created_at}`} 
              ref={index === tasksList.length - 1 ? lastTaskElementRef : null}
              className="bg-[#232734] border border-[#3a4052] rounded-lg p-3 flex flex-col gap-1 relative"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold flex-1 overflow-hidden text-ellipsis whitespace-nowrap">{task.draft_name}</span>
                {renderActionButton(task.status, task.id, index)}
              </div>
              <div className="text-xs text-gray-500 break-all flex items-center gap-1">
                {
                  statusMap(task)
                }
                ID:{task.id}
              </div>
              {
                task.status === 'Running' && (
                  <Progress value={task.progress_info.progress/task.progress_info.total * 100} className="w-full" />
                )
              }
              <div className="text-xs text-gray-400">{task.created_at}</div>
              <div className="flex items-center gap-1 justify-between">
                {
                  task.inference_cost_time && (
                    <div className="text-xs text-gray-400">运行时长: {formatSeconds(task.inference_cost_time/1000)}</div>
                  )
                }
                {
                  task.expired_at && (
                    <div className="text-xs text-gray-400">
                      {formatDays(task.expired_at)}
                    </div>
                  )
                }
              </div>
              {
                task.outputs && task.outputs.length > 0 && (
                  <TaskListImage 
                    urlArray={task.outputs} 
                    onCancel={() => {
                      console.log('TaskList 收到图片删除通知');
                      getData(1, true);
                    }}
                  />
                )
              }
            </div>
          ))
        }
        {loading && (
          <div className="py-4 text-center text-gray-400 text-sm">
            加载中...
          </div>
        )}
        {!hasMore && tasksList.length > 0 && (
          <div className="py-4 text-center text-gray-400 text-sm">
            没有更多数据了
          </div>
        )}
        {
          tasksList.length === 0 && (
            <div className="py-4 text-center text-gray-400 text-sm">
              没有数据
            </div>
          )
        }
      </div>
    </div>
  );
} 