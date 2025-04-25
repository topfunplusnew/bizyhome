// 测试CORS配置是否生效的脚本
async function testCors() {
  const apiEndpoint = 'http://localhost:3000/api/community/base_model_types';
  
  console.log(`\n正在测试CORS配置: ${apiEndpoint}\n`);
  
  try {
    // 发起OPTIONS预检请求
    console.log('测试 OPTIONS 预检请求...');
    const optionsResponse = await fetch(apiEndpoint, {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://example.com',  // 模拟跨域来源
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'Content-Type'
      }
    });
    
    console.log(`OPTIONS 状态码: ${optionsResponse.status}`);
    console.log('OPTIONS 头部:');
    for (const [key, value] of optionsResponse.headers.entries()) {
      if (key.toLowerCase().startsWith('access-control')) {
        console.log(`  ${key}: ${value}`);
      }
    }
    
    // 发起GET请求
    console.log('\n测试 GET 请求...');
    const getResponse = await fetch(apiEndpoint, {
      headers: {
        'Origin': 'http://example.com'  // 模拟跨域来源
      }
    });
    
    console.log(`GET 状态码: ${getResponse.status}`);
    console.log('GET 头部:');
    for (const [key, value] of getResponse.headers.entries()) {
      if (key.toLowerCase().startsWith('access-control')) {
        console.log(`  ${key}: ${value}`);
      }
    }
    
    // 检查响应内容
    const data = await getResponse.json();
    console.log('\nGET 响应数据示例:');
    console.log(JSON.stringify(data, null, 2).substring(0, 200) + '...');
    
    // 验证CORS配置是否成功
    const corsSuccess = 
      getResponse.headers.get('access-control-allow-origin') &&
      optionsResponse.headers.get('access-control-allow-origin');
    
    console.log(`\nCORS 配置测试 ${corsSuccess ? '成功 ✅' : '失败 ❌'}`);
    
  } catch (error) {
    console.error('\n测试失败:', error);
  }
}

// 执行测试
testCors(); 