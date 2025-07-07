'use client';
import { useRef, useEffect, useState } from 'react';
import Image from 'next/image';
import Cookies from 'js-cookie';
import { clientFetch } from '@/utils/clientFetch';
import { useSearchParams } from 'next/navigation';
import { useTaskStore } from '@/store/taskStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';
import { downloadJson } from '@/utils/downloadJson';
import HomeHead from '@/components/pc/models/homeHead';
import editTwotone from '@/assets/images/line-md--edit-twotone.svg';
import tdesignEnter from '@/assets/images/tdesign--enter.svg';
import downloadCloud from '@/assets/images/download-cloud.svg';
import uploadCloud from '@/assets/images/upload-cloud.svg';
import reloadIcon from '@/assets/images/full-screen.svg';

import deleteIcon from '@/assets/images/material-symbols--delete-outline-rounded.svg';
// import componentIcon from '@/assets/images/component.svg'
import iconPlay from '@/assets/images/solar--play-outline.svg';
import chevronLeft from '@/assets/images/chevron-left.svg';
import communityIcon from '@/assets/images/community.svg';
import VTooltip from '@/components/pc/models/vTooltip';

import { imageToOss } from '@/components/common/upload/imageToOss';
import { useToast } from '@/components/ui/use-toast';
import TaskList from '@/components/pc/models/TaskList';
import { WebSocketClient } from '@/utils/socket';

import { ChevronsRight, LoaderCircle, Loader, Plus } from 'lucide-react';
// import { createMD5 } from 'hash-wasm'
import { calculateHash } from '@/components/common/upload/computeHash';
import { vConfirm } from '@/components/vConfirm';
import { useUserStore } from '@/store/userStore';
import { uuid25 } from '@/utils/utils';

