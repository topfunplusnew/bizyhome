'use client';
import { useEffect, useState } from 'react';
import { Highlight, themes, Prism } from 'prism-react-renderer';
import { Button } from '@/components/ui/button';
import { Copy, Check, MousePointerClick, HelpCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useQueueStore } from '@/store/queueStore';
import VTooltip from '@/components/pc/models/vTooltip';

interface CodeDisplayProps {
  web_app_id: number;
  inputValues: any[];
  className?: string;
}

export default function CodeDisplay({ web_app_id, inputValues, className }: CodeDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const { getBackendId } = useQueueStore();
  const [selectedLanguage, setSelectedLanguage] = useState<'javascript' | 'python' | 'shell'>(
    'javascript'
  );

  const HIGHLIGHT_TARGET = 'YOUR_API_KEY';

  const handleCopy = async () => {
    try {
      const currentCode = generateApiCodeExamples()[selectedLanguage].code;
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  // 根据输入值生成请求体
  const generateRequestBody = (inputValues: any[]) => {
    const body: any = {};

    inputValues.forEach((item: any) => {
      // if (item.field_value !== undefined && item.field_value !== '') {
      body[item.variable_name] = item.field_value;
      // }
    });

    return body;
  };

  const generateApiCodeExamples = () => {
    const requestBody = generateRequestBody(inputValues);
    const backendId = getBackendId('WEBAPP');

    const requestBodyObj: any = {
      web_app_id,
      suppress_preview_output: localStorage.getItem('suppress_preview_output') === 'true',
      input_values: requestBody,
    };
    if (backendId !== 0) {
      requestBodyObj.backend_id = backendId;
    }

    const bodyString = JSON.stringify(requestBodyObj, null, 2);

    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/w/v1/webapp/task/openapi/create`;

    return {
      javascript: {
        language: 'javascript',
        code: `// JavaScript 示例代码
const response = await fetch('${apiUrl}', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_API_KEY'
  },
  body: JSON.stringify(${bodyString
    .split('\n')
    .map((line, index) => (index === 0 ? line : '    ' + line))
    .join('\n')})
});

const result = await response.json();
console.log('生成结果:', result);`,
      },
      python: {
        language: 'python',
        code: `# Python 示例代码
import requests
import json

url = "${apiUrl}"
headers = {
    "Content-Type": "application/json",
    "Authorization": "Bearer YOUR_API_KEY"
}
data = ${bodyString
          .replace(
            /"suppress_preview_output": (true|false)/g,
            boolValue => `"suppress_preview_output": ${boolValue === 'true' ? 'True' : 'False'}`
          )
          .split('\n')
          .map((line, index) => (index === 0 ? line : '    ' + line))
          .join('\n')}

response = requests.post(url, headers=headers, json=data)
result = response.json()
print("生成结果:", result)`,
      },
      shell: {
        language: 'shell',
        code: `# Shell 示例代码
curl -X POST "${apiUrl}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '${bodyString.replace(/'/g, "'\\''")}'`,
      },
    };
  };

  const codeExamples = generateApiCodeExamples();
  const currentCode = codeExamples[selectedLanguage];
  const [bashReady, setBashReady] = useState(false);

  useEffect((): void => {
    // 加载 bash 语法支持（prism-react-renderer 默认未内置）
    try {
      // 让 prism-react-renderer 的 Prism 暴露到全局，供 prismjs 扩展语言挂载
      (typeof global !== 'undefined' ? (global as any) : (window as any)).Prism = Prism as any;
      // 动态引入，无类型声明，采用 ts-expect-error 抑制
      // @ts-expect-error prismjs 组件缺少类型声明，运行时动态注册 bash 语法
      import('prismjs/components/prism-bash')
        .then(() => setBashReady(true))
        .catch(() => setBashReady(false));
    } catch {
      setBashReady(false);
    }
  }, []);

  const resolvedLanguage =
    selectedLanguage === 'shell' ? (bashReady ? 'bash' : 'markup') : selectedLanguage;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <MousePointerClick className="w-3 h-3 mr-1" />
          API
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden bg-black">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between pr-4">
            <div className="flex items-center gap-2">
              <span>API 示例代码</span>
              <Select
                value={selectedLanguage}
                onValueChange={(value: 'javascript' | 'python' | 'shell') =>
                  setSelectedLanguage(value)
                }
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="shell">Shell</SelectItem>
                </SelectContent>
              </Select>
              <VTooltip content="更多用法">
                <button
                  onClick={() =>
                    window.open('https://docs.bizyair.cn/api/api-reference.html', '_blank')
                  }
                  className="p-1 rounded-full hover:bg-slate-700 transition-colors"
                  aria-label="更多用法"
                >
                  <HelpCircle className="w-4 h-4 text-slate-400 hover:text-white" />
                </button>
              </VTooltip>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-8 px-3 text-sm hover:bg-slate-700"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  已复制
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  复制代码
                </>
              )}
            </Button>
          </DialogTitle>
        </DialogHeader>
        <div className="overflow-y-auto overflow-x-hidden max-h-[60vh] scrollbar-custom">
          <Highlight
            key={`hl-${resolvedLanguage}-${bashReady ? '1' : '0'}`}
            theme={themes.vsDark}
            code={currentCode.code}
            language={resolvedLanguage as any}
          >
            {({ className, style, tokens, getLineProps, getTokenProps }: any) => (
              <pre
                className={className}
                style={{
                  ...style,
                  margin: 0,
                  padding: '1rem',
                  fontSize: '0.875rem',
                  lineHeight: '1.5',
                  backgroundColor: '#1e293b',
                  borderRadius: '0.5rem',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'keep-all',
                  overflow: 'visible',
                }}
              >
                {tokens.map((line: any[], i: number) => {
                  const lineProps = getLineProps({ line });
                  return (
                    <div key={i} {...lineProps}>
                      {line.map((token: any, key: number) => {
                        const tokenProps: any = getTokenProps({ token });
                        const content = String(tokenProps.children ?? '');
                        if (!content.includes(HIGHLIGHT_TARGET)) {
                          return <span key={key} {...tokenProps} />;
                        }
                        const parts = content.split(HIGHLIGHT_TARGET);
                        return (
                          <span key={key} className={tokenProps.className} style={tokenProps.style}>
                            {parts.map((part, idx) => (
                              <span key={idx}>
                                {part && (
                                  <span className={tokenProps.className} style={tokenProps.style}>
                                    {part}
                                  </span>
                                )}
                                {idx < parts.length - 1 && (
                                  <mark
                                    data-api-key-highlight="true"
                                    style={{
                                      backgroundColor: '#f59e0b33',
                                      border: '1px solid #f59e0b66',
                                      borderRadius: '4px',
                                      padding: '0 2px',
                                      color: '#fff',
                                      display: 'inline',
                                    }}
                                  >
                                    {HIGHLIGHT_TARGET}
                                  </mark>
                                )}
                              </span>
                            ))}
                          </span>
                        );
                      })}
                    </div>
                  );
                })}
              </pre>
            )}
          </Highlight>
        </div>
      </DialogContent>
    </Dialog>
  );
}
