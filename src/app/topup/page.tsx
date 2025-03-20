import HomeHead from "@/components/models/homeHead";
import HomeFoot from "@/components/models/homeFoot";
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
