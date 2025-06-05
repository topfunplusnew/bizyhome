"use client";

import React from "react";
import Sidebar from "@/components/pc/models/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { JsonForm } from "@/components/pc/models/JsonForm";
import schema from "./schema.json";
import { fetchModelTypes, fetchBaseModels, fetchLanguages, fetchModelTags } from "./api";

export default function PublishPage() {
    // 处理表单提交
    const handleSubmit = (data: any) => {
        console.log("表单数据:", data);
        // 在这里处理表单提交，如发送到服务器等
        alert("提交成功！");
    };

    return (
        <div className="flex min-h-screen">
            <Sidebar currentPath="models" />
            <div className="flex-1 p-8">
                <Card className="w-full max-w-4xl mx-auto">
                    <CardHeader>
                        <CardTitle>发布模型</CardTitle>
                        <CardDescription>填写以下信息发布您的模型</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <JsonForm 
                            schema={schema as any} 
                            onSubmit={handleSubmit} 
                            submitButtonText="提交模型"
                            optionsProviders={{
                                modelTypes: fetchModelTypes,
                                baseModels: fetchBaseModels,
                                languages: fetchLanguages,
                                modelTags: fetchModelTags
                            }}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
} 