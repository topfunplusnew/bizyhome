/**
 * 工作流验证工具函数
 */

import { clientFetch } from './clientFetch';

/**
 * 验证工作流节点类型是否与远程JSON文件中的节点类型匹配
 * @param contentUrl 远程JSON文件的URL
 * @param enhancedNodes 当前选中的节点数组
 * @returns Promise<boolean> 验证是否通过
 */
export async function validateWorkflowNodes(
  contentUrl: string,
  enhancedNodes: any[]
): Promise<boolean> {
  // 使用内部API接口获取远程JSON文件
  const response = await clientFetch(`/special/comfy/ossjson?url=${contentUrl}`);
  console.log('response文件', response);
  if (!response.data) {
    console.error('下载工作流JSON文件失败:', response);
    return false;
  }
  const workflowData = response.data;
  const remoteNodeTypes = new Set<string>();

  if (workflowData.nodes && Array.isArray(workflowData.nodes)) {
    workflowData.nodes.forEach((node: any) => {
      if (node.type) {
        remoteNodeTypes.add(node.type);
      }
    });
  }
  console.log('remoteNodeTypes', remoteNodeTypes);
  // 验证当前选中的节点类型是否都在远程JSON中存在
  for (const node of enhancedNodes) {
    console.log('node,', node);
    if (node.type && !remoteNodeTypes.has(node.type)) {
      console.warn(`节点类型不匹配: ${node.type} 不在远程工作流中`);
      return false;
    }
  }
  return true;
}

/**
 * 获取工作流详情并验证节点类型
 * @param draftId 草稿ID
 * @param enhancedNodes 当前选中的节点数组
 * @returns Promise<{ isValid: boolean; checksum?: string }> 验证结果和checksum
 */
export async function validateWorkflowWithChecksum(
  draftId: string | number | null,
  enhancedNodes: any[]
): Promise<{ isValid: boolean; checksum?: string; runChecksum?: string }> {
  try {
    // 获取工作流详情
    const response = await clientFetch(`/x/v1/comfy/draft/${draftId}/detail`);
    const { run_checksum, checksum: apiChecksum, content_url } = response.data || {};
    console.log(run_checksum, apiChecksum, content_url, '是这几个');

    if (content_url) {
      const isValid = await validateWorkflowNodes(content_url, enhancedNodes);
      if (!isValid) {
        return { isValid: false };
      }
    }
    return {
      isValid: true,
      checksum: apiChecksum,
      runChecksum: run_checksum,
    };
  } catch (error) {
    console.error('验证工作流失败:', error);
    return { isValid: false };
  }
}
