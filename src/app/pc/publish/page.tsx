"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "@/components/pc/models/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
// import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { clientFetch } from "@/utils/clientFetch";
import { useToast } from "@/components/ui/use-toast";
import { vConfirm } from "@/components/vConfirm";
import HomeHeader from "@/components/pc/models/homeHead";
import UploadModule from "@/components/common/upload";
import VUploadImage from "@/components/common/upload/vUploadImage";
import MarkdownEditor from "@/components/common/markdown/Index";
import { useRouter } from "next/navigation";

interface Version {
    version: string;
    base_model: string;
    intro: string;
    public: boolean;
    cover_urls: string[];
    filePath: string;
    sign: string;
    path: string;
    progress?: number;
    speed?: string;
    fileName?: string;
    versionError?: boolean;
    baseModelError?: boolean;
    imageError?: boolean;
    coverError?: boolean;
    filePathError?: boolean;
    isExternallyCompleted?: boolean;
}

interface FormData {
    name: string;
    nameError?: boolean;
    versions: Version[];
}

export default function PublishPage() {
    const searchParams = useSearchParams();
    const workflowId = searchParams?.get('workflowid');
    const modelId = searchParams?.get('id');
    const { toast } = useToast();
    const router = useRouter();
    const [activeTabValue, setActiveTabValue] = useState("0");
    const [showLoading, setShowLoading] = useState(false);
    const [hasDraftId, setHasDraftId] = useState<boolean>(false);

    const [formData, setFormData] = useState<FormData>({
        name: "",
        versions: [{
            version: "v1.0",
            base_model: "",
            intro: "",
            public: false,
            cover_urls: [],
            filePath: "",
            sign: "",
            path: ""
        }]
    });

    // 基础模型选项
    const [baseModelOptions, setBaseModelOptions] = useState<any[]>([]);
    const getBaseModel = async () => {
        const res = await clientFetch('/special/community/base_model_types');
        setBaseModelOptions(res.data);
    }
    const getWorkflowDetail = async () => {
        if (workflowId) {
            try {
                const res = await clientFetch(`/x/v1/comfy/draft/${workflowId}/detail`);
                setFormData(prev => ({
                    ...prev,
                    name: res.data.name
                }));
                setHasDraftId(true);
                updateVersion(0, "sign", res.data.checksum);
                updateVersion(0, "path", res.data.name);
                updateVersion(0, "isExternallyCompleted", true);
            } catch (error) {
                console.error("获取工作流详情失败:", error);
            }
        } else {
            setHasDraftId(false);
        }
        if (modelId) {
            const res = await clientFetch(`/x/v1/bizy_models/${modelId}/detail?source=my`);
            console.log(res);
            setFormData(prev => ({
                ...prev,
                ...res.data
                // name: res.data.name
            }));
            // updateVersion(0, "sign", res.data.data.versions[0].sign);
            // updateVersion(0, "path", res.data.data.versions[0].path);
            updateVersion(0, "isExternallyCompleted", true);
        }
    };

    useEffect(() => {
        getWorkflowDetail();
        getBaseModel();
    }, [workflowId, modelId]);


    // 添加版本
    const addVersion = () => {
        const newVersion: Version = {
            version: "",
            base_model: "",
            intro: "",
            public: false,
            cover_urls: [],
            filePath: "",
            sign: "",
            path: ""
        };

        setFormData(prev => ({
            ...prev,
            versions: [...prev.versions, newVersion]
        }));
        setActiveTabValue(formData.versions.length.toString());
    };

    // 删除版本
    const deleteVersion = async (index: number) => {
        if (formData.versions.length === 1) {
            toast({
                variant: "destructive",
                title: "错误",
                description: "至少需要保留一个版本"
            });
            return;
        }
        const res = await vConfirm('确定要删除这个版本吗？');
        if (res) {
            setFormData(prev => ({
                ...prev,
                versions: prev.versions.filter((_, i) => i !== index)
            }));
            setActiveTabValue("0");
        }

    };

    // 更新版本数据
    const updateVersion = (index: number, field: keyof Version, value: any) => {
        setFormData(prev => ({
            ...prev,
            versions: prev.versions.map((version, i) =>
                i === index ? { ...version, [field]: value, [`${field}Error`]: false } : version
            )
        }));
    };


    // 验证表单
    const validateForm = () => {
        let isValid = true;

        if (!formData.name) {
            setFormData(prev => ({ ...prev, nameError: true }));
            toast({
                variant: "destructive",
                title: "错误",
                description: "请输入模型名称"
            });
            isValid = false;
        }

        formData.versions.forEach((version, index) => {
            if (!version.version) {
                updateVersion(index, "versionError", true);
                toast({
                    variant: "destructive",
                    title: "错误",
                    description: `请输入版本 ${index + 1} 的版本名称`
                });
                setActiveTabValue(index.toString());
                isValid = false;
            }

            if (!version.base_model) {
                updateVersion(index, "baseModelError", true);
                toast({
                    variant: "destructive",
                    title: "错误",
                    description: `请选择版本 ${index + 1} 的基础模型`
                });
                setActiveTabValue(index.toString());
                isValid = false;
            }

            if (!version.cover_urls || !version.cover_urls[0]) {
                updateVersion(index, "coverError", true);
                toast({
                    variant: "destructive",
                    title: "错误",
                    description: `请上传版本 ${index + 1} 的封面图片`
                });
                setActiveTabValue(index.toString());
                isValid = false;
            }

            if (!version.sign) {
                updateVersion(index, "filePathError", true);
                toast({
                    variant: "destructive",
                    title: "错误",
                    description: `请上传版本 ${index + 1} 的工作流文件`
                });
                setActiveTabValue(index.toString());
                isValid = false;
            }
        });

        return isValid;
    };

    // 提交表单
    const handleSubmit = async () => {
        if (!validateForm()) {
            return;
        }

        setShowLoading(true);
        const submitData = {
            ...formData,
            type: "Workflow",
            versions: formData.versions.map(version => ({
                ...version,
                draft_id: hasDraftId ? Number(workflowId) : null,
                cover_urls: version.cover_urls.length ? version.cover_urls : undefined
            }))
        };

        // 这里应该调用实际的API
        console.log("提交数据:", submitData);

        if (modelId) {
            await clientFetch(`/x/v1/bizy_models/${modelId}`, {
                method: "PUT",
                body: submitData
            });
        } else {
            await clientFetch(`/x/v1/bizy_models`, {
                method: "POST",
                body: submitData
            });
        }

        // toast({
        //     title: "成功",
        //     description: "工作流发布成功！",
        //     className: "bg-green-500/60 text-white"
        // });

        // 重置表单
        setFormData({
            name: "", versions: [{
                version: "v1.0",
                base_model: "",
                intro: "",
                public: false,
                cover_urls: [],
                filePath: "",
                sign: "",
                path: ""
            }]
        });
        setActiveTabValue("0");
        setShowLoading(false);
        const res = await vConfirm('工作流已发布成功!', {
            confirmText: '前往查看',
            cancelText: '回到工作台',
            isClickMode: false
        });
        if (res) {
            router.push(`/community?path=my`);
        } else {
            router.back();
        }
    };

    const isPublishDisabled = formData.versions.some(version =>
        version.progress !== undefined && version.progress < 100
    );

    return (
        <div className="flex h-screen box-border pt-16">
            <HomeHeader />
            <Sidebar currentPath="models" />
            <div className="flex-1 p-8 overflow-y-auto scrollbar-custom">
                <div className="w-full max-w-4xl mx-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle>发布工作流</CardTitle>
                        </CardHeader>
                        <CardContent>

                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="modelName">模型名称</Label>
                                    <Input
                                        id="modelName"
                                        value={formData.name}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            name: e.target.value,
                                            nameError: false
                                        }))}
                                        placeholder="请输入模型名称"
                                        className={formData.nameError ? "border-red-500 mt-2" : "mt-2"}
                                    />
                                </div>
                            </div>


                            {/* 版本管理 - 使用Tabs */}
                            {formData.versions.length > 0 && (
                                <div className="space-y-4 mt-8">
                                    <Tabs value={activeTabValue} onValueChange={setActiveTabValue}>
                                        <div className="flex items-center gap-2 mb-4">
                                            <TabsList className="mr-2 max-w-full overflow-x-auto overflow-y-hidden scrollbar-custom">
                                                {formData.versions.map((version, index) => (
                                                    <TabsTrigger
                                                        key={index}
                                                        value={index.toString()}
                                                        className="relative mr-1 flex items-center gap-2"
                                                    >
                                                        <span>{version.version || `版本 ${index + 1}`}</span>
                                                        {formData.versions.length > 1 && (
                                                            <Trash2 onClick={() => deleteVersion(index)} className="h-4 w-4  ml-1" />
                                                        )}
                                                        {/* 上传进度指示器 */}
                                                        {/* {version.progress !== undefined && version.progress < 100 && (
                                                            <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gray-200 rounded-full overflow-hidden">
                                                                <div 
                                                                    className="h-full bg-blue-500 transition-all duration-300"
                                                                    style={{ width: `${version.progress}%` }}
                                                                />
                                                            </div>
                                                        )} */}
                                                    </TabsTrigger>
                                                ))}
                                            </TabsList>
                                            <Button
                                                variant="outline"
                                                onClick={addVersion}
                                                className="flex items-center gap-2"
                                            >
                                                <Plus className="w-4 h-4" />
                                                添加版本
                                            </Button>
                                        </div>

                                        {formData.versions.map((version, index) => (
                                            <TabsContent key={index} value={index.toString()}>
                                                <Card>
                                                    <CardContent className="p-6 space-y-6">
                                                        {/* 版本名称 */}
                                                        <div>
                                                            <Label>版本名称</Label>
                                                            <Input
                                                                value={version.version}
                                                                onChange={(e) => updateVersion(index, "version", e.target.value)}
                                                                placeholder="请输入版本名称，如 v1.0"
                                                                className={version.versionError ? "border-red-500 mt-2" : "mt-2"}
                                                            />
                                                        </div>

                                                        {/* 基础模型 */}
                                                        <div>
                                                            <Label>基础模型</Label>
                                                            <div className="mt-2">
                                                                <Select
                                                                    value={version.base_model}
                                                                    onValueChange={(value) => {
                                                                        updateVersion(index, "base_model", value)
                                                                        // version.baseModelError
                                                                        setFormData(prev => ({
                                                                            ...prev,
                                                                            versions: prev.versions.map((v, i) =>
                                                                                i === index ? { ...v, baseModelError: false } : v
                                                                            )
                                                                        }))
                                                                    }}
                                                                >
                                                                    <SelectTrigger className={version.baseModelError ? "border-red-500" : ""}>
                                                                        <SelectValue placeholder="请选择基础模型" />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {baseModelOptions.map((option) => (
                                                                            <SelectItem key={option.value} value={option.value}>
                                                                                {option.label}
                                                                            </SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                        </div>

                                                        {/* 封面图片 */}
                                                        <div>
                                                            <Label>封面图片 <span className="text-red-500">*</span></Label>
                                                            <VUploadImage
                                                                modelValue={version.cover_urls[0]}
                                                                onChange={(value) => {
                                                                    updateVersion(index, "cover_urls", [value]);
                                                                    updateVersion(index, "coverError", false);
                                                                }}
                                                                onDone={() => {
                                                                    console.log(version.cover_urls);
                                                                }}
                                                                uploadType="both"
                                                                className={`mt-2 ${version.coverError ? 'border-red-500 border-2 rounded' : ''}`}
                                                            />
                                                        </div>

                                                        {/* 介绍 */}
                                                        <div>
                                                            <Label>模型介绍</Label>
                                                            <MarkdownEditor
                                                                value={version.intro}
                                                                onChange={(value) => updateVersion(index, "intro", value)}
                                                            />
                                                        </div>

                                                        {/* 公开可见 */}
                                                        <Label className="flex items-center">
                                                            <Switch
                                                                checked={version.public}
                                                                onCheckedChange={(checked) => updateVersion(index, "public", checked)}
                                                            />
                                                            <span className="ml-2">公开可见</span>
                                                        </Label>

                                                        {/* 工作流文件上传 */}
                                                        <div>
                                                            <Label>工作流文件</Label>
                                                            <div className="mt-2">
                                                                <UploadModule
                                                                    accept=".json"
                                                                    modelType="Workflow"
                                                                    isExternallyCompleted={version.isExternallyCompleted}
                                                                    externalFileName={version.path}
                                                                    onExternalCancel={() => {
                                                                        // 重置外部完成状态
                                                                        updateVersion(index, "isExternallyCompleted", false);
                                                                        updateVersion(index, "sign", "");
                                                                        updateVersion(index, "path", "");
                                                                    }}
                                                                    onSuccess={(payload) => {
                                                                        updateVersion(index, "sign", payload.sha256sum);
                                                                        updateVersion(index, "path", payload.object_key);
                                                                        updateVersion(index, "isExternallyCompleted", false);
                                                                        setHasDraftId(false);
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </TabsContent>
                                        ))}
                                    </Tabs>

                                    {/* 底部操作按钮 */}
                                    <div className="flex justify-between items-center pt-6 border-t">

                                        <Button
                                            onClick={handleSubmit}
                                            disabled={isPublishDisabled || showLoading}
                                            className="flex items-center gap-2 min-w-[120px] rounded-full bg-purple-700 hover:bg-purple-600 text-white"
                                        >
                                            {showLoading ? "发布中..." : "确定"}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
} 