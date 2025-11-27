import OSS from 'ali-oss';
import { clientFetch } from '@/utils/clientFetch';
import { createMD5 } from 'hash-wasm';

/**
 * 清理文件名，移除或替换可能导致OSS上传问题的特殊字符
 * @param filename 原始文件名
 * @returns 清理后的文件名
 */
export function sanitizeFilename(filename: string): string {
  // 移除或替换可能导致问题的特殊字符
  return filename
    .replaceAll(/[#%&+=\s]/g, '_') // 替换 # % & + = 和空格为下划线
    .replaceAll(/[<>:"/\\|?*]/g, '_') // 替换其他特殊字符为下划线
    .replaceAll(/_+/g, '_') // 将多个连续下划线替换为单个下划线
    .replaceAll(/^_/g, '')
    .replaceAll(/_$/g, ''); // 移除开头和结尾的下划线
}
export function base64ToFile(base64: string, filename: string, mimeType: any): File {
  const byteCharacters = atob(base64.split(',')[1]);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.codePointAt(i) || 0;
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimeType || base64.split(':')[1].split(';')[0] });
  return new File([blob], filename, { type: blob.type });
}
export const formatToWebp = (file: File): Promise<{ file: File; base64: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const webpDataUrl = canvas.toDataURL('image/webp');
        resolve({
          file: base64ToFile(webpDataUrl, `${sanitizeFilename(file.name)}.webp`, 'image/webp'),
          base64: webpDataUrl,
        });
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      reject(new Error('文件读取失败'));
    };
    reader.readAsDataURL(file);
  });
};

export async function imageToOss(
  file: File,
  fileType?: string,
  onProgress?: (progress: number) => void
) {
  // 清理文件名，避免特殊字符导致OSS上传问题
  const sanitizedFilename = sanitizeFilename(file.name);
  const data = await clientFetch(
    `/x/v1/upload/token?file_name=${encodeURIComponent(sanitizedFilename)}&file_type=${fileType}`
  );
  const client = new OSS({
    accessKeyId: data.data.file.access_key_id,
    accessKeySecret: data.data.file.access_key_secret,
    stsToken: data.data.file.security_token,
    bucket: data.data.storage.bucket,
    region: data.data.storage.region,
    secure: true,
  });

  // 使用 multipartUpload 支持进度回调
  const res = await client.multipartUpload(data.data.file.object_key, file, {
    progress: (p: number) => {
      console.log('OSS上传进度回调:', p);
      if (onProgress) {
        onProgress(p);
      }
    },
  });

  const md5Hasher = await createMD5();
  md5Hasher.init();
  const buffer = await file.arrayBuffer();
  md5Hasher.update(new Uint8Array(buffer));
  const md5 = md5Hasher.digest();

  const md5Hash = btoa(
    String.fromCharCode(...new Uint8Array(md5.match(/.{2}/g)!.map(byte => parseInt(byte, 16))))
  );
  return {
    url: (res.res as any).requestUrls[0].split('?')[0], // 获取不带参数的URL
    ossTokenFile: data.data.file,
    ossTokenStorage: data.data.storage,
    md5Hash,
  };
}
