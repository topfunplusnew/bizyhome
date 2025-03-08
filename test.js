const axios = require('axios');
const url = 'https://bizyair-api.siliconflow.cn/x/v1/bizy_models/official?current=1&page_size=28&model_types=Workflow&sort=Recently';
axios.get(url, {
    headers: {
        'authorization': 'Bearer sk-yibgayvzyqfsxeicvightmkvjtsjyukjsufeqxzjvhpoxwkw'
    }
}).then(async (response) => {
    console.log(await response.data.data.list);
})