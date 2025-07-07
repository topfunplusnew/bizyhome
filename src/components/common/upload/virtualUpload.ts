import { creatClient } from './ossClient';
import { vConfirm } from '@/components/vConfirm';
import { clientFetch } from '@/utils/clientFetch';

export async function uploadFile(file: File, modelType: string, fn: (sha256sum: string) => void) {
  // 确保在客户端环境中执行
  if (typeof window !== 'undefined') {
    // 使用vConfirm显示哈希计算中的消息
    await vConfirm('正在计算哈希值...');

    const { oss, objectKey, md5Hash, sha256sum, fileId } = await creatClient(file, modelType);

    if (fileId) {
      fn(sha256sum);
      return;
    }

    let lastUploadedSize = 0;
    let lastTime = performance.now();

    const completeResult = await oss?.multipartUpload(objectKey, file, {
      progress: (p: any) => {
        // onProgress(p)
        let speed: string = '';
        const now = performance.now();
        const uploadedSize = file.size * p;
        const deltaSize = uploadedSize - lastUploadedSize;
        const deltaTime = (now - lastTime) / 1000;
        if (deltaTime > 0) {
          const speedInBytes = deltaSize / deltaTime;
          if (speedInBytes >= 1024 * 1024) {
            speed = `${(speedInBytes / (1024 * 1024)).toFixed(2)} MB/s`;
          } else {
            speed = `${(speedInBytes / 1024).toFixed(2)} KB/s`;
          }
        }
        lastUploadedSize = uploadedSize;
        lastTime = now;
        console.log('speed', speed);
        // emit('uploadInfo', {
        //   speed,
        //   fileName: file.name
        // })
      },
      parallel: 2,
      partSize: 5 * 1024 * 1024,
    });

    await clientFetch('/x/v1/files', {
      method: 'POST',
      body: {
        md5Hash,
        sha256sum,
        objectKey,
        type: modelType,
      },
    });
    fn(sha256sum);
    return completeResult;
  } else {
    console.warn('uploadFile should only be called in client environment');
    return null;
  }
}
