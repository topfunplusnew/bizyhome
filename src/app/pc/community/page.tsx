import HomeHead from "@/components/pc/models/homeHead";
import HomeFoot from "@/components/pc/models/homeFoot";
import { customFetch } from "@/lib/customFetch";
// import { cookies } from 'next/headers'
// import { apiClient } from '@/lib/apiClient'
import Image from "next/image";
import CustomImage from "@/components/pc/models/pic";

export default async function HomePage() {
  // const cookieStore = await cookies()

  const res = await customFetch('/community/models/query', {
    method: 'POST',
    param: {
      mode: 'publicity',
      current: '1',
      page_size: '20',
    },
    body: {
      "keyword": "",
      "sort": "Recently",
      "model_types":["Workflow"],
      "base_models":[],
      "selected_model_types":[]
    }
  })
  console.log(res.data.data)


  // const res = await apiClient.queryCommunityModels(1, 20, '', ["Workflow"], [], "Recently")
  // console.log(res)
  
  
  // console.log(await customFetch('/community/models/18856'))

  // console.log(await customFetch('/community/base_model_types'))

  return (
    <div>
      <HomeHead />
      <div className="pt-48 w-full min-h-[calc(100vh-500px)] flex justify-center items-center flex-wrap">
        {res.data.data.list.map((item: any) => (
          <div key={item.id} className="w-1/4 h-1/4 m-2 p-2">
            <CustomImage picUrl={item.versions[0].cover_urls} alt={item.name} width={200} height={300} />
            {/* {
              (item.versions[0].cover_urls && item.versions[0].cover_urls != '' && !!item.versions[0].cover_urls)
                ?
                <Image src={item.versions[0].cover_urls || null} width={200} height={300} alt={item.name} />
                :
                null
            } */}
            {/* <div>{item.name}</div> */}
          </div>
        ))}
      </div>
      <HomeFoot />
    </div>
  );
}
