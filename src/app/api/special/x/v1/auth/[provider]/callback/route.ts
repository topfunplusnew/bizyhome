import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { apiClient } from "@/lib/apiClient";
import { encrypt } from "@/utils/encrypt";

export async function GET(request: NextRequest, context: any) {
  const url = new URL(request.url);
  const params = await context.params;
  const searchParams = url.searchParams;
  const provider = params?.provider as string;
  const code = searchParams.get("code");
  const isBind = searchParams.get("bind") === "true";
  const userId = searchParams.get("userId") || searchParams.get("user_id");
  try {
    if (userId) {
      // 三方绑定流程
      let bindUrlSearch = url.search;
      if (!bindUrlSearch.includes("user_id=")) {
        bindUrlSearch = bindUrlSearch.includes("?")
          ? `${bindUrlSearch}&user_id=${userId}&bind=true`
          : `?user_id=${userId}&bind=true`;
      }
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace(
          "/x/v1",
          ""
        )}${request.nextUrl.pathname.replace(
          "/api/special",
          ""
        )}${bindUrlSearch}`,
        {
          headers: {
            Cookie:
              decodeURIComponent(request.headers.get("cookie") || "") || "",
            "Content-Type": "application/json",
          },
        }
      );
      if (res.status !== 200) {
        return NextResponse.json(
          {
            status: false,
            message: "绑定失败",
          },
          { status: res.status }
        );
      }
      return NextResponse.json({
        status: true,
        message: "绑定成功",
        data: {
          is_bind: true,
          bind_success: true,
          pre_auth_url: true, // 标记需要返回到之前的页面
        },
      });
    }
    if (provider === "siliconflow") {
      if (!code) {
        return Response.json(
          { status: false, message: "code invalid" },
          { status: 403 }
        );
      }
      try {
        const redirect_uri = searchParams.get("redirect_uri");
        const bodyData = {
          clientId: "SFtNABXGEb5rZxogl8p3cM",
          secret: "4nM8rGQO5HYNaRgJbNkfvz1D81zKd4BBGWfTKpcp",
          code,
        };
        if (redirect_uri && redirect_uri == "http://localhost:3000") {
          bodyData.clientId = "SF1RAE3KAmVBGTTHRkAL87";
          bodyData.secret = "tjBCvLTwX9Frt1rZoK9Dgwl5uwyQK5pEwDCLBryW";
        }
        if (redirect_uri && redirect_uri == "https://uat87.bizyair.cn") {
          bodyData.clientId = "SFa3AZe1W4bGz1HjM4xMt5";
          bodyData.secret = "ElJGfepvvN58zpJseJvt5XnVal7SHyowtvnAQviE";
        }
        const tokenFetch = await fetch(
          "https://account.siliconflow.cn/api/open/oauth",
          {
            method: "POST",
            body: JSON.stringify(bodyData),
          }
        );

        if (!tokenFetch.ok)
          return Response.json(
            { status: false, message: "fetch error" },
            { status: 500 }
          );
        const tokenJson = await tokenFetch.json();
        const access_token = tokenJson.status
          ? tokenJson.data?.access_token
          : null;
        // uat  https://cloud-uat.siliconflow.cn
        // prod https://cloud.siliconflow.cn
        const apiKey = await fetch(
          "https://cloud.siliconflow.cn/api/oauth/apikeys",
          {
            method: "POST",
            headers: {
              Authorization: `token ${access_token}`,
            },
          }
        );
        const apiKeysData = await apiKey.json();
        const secretKey = apiKeysData.data[0].secretKey;
        const encryptedSecretKey = encrypt(secretKey);
        apiClient.setApiKey(encryptedSecretKey);
        return Response.json({ status: true, message: "", data: apiKeysData });
      } catch (error) {
        console.log("error", error);
        return Response.json(
          { status: false, message: "fetch error" },
          { status: 500 }
        );
      }
    } else {
      // 获取原始响应
      let urlSearch = url.search;
      // 如果是绑定流程，确保userId参数被传递
      if (isBind && userId) {
        urlSearch = urlSearch.includes("?")
          ? `${urlSearch}&user_id=${userId}`
          : `?user_id=${userId}`;
      }
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace(
          "/x/v1",
          ""
        )}${request.nextUrl.pathname.replace("/api/special", "")}${urlSearch}`,
        {
          headers: {
            Cookie:
              decodeURIComponent(request.headers.get("cookie") || "") || "",
          },
        }
      );

      // 检查内容类型
      const contentType = res.headers.get("content-type") || "";

      let responseData;

      // 获取set-cookie头
      const setCookieHeader =
        decodeURIComponent(res.headers.get("set-cookie") || "") || "";

      // 获取当前请求的所有cookie
      const cookieHeader =
        decodeURIComponent(request.headers.get("cookie") || "") || "";

      // 如果是JSON格式，解析JSON
      if (contentType.includes("application/json")) {
        responseData = await res.json();
      } else {
        // 否则作为文本处理
        const text = await res.text();
        responseData = {
          htmlContent: text.substring(0, 500) + "...", // 只返回HTML的前500个字符作为示例
        };
      }

      console.log(responseData, "responseData----");
      const secretKey = responseData.data.secret_key;
      const encryptedSecretKey = encrypt(secretKey);
      apiClient.setApiKey(encryptedSecretKey);

      // 返回包含cookie信息的响应
      return NextResponse.json({
        data: responseData,
        status: res.status,
        statusText: res.statusText,
        cookies: {
          current: cookieHeader,
          setCookie: setCookieHeader,
        },
      });
    }
  } catch (error) {
    console.error("处理回调错误:", error);
    return NextResponse.json(
      {
        error: "处理回调时出错",
        message: (error as Error).message,
      },
      { status: 500 }
    );
  }
}
