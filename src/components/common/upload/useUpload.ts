import { useState, useCallback } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { vConfirm } from '@/components/vConfirm'
import OSS from 'ali-oss'
import { MULTIPART_UPLOAD_CONFIG } from './constants'
import { UploadData, UploadState } from './types'
import {
  calculateSpeed,
  clearUploadState,
  getUploadState,
  isCredentialExpired,
  isNetworkError,
  saveUploadState
} from './utils'
import { useRetry } from './useRetry'
import { creatClient } from './ossClient'

// 使用fetch API代替clientFetch
const fetchData = async (url: string, options: RequestInit) => {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export function useUpload(
  modelType: string,
  emitFn: (event: string, payload?: any) => void
) {
  const { toast } = useToast()

  const [uploadState, setUploadState] = useState<UploadState>({})
  const [client, setClient] = useState<any>(null)
  const [progress, setProgress] = useState(0)
  const [disableUpload, setDisableUpload] = useState(false)
  const [uploadSuccessful, setUploadSuccessful] = useState(false)

  const onProgress = useCallback((p: number) => {
    const progressValue = p || 0.0001
    setProgress(progressValue)
    emitFn('progress', Number((progressValue * 100).toFixed(2)))
  }, [emitFn])

  const handleUploadSuccess = useCallback(async (data: UploadData) => {
    retry.resetRetryState()

    await fetchData('/community/commit_file', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        md5Hash: data.md5Hash,
        sha256sum: data.sha256sum,
        objectKey: data.objectKey,
        type: modelType
      })
    });

    emitFn('success', {
      sha256sum: data.sha256sum,
      object_key: data.objectKey
    })
    setUploadSuccessful(true)
    emitFn('uploadInfo', {
      fileName: data.file.name,
      speed: '',
      status: '上传完成'
    })

    if (data.sha256sum) {
      clearUploadState(data.sha256sum)
    }
  }, [emitFn, modelType])

  const doUpload = useCallback(async (data: UploadData) => {
    const { file, objectKey, retryLimit = 3, checkpoint, autoRetry = false } = data
    let lastUploadedSize = 0
    let lastTime = performance.now()

    try {
      const uploadOptions = {
        progress: (p: any, cpt: any, parts: any) => {
          onProgress(p)

          const now = performance.now()
          const uploadedSize = file.size * p
          const deltaTime = (now - lastTime) / 1000
          const speed = calculateSpeed(uploadedSize, lastUploadedSize, deltaTime)

          lastUploadedSize = uploadedSize
          lastTime = now

          if (cpt && data.sha256sum) {
            setUploadState(prevState => saveUploadState(
              {
                checkpoint: cpt,
                uploadedParts: parts,
                objectKey: objectKey
              },
              prevState
            ))
          }

          emitFn('uploadInfo', {
            speed,
            fileName: file.name
          })
        },
        parallel: MULTIPART_UPLOAD_CONFIG.PARALLEL,
        partSize: MULTIPART_UPLOAD_CONFIG.PART_SIZE,
        checkpoint: checkpoint
      }

      if (!autoRetry) {
        retry.resetRetryState()
      }

      const completeResult = await client.multipartUpload(objectKey, file, uploadOptions)

      if (completeResult.res.status === 200 && data.sha256sum) {
        clearUploadState(data.sha256sum)
        retry.resetRetryState()
      }

      return completeResult
    } catch (e: any) {
      console.error('上传错误', e)

      const errorStr = e?.toString() || ''
      if (isNetworkError(errorStr) && data.sha256sum) {
        if (!autoRetry) {
          retry.setupAutoRetry(data)
          return { status: 'retrying' }
        }

        throw e
      }

      if (errorStr.includes('AccessDenied') || errorStr.includes('403')) {
        if (data.sha256sum) {
          e.isTokenExpired = true
        }
        throw e
      }

      if (e.name === 'cancel') {
        return e
      }

      if (retryLimit <= 0) {
        throw e
      } else {
        return await doUpload({
          ...data,
          retryLimit: retryLimit - 1,
          checkpoint: uploadState.checkpoint,
          uploadedParts: uploadState.uploadedParts
        })
      }
    }
  }, [client, emitFn, onProgress, uploadState])

  const retryObject = useRetry(emitFn, doUpload, handleUploadSuccess, { current: disableUpload, set: setDisableUpload })
  const retry = retryObject

  const interrupt = useCallback(async () => {
    retry.resetRetryState()

    await client?.cancel()
    setDisableUpload(false)
    setUploadSuccessful(false)
    emitFn('progress', 0)
  }, [client, emitFn, retry])

  const cancel = useCallback(() => {
    retry.resetRetryState()

    if (uploadState.sha256sum) {
      clearUploadState(uploadState.sha256sum)
    }
    setDisableUpload(false)
    setUploadSuccessful(false)
    emitFn('progress', 0)
  }, [emitFn, retry, uploadState.sha256sum])

  const resumeUpload = useCallback(async (file: File, state: UploadState) => {
    if (!file || !state.sha256sum || !state.checkpoint) {
      toast({
        description: '没有可恢复的上传数据',
        variant: 'destructive'
      })
      return
    }

    emitFn('path', file.name)
    setDisableUpload(true)

    try {
      let ossClient
      let currentObjectKey = state.objectKey || ''

      if (state.accessKeyId && state.expiration && !isCredentialExpired(state.expiration)) {
        ossClient = new OSS({
          accessKeyId: state.accessKeyId,
          accessKeySecret: state.accessKeySecret || '',
          stsToken: state.stsToken || '',
          bucket: state.bucket || '',
          region: state.region || '',
          secure: true
        })

        setClient(ossClient)
      } else {
        const { oss, objectKey, md5Hash, sha256sum } = await creatClient(file, modelType)
        ossClient = oss
        currentObjectKey = objectKey || ''
        setClient(oss)

        setUploadState(prevState => saveUploadState(
          {
            objectKey,
            md5Hash,
            sha256sum,
            fileName: file.name,
            fileSize: file.size
          },
          prevState
        ))
      }

      if (!currentObjectKey) {
        toast({
          description: '无效的对象键',
          variant: 'destructive'
        })
        setDisableUpload(false)
        return
      }

      const result = await doUpload({
        client: ossClient,
        file,
        objectKey: currentObjectKey,
        md5Hash: state.md5Hash,
        sha256sum: state.sha256sum,
        checkpoint: state.checkpoint,
        uploadedParts: state.uploadedParts
      })

      if (result && result.res && result.res.status === 200) {
        await handleUploadSuccess({
          client: ossClient,
          file,
          objectKey: currentObjectKey,
          md5Hash: state.md5Hash,
          sha256sum: state.sha256sum
        })

        setDisableUpload(false)
      } else if (result && result.status === 'retrying') {
        // 已经在重试中，不需要其他操作
      } else {
        throw new Error('上传失败')
      }
    } catch (e: any) {
      console.error('恢复上传失败', e)

      const errorStr = e?.toString?.() || ''
      if (isNetworkError(errorStr)) {
        retry.setupAutoRetry(
          {
            client: client,
            file,
            objectKey: state.objectKey || '',
            md5Hash: state.md5Hash,
            sha256sum: state.sha256sum,
            checkpoint: state.checkpoint,
            uploadedParts: state.uploadedParts
          }
        )
      } else if (e.isTokenExpired) {
        clearUploadState(state.sha256sum)
        toast({
          description: '认证已过期，请重新上传',
          variant: 'destructive'
        })
        setDisableUpload(false)
      } else {
        toast({
          description: '上传失败',
          variant: 'destructive'
        })
        setDisableUpload(false)
      }
    }
  }, [client, doUpload, emitFn, handleUploadSuccess, modelType, retry.setupAutoRetry, toast])

  // 临时计算哈希函数
  const calculateTempHash = useCallback(async (file: File): Promise<string> => {
    // 这里使用文件名和大小的组合作为临时哈希
    return `${file.name}-${file.size}`
  }, [])

  // 显示确认对话框
  const showConfirmDialog = useCallback(async (): Promise<boolean> => {
    return vConfirm('检测到未完成的上传，是否继续？', {
      confirmText: '继续上传',
      cancelText: '重新上传'
    })
  }, [])

  const uploadFile = useCallback(async (file: File) => {
    if (!file) {
      toast({
        description: '请选择文件',
        variant: 'destructive'
      })
      return
    }

    if (disableUpload) {
      return
    }

    setDisableUpload(true)
    emitFn('path', file.name)
    emitFn('start')

    try {
      // 使用临时哈希值处理
      const tempSha256 = await calculateTempHash(file)
      const existingState = getUploadState(file, tempSha256)
      
      if (existingState && existingState.sha256sum && existingState.checkpoint) {
        const userChoice = await showConfirmDialog()

        if (userChoice) {
          await resumeUpload(file, existingState)
          return
        }
      }

      calculateSHA256ForFile(file)
    } catch (e) {
      console.error('上传初始化失败', e)
      toast({
        description: '上传初始化失败',
        variant: 'destructive'
      })
      setDisableUpload(false)
    }
  }, [calculateTempHash, disableUpload, emitFn, resumeUpload, showConfirmDialog, toast])

  const calculateSHA256ForFile = useCallback((file: File) => {
    emitFn('uploadInfo', {
      fileName: file.name,
      speed: '',
      status: '计算文件哈希值'
    })

    setTimeout(async () => {
      try {
        const { oss, objectKey, md5Hash, sha256sum } = await creatClient(file, modelType)
        setClient(oss)

        setUploadState(prevState => saveUploadState(
          {
            objectKey,
            md5Hash,
            sha256sum,
            fileName: file.name,
            fileSize: file.size
          },
          prevState
        ))

        const result = await doUpload({
          client: oss,
          file,
          objectKey: objectKey || '',
          md5Hash,
          sha256sum
        })

        if (result && result.res && result.res.status === 200) {
          await handleUploadSuccess({
            client: oss,
            file,
            objectKey: objectKey || '',
            md5Hash,
            sha256sum
          })
        } else if (result && result.status === 'retrying') {
          // 已经在重试中，不需要其他操作
        } else {
          throw new Error('上传失败')
        }
      } catch (e: any) {
        console.error('上传失败', e)

        const errorStr = e?.toString?.() || ''
        if (isNetworkError(errorStr)) {
          retry.setupAutoRetry(
            {
              client: client,
              file,
              objectKey: uploadState.objectKey || '',
              md5Hash: uploadState.md5Hash,
              sha256sum: uploadState.sha256sum
            }
          )
        } else {
          toast({
            description: '上传失败',
            variant: 'destructive'
          })
          setDisableUpload(false)
        }
      }
    }, 100)
  }, [client, doUpload, emitFn, handleUploadSuccess, modelType, retry.setupAutoRetry, toast, uploadState.md5Hash, uploadState.objectKey, uploadState.sha256sum])

  return {
    uploadFile,
    disableUpload,
    uploadSuccessful,
    interrupt,
    cancel,
    progress
  }
}
