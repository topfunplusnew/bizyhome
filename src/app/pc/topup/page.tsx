import HomeHead from "@/components/pc/models/homeHead";
import HomeFoot from "@/components/pc/models/homeFoot";
import HandlePage from './handle';


export default async function TopUpPage() {
  return (
    <div>
      <HomeHead />
      <HandlePage />
      <HomeFoot />
    </div>
  );
}
