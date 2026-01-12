export const DYNAMIC_SUB_TYPE_MAP: Record<string, string> = {
  Application: 'AI应用',
  Workflow: '工作流',
  mcp: 'MCP',
};

export const getDynamicSubTypeName = (subType?: string): string => {
  if (!subType) return '动态';
  return DYNAMIC_SUB_TYPE_MAP[subType] || subType;
};

export const getDynamicJumpUrl = (subType?: string, id?: string | number): string => {
  if (!id) return '';
  switch (subType) {
    case 'Workflow':
      return `/community/models/publicity/${id}`;
    case 'Application':
      return `/community/app/${id}`;
    case 'mcp':
      return `/community/mcp/${id}`;
    default:
      return '';
  }
};
