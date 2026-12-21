import FaqSection from "../home/FaqSection";
import FirmAbout from "../home/FirmAbout";
import Hero from "../home/Hero";
import MilkShowcase from "../home/MilkShowcase";
import PopularProducts from "../home/PopularProducts";
import PromiseSection from "../home/PromiseSection";
import SubscriptionBanner from "../home/SubsciptionBanner";

const Home = () => {
  return (
    <div className="bg-white">
      <Hero/>
      <FirmAbout/>
      <PopularProducts/>
      <MilkShowcase/>
      <SubscriptionBanner/>
      <PromiseSection/>
      <FaqSection/>
    </div>
  );
};

export default Home;