export default function ComfyUiPage() {
  const ref = useRef<HTMLIFrameElement>(null);
  const [iframeSrc, setIframeSrc] = useState('');
  const searchParams = useSearchParams();
  const [iframeReady, setIframeReady] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [pendingWorkflow, setPendingWorkflow] = useState<any>(null);
  // const [workflowName, setWorkflowName] = useState('未命名工作流');
  const [isEditName, setIsEditName] = useState(false);

  const router = useRouter();
  const { toast } = useToast();
  const workflowId = searchParams?.get('id');
  const [showRightSidebar, setShowRightSidebar] = useState(false);
  // const [clientId, setClientId] = useState('');
  const [iframeLoadedOver, setIframeLoadedOver] = useState(false);
  const [runBtnClick, setRunBtnClick] = useState(false);
  const { fetchUserMetadata } = useUserStore();
  const [detail, setDetail] = useState<any>(null);

  // 从 taskStore 获取 postMessage 相关方法和工作流名称状态
  const {
    setIframeRef,
    postMessage,
    loadWorkflow,
    saveWorkflow,
    clearCanvas,
    runWorkflow,
    saveApiJson,
    fitView,
    clickAssistant,
    clickCommunity,
    getWorkflow,
    toPublish: storeToPublish,
    workflowJsonName,
    setWorkflowJsonName,
  } = useTaskStore();

  // 设置 iframe ref 到 store
  useEffect(() => {
    setIframeRef(ref);
  }, [setIframeRef]);

  // community/commit_input_resource
  const getInputResource = async () => {
    const res = await clientFetch('/x/v1/input_resource', {
      method: 'GET',
      param: {
        url: '',
        ext: '',
        current: 1,
        page_size: 200,
      },
    });
    console.log(res);
    return res.data;
  };
  // const calculateHash = async (str: string): Promise<string> => {
  //   const md5Hasher = await createMD5()
  //   md5Hasher.init()
  //   md5Hasher.update(str)
  //   return md5Hasher.digest()
  // }
  const alickSaveWorkflow = async (workflow: any) => {
    let node_num = 0;
    if (workflow.nodes && workflow.nodes.length) {
      node_num = workflow.nodes.length;
    }
    const hashObj = await calculateHash(
      new File([JSON.stringify(workflow)], 'workflow.json', { type: 'application/json' })
    );
    const checksum = hashObj.sha256sum;

    if (checksum == sessionStorage.getItem('workflowHash')) return;
    sessionStorage.setItem('workflowHash', checksum);
    const file = new File([JSON.stringify(workflow)], 'workflow.json', {
      type: 'application/json',
    });
    const res = await imageToOss(file, 'drafts');
    await clientFetch(`/x/v1/comfy/draft/${workflowId}/save`, {
      method: 'PUT',
      body: {
        // id: workflowId,
        content_key: res.ossTokenFile.object_key,
        node_num,
        checksum,
      },
    });
    return res;
  };
  // 添加监听来自iframe的消息
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // 收到消息时，标记iframe已准备好接收消息
      if (!iframeReady) {
        setIframeReady(true);
        postMessage('setCookie', {
          name: 'bizy_token',
          value: Cookies.get('auth_token'),
          days: 30,
        });
        fetchUserMetadata().then(e => {
          postMessage('setCookie', {
            name: 'user_id',
            value: e?.id,
            days: 30,
          });
          setIframeLoadedOver(true);
        });
      }

      // 处理iframe返回的结果
      if (event.data && event.data.type === 'functionResult') {
        if (event.data.method === 'saveWorkflow') {
          downloadJson(event.data.result);
        }
        if (event.data.method === 'saveApiJson') {
          downloadJson(event.data.result);
        }
        if (event.data.method === 'getWorkflow') {
          alickSaveWorkflow(event.data.result).then(() => {
            toast({
              title: '保存成功',
              className: 'bg-green-500/60 text-white border-green-600',
              duration: 3000,
            });
          });
        }
        if (event.data.method === 'runWorkflow') {
          const prompt = event.data.result.prompt;
          if (prompt && prompt.error) {
            return;
          }
          if (prompt && prompt.node_errors && Object.keys(prompt.node_errors).length > 0) {
            return;
          }
          alickSaveWorkflow(event.data.result.workflow).then(async () => {
            const res = await getInputResource();
            const jsonWorkflow = event.data.result.jsonWorkflow;
            console.log(jsonWorkflow);
            Object.keys(jsonWorkflow).forEach(key => {
              console.log(key);
              const node = jsonWorkflow[key];
              if (node.class_type === 'LoadImage') {
                console.log(res.list, node.inputs);
                if (res && res.list && res.list.length) {
                  const matchedFile = res.list.find((file: any) => file.name === node.inputs.image);
                  if (matchedFile) {
                    node.inputs.image = matchedFile.url;
                  } else {
                    node.inputs.image = node.inputs.image_path;
                  }
                }
                node.inputs.image = node.inputs.image_path;
              }
            });
            clientFetch('/w/v1/comfy/task/create', {
              method: 'POST',
              body: {
                client_id: sessionStorage.getItem('LCLink') as string,
                draft_id: Number(workflowId),
                prompt_content: jsonWorkflow,
              },
            });
            setShowRightSidebar(true);
          });
        }
        if (event.data.method === 'getClientId') {
          console.log(event.data.result);
          // setClientId(event.data.result);
        }
        if (event.data.method === 'progress_info_change') {
          const state = useTaskStore.getState();
          const stateTaskList = state.tasksList;
          const index = stateTaskList.findIndex(
            (task: any) => task.id === event.data.result.task_id
          );
          if (index !== -1) {
            stateTaskList[index].progress_info = event.data.result;
            state.setTasksList(stateTaskList);
          }
        }
        if (event.data.method === 'toPublish') {
          clientFetch(`/x/v1/comfy/draft/${workflowId}/detail`).then(async res => {
            console.log(res);
            if (!res.data.run_succeed_at) {
              toast({
                title: '工作流没有运行过，请先运行工作流。',
                className: 'bg-red-500/60 text-white border-red-600',
                duration: 3000,
              });
              return;
            }
            const runSucceedAt = new Date(res.data.run_succeed_at);
            const saveAt = new Date(res.data.save_at);
            if (runSucceedAt < saveAt) {
              const resConfirm = await vConfirm(
                '您在上次成功运行后修改了工作流。建议重新运行测试后再发布以确保稳定性。仍要发布当前版本？',
                {
                  confirmText: '确认',
                  cancelText: '再想想',
                }
              );
              if (resConfirm) {
                router.push(`/publish?workflowid=${workflowId}`);
              }
              return;
            }
            const hashObj = await calculateHash(
              new File([JSON.stringify(event.data.result)], 'workflow.json', {
                type: 'application/json',
              })
            );
            if (hashObj.sha256sum != res.data.checksum) {
              const isConfirm = await vConfirm('工作流未保存，是否保存？', {
                confirmText: '保存工作流并发布',
                cancelText: '再想想',
              });
              if (isConfirm) {
                await alickSaveWorkflow(event.data.result);
                router.push(`/publish?workflowid=${workflowId}`);
              }
            } else {
              router.push(`/publish?workflowid=${workflowId}`);
            }
          });
        }
        if (event.data.method === 'graphToPrompt') {
          const workflow = event.data.result.workflow;
          if (!workflow) {
            toast({
              title: '转换失败',
              description: '工作流数据无效',
              className: 'bg-red-500/60 text-white border-red-600',
              duration: 3000,
            });
            return;
          }
          const json = JSON.stringify(workflow, null, 2);
          clientFetch('/special/comfy/node_converter', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Iframe-Src': iframeSrc,
            },
            body: json,
          }).then(response => {
            if (response && response.data) {
              toast({
                title: '转换成功',
                description: '已成功转换为BizyAir节点',
                className: 'bg-green-500/60 text-white border-green-600',
                duration: 3000,
              });
              postMessage('loadGraphData', {
                json: response.data,
                clear: true,
                center: false,
                workflow_name: 'convert_test',
              });
            }
          });
        }
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);
  // 当iframe加载完成且准备好接收消息时，处理待加载的工作流
  useEffect(() => {
    if (iframeReady && iframeLoaded && pendingWorkflow) {
      loadWorkflow(pendingWorkflow);
      setPendingWorkflow(null);
    }
  }, [iframeReady, iframeLoaded, pendingWorkflow]);

  useEffect(() => {
    // if (!sessionStorage.getItem('LCLink')) {
    sessionStorage.setItem('LCLink', uuid25());
    // }
    // setIframeSrc(`http://192.168.21.27:8188/?t=${new Date().getTime()}`);
    // setIframeSrc(`http://localhost:8188/?t=${new Date().getTime()}`);

    // setIframeSrc(`http://localhost:8188/?t=${new Date().getTime()}`);
    // setIframeSrc(`http://127.0.0.1:8188/?t=${new Date().getTime()}`);
    // setIframeSrc(`http://localhost:8188/?t=${new Date().getTime()}`);
    // setIframeSrc(`https://uat87-comfy.bizyair.cn/?t=${new Date().getTime()}`);
    setIframeSrc(`${process.env.NEXT_PUBLIC_COMFY_URL}?t=${new Date().getTime()}`);
    let socket: any;
    clientFetch('/x/v1/user/metadata').then(metadataResponse => {
      const userId = metadataResponse.data.id;
      socket = new WebSocketClient(
        `/comfy/draft/ws?userId=${userId}&type=ONLINE_COMFYUI&lang=zh&token=${Cookies.get('auth_token')}`
      );
      socket.onMessage = async (message: any) => {
        const data = JSON.parse(message.data);
        if (data.status) {
          // 当收到消息且有taskId时，更新对应任务
          if (data.taskId) {
            useTaskStore.getState().updateTaskById(data.taskId);
          }
        }
        if (data.status == 'Running') {
          if (data.clientId == sessionStorage.getItem('LCLink')) {
            postMessage('customSocket', {
              url: `${data.wsUrl}&token=${Cookies.get('auth_token')}`,
            });
          }
        }
        if (data.status == 'Failed') {
          // if (data.message) {
          //   toast({
          //     title: data.message,
          //     className: "bg-red-500/60 text-white border-red-600",
          //     duration: 3000
          //   })
          // }
        }
        if (data.status == 'Success') {
          const res = await clientFetch(`/x/v1/comfy/draft/${workflowId}/detail`);
          setDetail(res.data);
        }
      };
    });

    return () => {
      if (socket && socket.close) {
        socket.close();
      }
      postMessage('clearCanvas', {});
    };
  }, []);

  const callCustomSocket = () => {
    setRunBtnClick(true);
    setTimeout(() => {
      setRunBtnClick(false);
    }, 2000);
    runWorkflow();
    // postMessage('customSocket', {url: 'ws://47.116.194.87:8188/ws?clientId=18cc096d4d214a5d9812d357d59d0bf7'})
  };

  const convertToBizyAir = async () => {
    postMessage('graphToPrompt', {});
  };

  const handleSetWorkflowName = async (value: string) => {
    if (value.length > 0) {
      setWorkflowJsonName(value);
    } else {
      setWorkflowJsonName('未命名工作流');
    }

    await clientFetch(`/x/v1/comfy/draft/${workflowId}/rename`, {
      method: 'PUT',
      body: {
        name: value,
      },
    });
  };

  const uploadWorkflow = async () => {
    const res = await vConfirm('该操作会清空现在的画布，确定上传吗？', {
      cancelText: '再想想',
    });
    if (!res) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      if (e.target?.files?.[0]) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = e => {
          const json = JSON.parse(e.target?.result as string);
          loadWorkflow(json);
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const saveAmendWorkflow = async () => {
    getWorkflow();
  };
  const toPublish = () => {
    storeToPublish();
  };
  const toBack = () => {
    // 检查是否有浏览历史记录
    const hasHistory = window.history.length > 1;

    // 检查来源页面是否为同域
    const referrer = document.referrer;
    const currentOrigin = window.location.origin;
    const isSameOrigin = referrer && new URL(referrer).origin === currentOrigin;

    // 如果有历史记录且是同域，则返回上一页；否则跳转到 workbench
    if (hasHistory && isSameOrigin) {
      router.back();
    } else {
      router.push('/workbench');
    }
  };
  // iframe加载完成时的处理函数
  const handleIframeLoad = async () => {
    setIframeLoaded(true);
    if (searchParams) {
      const loadParam = searchParams.get('load');
      const idParam = searchParams.get('id');

      // 检查是否需要加载本地工作流
      if (loadParam && idParam) {
        // 如果iframe已准备好接收消息，直接加载工作流
        if (iframeReady) {
          const res = await clientFetch(`/x/v1/comfy/draft/${idParam}/detail`);
          sessionStorage.setItem('workflowHash', res.data.checksum);
          setWorkflowJsonName(res.data.name);
          setDetail(res.data);
          const workflowJsonData = await clientFetch(
            `/special/comfy/ossjson?url=${res.data.content_url}`
          );
          loadWorkflow(workflowJsonData.data);
        } else {
          const res = await clientFetch(`/x/v1/comfy/draft/${idParam}/detail`);
          sessionStorage.setItem('workflowHash', res.data.checksum);
          setWorkflowJsonName(res.data.name);
          const workflowJsonData = await clientFetch(
            `/special/comfy/ossjson?url=${res.data.content_url}`
          );
          setDetail(res.data);
          setPendingWorkflow(workflowJsonData.data);
        }
        return;
      }
    }
  };

  return (
    <div className="w-screen h-screen flex flex-col">
      {!iframeLoadedOver && (
        <div className="w-screen h-screen flex justify-center items-center fixed top-0 left-0 z-[100] bg-black">
          <LoaderCircle className="w-20 h-20 animate-spin stroke-white/40 stroke-1" />
        </div>
      )}
      <div className="w-screen h-14 flex justify-between items-center pl-1 pr-6 box-border bg-slate-950 border-b border-slate-800">
        <div className="flex gap-2 items-center">
          <Button
            className="w-10 h-10 p-0 bg-slate-900 hover:bg-slate-950 text-white"
            variant="outline"
            onClick={() => toBack()}
          >
            <Image src={chevronLeft} alt="user" className="w-4 h-4 cursor-pointer" />
          </Button>
          <div className="w-56">
            {isEditName ? (
              <span className="relative w-full h-6 flex items-center gap-1">
                <Input
                  value={workflowJsonName || ''}
                  onChange={e => setWorkflowJsonName(e.target.value)}
                  type="text"
                  className="h-6 "
                  placeholder="请输入工作流名称"
                />
                <Image
                  src={tdesignEnter}
                  onClick={() => {
                    const name = workflowJsonName?.trim() || '';
                    if (name.length === 0) {
                      handleSetWorkflowName('未命名工作流');
                    } else {
                      handleSetWorkflowName(name);
                    }
                    setIsEditName(false);
                  }}
                  alt="save"
                  className="w-4 h-4 cursor-pointer"
                />
              </span>
            ) : (
              <span className="flex gap-2 items-center pl-2 w-full overflow-hidden text-ellipsis whitespace-nowrap">
                <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap">
                  {workflowJsonName || '未命名工作流'}
                </span>
                <Image
                  src={editTwotone}
                  onClick={() => setIsEditName(true)}
                  alt="edit"
                  className="w-4 h-4 cursor-pointer"
                />
              </span>
            )}
            <Button
              className="text-white w-12 h-6"
              variant={'secondary'}
              onClick={() => saveAmendWorkflow()}
            >
              保存
            </Button>
          </div>
        </div>
        <div>
          <VTooltip content="上传">
            <Button
              onClick={() => uploadWorkflow()}
              className="cursor-pointer rounded-full h-8 bg-slate-950 hover:bg-slate-800"
            >
              <Image src={uploadCloud} alt="user" className="w-4 h-4 cursor-pointer" />
            </Button>
          </VTooltip>
          <VTooltip
            content={
              <div className="w-40 flex flex-col gap-2">
                <Button
                  onClick={() => saveWorkflow()}
                  className="rounded-sm h-8 bg-slate-950 hover:bg-slate-900 text-white flex gap-2 items-center"
                >
                  导出工作流
                </Button>
                <Button
                  onClick={() => saveApiJson()}
                  className="rounded-sm h-8 bg-slate-950 hover:bg-slate-900 text-white flex gap-2 items-center"
                >
                  导出工作流API
                </Button>
              </div>
            }
          >
            <Button className="cursor-pointer rounded-full h-8 bg-slate-950 hover:bg-slate-800">
              <Image src={downloadCloud} alt="user" className="w-4 h-4 cursor-pointer" />
            </Button>
          </VTooltip>
          <VTooltip content="清空">
            <Button
              onClick={() => clearCanvas()}
              className="rounded-full h-8 bg-slate-950 hover:bg-slate-800"
            >
              <Image src={deleteIcon} alt="user" className="w-4 h-4 cursor-pointer" />
            </Button>
          </VTooltip>
          <VTooltip content="重置">
            <Button onClick={fitView} className="rounded-full h-8 bg-slate-950 hover:bg-slate-800">
              <Image src={reloadIcon} alt="user" className="w-4 h-4 cursor-pointer" />
            </Button>
          </VTooltip>
          <VTooltip content="社区">
            <Button
              className="rounded-full h-8 bg-slate-950 hover:bg-slate-800"
              onClick={() => clickCommunity()}
            >
              <Image src={communityIcon} alt="user" className="w-3.5 h-3.5 cursor-pointer" />
            </Button>
          </VTooltip>
          <VTooltip content="转换为BizyAir节点">
            <Button
              className="rounded-full h-8 bg-slate-950 hover:bg-slate-800"
              onClick={() => convertToBizyAir()}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="14"
                viewBox="0 0 24 24"
                className=" cursor-pointer"
              >
                <path
                  fill="none"
                  stroke="#FFF"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M4 12h10m0 0l-3-3m3 3l-3 3m3-14h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3"
                />
              </svg>
            </Button>
          </VTooltip>
          <VTooltip content="BizyBot">
            <Button
              className="rounded-full h-8 bg-slate-950 hover:bg-slate-800"
              onClick={() => clickAssistant()}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                className="cursor-pointer"
              >
                <g
                  fill="none"
                  stroke="#FFF"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  color="#FFF"
                >
                  <path d="M14.17 20.89c4.184-.277 7.516-3.657 7.79-7.9c.053-.83.053-1.69 0-2.52c-.274-4.242-3.606-7.62-7.79-7.899a33 33 0 0 0-4.34 0c-4.184.278-7.516 3.657-7.79 7.9a20 20 0 0 0 0 2.52c.1 1.545.783 2.976 1.588 4.184c.467.845.159 1.9-.328 2.823c-.35.665-.526.997-.385 1.237c.14.24.455.248 1.084.263c1.245.03 2.084-.322 2.75-.813c.377-.279.566-.418.696-.434s.387.09.899.3c.46.19.995.307 1.485.34c1.425.094 2.914.094 4.342 0" />
                  <path d="m7.5 15l1.842-5.526a.694.694 0 0 1 1.316 0L12.5 15m3-6v6m-7-2h3" />
                </g>
              </svg>
            </Button>
          </VTooltip>
        </div>
        <div className="flex gap-2 items-center justify-between">
          {/* <Button disabled={runBtnClick} onClick={() => clickCommunity()} className='rounded-full h-8 bg-purple-700 hover:bg-purple-600 text-white flex gap-2 items-center'>
            社区
          </Button> */}
          <Button
            disabled={runBtnClick}
            onClick={() => callCustomSocket()}
            className="rounded-full h-8 bg-purple-700 hover:bg-purple-600 text-white flex gap-2 items-center"
          >
            {runBtnClick ? (
              <Loader className="w-3 h-3 animate-spin stroke-white stroke-1" />
            ) : (
              <Image src={iconPlay} alt="user" className="w-3 h-3 cursor-pointer" />
            )}
            运行
          </Button>
          {!detail?.run_succeed_at ? (
            <VTooltip content="您需要先运行工作流才可以使用该功能">
              <Button className="rounded-full h-8 bg-purple-700/20 hover:bg-purple-700/20 text-white/50 flex gap-2 items-center border border-purple-700/60">
                <Plus className="w-3 h-3" />
                发布
              </Button>
            </VTooltip>
          ) : (
            <Button
              onClick={() => toPublish()}
              className="rounded-full h-8 bg-purple-700/30 hover:bg-purple-600/60 text-white flex gap-2 items-center border border-purple-700"
            >
              <Plus className="w-3 h-3" />
              发布
            </Button>
          )}

          <HomeHead isMini={true} />
        </div>
      </div>
      <div className="w-full flex-1 flex gap-2 overflow-hidden">
        <div className="h-full flex-1 transition-all duration-300">
          {iframeSrc && (
            <iframe
              ref={ref}
              width="100%"
              height="100%"
              src={iframeSrc}
              onLoad={handleIframeLoad}
            />
          )}
        </div>
        <div
          className={`relative h-full transition-all duration-300 overflow-hidden ${showRightSidebar ? 'w-72' : 'w-8'}`}
        >
          <div className="h-full w-72 flex flex-col bg-[#232734] text-white p-3 pr-0 box-border">
            <div className="h-12 p-3">
              <div className="flex items-center justify-between">
                <div className="font-bold text-base">任务例表</div>
                <ChevronsRight
                  onClick={() => setShowRightSidebar(!showRightSidebar)}
                  className="w-6 h-6 cursor-pointer"
                />
              </div>
              {/* <p className="text-xs text-gray-400 mt-1">预览节点出图不显示在任务列表中</p> */}
            </div>
            <div className="flex-1 overflow-hidden">
              {
                // clientId={clientId}
                showRightSidebar && <TaskList />
              }
            </div>
          </div>
          <div
            className={`absolute right-0 top-0 w-8 h-full bg-slate-800 transition-all duration-300 ${showRightSidebar ? '-left-8' : 'left-0'}`}
          >
            <ChevronsRight
              onClick={() => {
                setShowRightSidebar(!showRightSidebar);
                postMessage('getClientId', {});
              }}
              className="w-6 h-6 cursor-pointer rotate-180 mx-auto mt-3"
            />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col gap-4">
              <div className="w-4 h-4 rounded-full bg-[#0F516A]" />
              <div className="w-4 h-4 rounded-full bg-green-700" />
              <div className="w-4 h-4 rounded-full bg-[#DC2626]" />
              <div className="w-4 h-4 rounded-full bg-slate-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
