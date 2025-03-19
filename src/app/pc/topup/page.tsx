import HomeHead from "@/components/pc/models/homeHead";
import HomeFoot from "@/components/pc/models/homeFoot";


export default async function HomePage() {
  const mockList = [
    {bz: 1000, money: 10},
    {bz: 1000, money: 10},
    {bz: 1000, money: 10},
    {bz: 1000, money: 10},
    {bz: 1000, money: 10},
    {bz: 1000, money: 10},
    {bz: 1000, money: 10},
    {bz: 1000, money: 10},
  ]
  return (
    <div>
      <HomeHead />
      <p className="mt-7 text-center">Bz币充值</p>
      <div className="w-[1116px] mx-auto">
        <ul className="flex mt-4 flex-wrap">
          {
            mockList.map((item, index) => <li key={index} className="w-1/4 px-2 py-2 box-border">
              <div className="w-full bg-violet-700/10 cursor-pointer border border-solid border-[#6D28D980] rounded-lg hover:border-3 hover:border-[#7C3AED] hover:shadow-[0_0_20px_0_#7C3AED]">
                {/* <div className=" overflow-hidden border-2 border-solid border-violet-700/10 rounded-t-lg hover:border-[#7C3AED]"> */}
                  <p className="">{ item.bz }</p>
                  <p>{ item.money }</p>
                {/* </div> */}
              </div>
            </li>)
          }
        </ul>
      </div>
      <HomeFoot />
    </div>
  );
}
