import HomeHead from "@/components/pc/models/homeHead";
import HomeFoot from "@/components/pc/models/homeFoot";
import { customFetch } from "@/lib/customFetch";
import Image from "next/image";

export default async function HomePage() {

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
  
  console.log(await customFetch('/community/models/18856'))

  console.log(await customFetch('/community/base_model_types'))

  return (
    <div>
      <HomeHead />
      <div  className="w-full min-h-[calc(100vh-500px)] flex justify-center items-center flex-wrap">
        {res.data.data.list.map((item: any) => (
          <div key={item.id} className="w-1/4 h-1/4 m-2 p-2">
            

            {
              item.versions[0].cover_urls != undefined
                ?
                <Image src={item.versions[0].cover_urls} alt={item.name} />
                :
                  null
            }
            <div>{item.name}</div>
          </div>
        ))}
      </div>
      <HomeFoot />
    </div>
  );
}
