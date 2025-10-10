import OSS from 'ali-oss';
import { clientFetch } from '@/utils/clientFetch';
export function base64ToFile(base64: string, filename: string, mimeType: any): File {
  const byteCharacters = atob(base64.split(',')[1]);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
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
          file: base64ToFile(webpDataUrl, `${file.name}.webp`, 'image/webp'),
          base64: webpDataUrl,
        });
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = e => {
      reject(e);
    };
    reader.readAsDataURL(file);
  });
};

export async function imageToOss(
  file: File,
  fileType?: string,
  onProgress?: (progress: number) => void
) {
  const data = await clientFetch(`/x/v1/upload/token?file_name=${file.name}&file_type=${fileType}`);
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

  return {
    url: (res.res as any).requestUrls[0].split('?')[0], // 获取不带参数的URL
    ossTokenFile: data.data.file,
    ossTokenStorage: data.data.storage,
  };
}
