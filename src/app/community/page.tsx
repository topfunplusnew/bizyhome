import HomeHead from "@/components/models/homeHead";
import HomeFoot from "@/components/models/homeFoot";
import { headers, cookies } from 'next/headers'

export default async function HomePage() {

  const cookieStore = await cookies()
  
  const response = await fetch(`http://localhost:3000/api/community/models/query?${new URLSearchParams({
    mode: 'publicity',
    current: '1',
    page_size: '10',
  }
  ).toString()}`, { 
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${cookieStore.get('auth_token')?.value}`
    },
    body: JSON.stringify({
      "keyword":"",
      "sort":"Recently",
      "model_types":["Workflow"],
      "base_models":[],
      "selected_model_types":[]
    }),
   });
  const data = await response.json();
  console.log(data.data.data)

  const response2 = await fetch(`http://localhost:3000/api/community/models/${18856}`, {
    method: 'GET',
    headers: {  'Authorization': `Bearer ${cookieStore.get('auth_token')?.value}` },
    
   });
  //  console.log(response2)
  const data2 = await response2.json();
  console.log(data2.data.data)

  const response3 = await fetch(`http://localhost:3000/api/community/base_model_types`, {
    method: 'GET',
    headers: {  'Authorization': `Bearer ${cookieStore.get('auth_token')?.value}` },
    
   });
  //  console.log(response2)
  const data3 = await response3.json();
  console.log(data3.data)
  return (
    <div>
      <HomeHead />
      <div  className="w-full min-h-[calc(100vh-500px)] flex justify-center items-center">
        {/* {data.data.data.data.list.map((item: any) => (
          <div key={item.id} className="w-1/4 h-1/4 bg-gray-200 m-2 p-2">
            <div>{item.name}</div>
          </div>
        ))} */}
      </div>
      <HomeFoot />
    </div>
  );
}
