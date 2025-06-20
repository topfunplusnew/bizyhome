import OSS from 'ali-oss'
import { calculateHash } from './computeHash'
import { clientFetch } from '@/utils/clientFetch'

export async function creatClient(file: File | Blob, type="ComfyUI") {
  const { sha256sum, md5Hash } = await calculateHash(file)
  const data = await clientFetch('/community/sign?sha256=' + sha256sum + '&type=' + type)
  
  console.log('API返回的完整数据:', data.data.data.data)
  console.log('文件信息:', data.data.data.data.file);
  
  if (data.data.data.data.file.id) {
    return {
      sha256sum,
      fileId: data.data.data.data.file.id
    }
  }

  const accessKeyId = data.data.data.data.file.access_key_id
  const accessKeySecret = data.data.data.data.file.access_key_secret
  const bucket = data.data.data.data.storage.bucket
  const stsToken = data.data.data.data.file.security_token
  const region = data.data.data.data.storage.region
  
  // 获取过期时间，可能在不同的字段中
  const expiration = data.data.data.data.file.expiration || 
                    data.data.data.data.file.expire_time || 
                    data.data.data.data.file.expires_at ||
                    data.data.data.data.expiration ||
                    data.data.data.data.expire_time ||
                    data.data.data.data.expires_at

  console.log('提取的过期时间:', expiration)
  console.log('过期时间类型:', typeof expiration)
  
  // 验证过期时间格式
  if (expiration) {
    const expirationDate = new Date(expiration)
    console.log('解析后的过期时间:', expirationDate)
    console.log('当前时间:', new Date())
    console.log('距离过期还有:', (expirationDate.getTime() - Date.now()) / 1000 / 60, '分钟')
  }

  // 验证必要的凭证信息
  if (!accessKeyId || !accessKeySecret || !stsToken || !bucket || !region) {
    console.error('缺少必要的OSS凭证信息:', {
      accessKeyId: !!accessKeyId,
      accessKeySecret: !!accessKeySecret,
      stsToken: !!stsToken,
      bucket: !!bucket,
      region: !!region
    })
    throw new Error('OSS凭证信息不完整')
  }

  // 创建OSS客户端配置
  const ossConfig = {
    accessKeyId,
    accessKeySecret,
    stsToken,
    bucket,
    region,
    secure: true,
    timeout: 300000, // 5分钟超时
    retryDelayOptions: {
      max: 3000 // 最大重试延迟3秒
    }
  }

  console.log('OSS客户端配置:', {
    ...ossConfig,
    accessKeySecret: '***隐藏***',
    stsToken: stsToken.substring(0, 20) + '...'
  })

  try {
    const ossClient = new OSS(ossConfig)
    
    // 跳过连接测试，直接创建客户端
    // 因为某些STS权限可能不允许listBuckets操作
    console.log('OSS客户端创建成功，跳过连接测试')

    return {
      oss: ossClient,
      objectKey: data.data.data.data.file.object_key,
      md5Hash,
      sha256sum,
      fileId: data.data.data.data.file.id,
      credentials: {
        accessKeyId,
        accessKeySecret,
        stsToken,
        region,
        bucket,
        expiration: expiration
      }
    }
  } catch (error: any) {
    console.error('创建OSS客户端失败:', error)
    
    // 特别处理AccessDeniedError
    if (error.name === 'AccessDeniedError' || error.message?.includes('Access denied')) {
      console.error('AccessDeniedError详细信息:', {
        name: error.name,
        code: error.code,
        status: error.status,
        message: error.message,
        requestId: error.requestId,
        hostId: error.hostId
      })
      
      // 重新抛出更有意义的错误
      throw new Error('OSS访问权限被拒绝，可能是凭证过期或权限配置错误')
    }
    
    throw error
  }
}
