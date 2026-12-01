import FirmAbout from "../home/FirmAbout";
import Hero from "../home/Hero";
import MilkShowcase from "../home/MilkShowcase";
import PopularProducts from "../home/PopularProducts";

const Home = () => {
  return (
    <div className="bg-white">
      <Hero/>
      <FirmAbout/>
      <PopularProducts/>
      <MilkShowcase/>
    </div>
  );
};

export default Home;