import { clientFetch } from './clientFetch';

/**
 * 获取工作流 JSON 内容
 * @param versionId 版本 ID
 * @param sign 签名
 * @returns 工作流 JSON 对象
 */
export async function fetchWorkflowJson(versionId: number, sign: string): Promise<any> {
  if (!versionId || !sign) {
    throw new Error('Missing required parameters: versionId and sign are required');
  }

  // 第一步：获取下载 URL
  const result = await clientFetch(`/x/v1/files/temp-download/${sign}?version_id=${versionId}`, {
    method: 'GET',
  });

  if (result?.code !== 20000 || !result?.data?.url) {
    throw new Error(result?.message || 'Failed to get download URL');
  }

  // 第二步：从 URL 获取工作流 JSON 内容
  const downloadUrl = result.data.url;
  const response = await fetch(downloadUrl);

  if (!response.ok) {
    throw new Error(`Failed to fetch workflow: ${response.status}`);
  }

  // 尝试解析 JSON
  let workflowJson;
  try {
    workflowJson = await response.json();
  } catch {
    // 如果 Content-Type 不是 application/json，则获取文本内容并手动解析
    const textContent = await response.text();
    workflowJson = JSON.parse(textContent);
  }

  return workflowJson;
}
