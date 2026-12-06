import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Check,
  Leaf,
  Milk,
  ShieldCheck,
  PackageCheck,
  ChevronRight,
  CalendarCheck,
  Sunrise,
  PauseCircle,
} from "lucide-react";

// 👉 আপনি চাইলে নিচের ছবিগুলোর জায়গায় আপনার নিজের ফার্ম ও গরুর ছবি বসাতে পারেন:
const heroBannerImg ="https://res.cloudinary.com/kpuio2i4/image/upload/q_auto/f_auto/v1796289844/Gemini_Generated_Image_7k1g877k1g877k1g_sq6pm9.jpg";
const farmStoryImg ="https://res.cloudinary.com/kpuio2i4/image/upload/v1796541748/Bottle_standing_on_creamy_backgr__8ee1e29f_2K_vcdi5j.jpg";
const parallaxCowsImg ="https://res.cloudinary.com/kpuio2i4/image/upload/v1796541219/cow-bulls-cowshed-farm_1_dgkmgl.jpg";

const farmHighlights = [
  "100% pure, unprocessed raw cow milk collected fresh every morning",
  "Pasture-raised healthy cows fed with natural organic fodder",
  "Hygienic glass-bottle packaging delivered straight to your doorstep",
];

const featurePillars = [
  {
    id: 1,
    Icon: Leaf,
    title: "100% Organic Farm",
    description:
      "Hormone-free, antibiotic-free dairy nurtured with natural green grass and clean water.",
  },
  {
    id: 2,
    Icon: Milk,
    title: "High Quality Cow Milk",
    description:
      "Every batch is quality-checked for natural richness, purity, and zero adulteration.",
  },
  {
    id: 3,
    Icon: ShieldCheck,
    title: "Flexible Subscriptions",
    description:
      "Daily, alternate-day, or custom morning delivery plans with one-click pause control.",
  },
  {
    id: 4,
    Icon: PackageCheck,
    title: "Perfect Packaging",
    description:
      "Chilled immediately after milking and sealed in eco-friendly food-grade bottles.",
  },
];

const farmStats = [
  {
    id: 1,
    number: "87+",
    label: "Healthy Cows",
    description:
      "Pasture-raised local and crossbred dairy cows cared for by experienced veterinarians.",
    image:
      "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 2,
    number: "100%",
    label: "Pure Cow Milk",
    description:
      "Zero water added, zero preservatives—straight from morning milking to your home.",
    image:
      "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 3,
    number: "4K+",
    label: "Litres per week",
    description:
      "Fresh morning milk delivered on time to hundreds of happy families across the city.",
    image:
      "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80",
  },
];

const subscriptionHighlights = [
  {
    id: 1,
    Icon: CalendarCheck,
    title: "Custom Delivery Schedule",
    description:
      "Choose daily, alternate days, or specific weekdays that fit your family's routine.",
  },
  {
    id: 2,
    Icon: Sunrise,
    title: "Fresh Morning Doorstep Drop",
    description:
      "Milked at dawn, chilled immediately, and delivered quietly to your doorstep every morning.",
  },
  {
    id: 3,
    Icon: PauseCircle,
    title: "Pause or Skip Anytime",
    description:
      "Going out of town? Pause or modify your upcoming deliveries effortlessly with full control.",
  },
];

const About = () => {
  return (
    <div className="w-full bg-white overflow-hidden">
      {/* ================= 1. TOP PAGE BANNER WITH BOTTOM WAVE & FIXED PARALLAX ================= */}
      <section
        style={{ backgroundImage: `url(${heroBannerImg})` }}
        className="relative w-full h-[320px] sm:h-[380px] lg:h-[430px] flex items-center justify-center bg-cover bg-center bg-no-repeat md:bg-fixed overflow-hidden bg-[#1F2A8C]"
      >
        <div className="absolute inset-0 bg-[#101854]/65" />

        {/* Center Title & Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 text-center px-4 pb-8"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-[54px] outfit-bold text-white tracking-tight">
            About us
          </h1>
          <div className="mt-3 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/90">
            <Link to="/" className="hover:text-[#68D35E] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#68D35E]" />
            <span className="text-[#68D35E]">About us</span>
          </div>
        </motion.div>

        {/* Bottom Organic Wave Divider */}
        <div className="absolute bottom-[-1px] left-0 w-full overflow-hidden leading-none z-20 pointer-events-none">
          <svg
            viewBox="0 0 1440 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-[50px] sm:h-[75px] lg:h-[95px]"
            preserveAspectRatio="none"
          >
            <path
              d="M0,65 C260,95 460,20 720,28 C980,36 1180,88 1440,52 L1440,100 L0,100 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* ================= 2. FARM STORY + 4 FEATURE PILLARS ================= */}
      <section className="w-full py-16 sm:py-24 bg-white">
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-14">
            {/* Left Text */}
            <motion.div
              initial={{ opacity: 0, x: -35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 text-left"
            >
              <span className="text-xs sm:text-sm font-bold tracking-wider uppercase text-[#48AD3E]">
                About company
              </span>

              <h2 className="mt-2 text-3xl sm:text-4xl lg:text-[42px] outfit-bold text-[#1F2A8C] leading-[1.18] tracking-tight">
                Our Farm Produces the Best
                <br />
                Pure Cow Milk
              </h2>

              <p className="mt-4 text-sm sm:text-[15px] text-slate-600 dm-medium leading-relaxed">
                At Nature&apos;s Dairy, we focus exclusively on producing 100%
                pure, unadulterated cow milk. From ethical cattle care to
                chilled morning doorstep delivery, every step is designed to
                protect natural nutrition and freshness.
              </p>

              {/* Checkmark Bullet List */}
              <ul className="mt-6 space-y-3">
                {farmHighlights.map((point, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-xs sm:text-sm font-semibold text-[#1F2A8C]"
                  >
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-[#48AD3E]/15 text-[#48AD3E] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Right Rounded Farm Image */}
            <motion.div
              initial={{ opacity: 0, x: 35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-[0_18px_45px_rgba(31,42,140,0.1)] border border-[#48AD3E]/15 group">
                <img
                  src={farmStoryImg}
                  alt="Fresh cow milk bottles at farm"
                  className="w-full h-75 sm:h-92.5 object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
            </motion.div>
          </div>

          {/* Bottom 4 Circular Icon Columns */}
          <div className="max-w-6xl mx-auto mt-16 sm:mt-20 pt-12 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featurePillars.map((item, idx) => {
              const { Icon } = item;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -5 }}
                  className="text-left group"
                >
                  <div className="w-14 h-14 rounded-full bg-[#48AD3E] text-white flex items-center justify-center shadow-md shadow-[#48AD3E]/25 group-hover:bg-[#1F2A8C] transition-colors duration-300">
                    <Icon className="w-6 h-6 stroke-[2]" />
                  </div>
                  <h3 className="mt-4 text-[15px] md:text-[18px] outfit-bold text-[#1F2A8C] group-hover:text-[#48AD3E] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-md md:text-[15px] text-slate-500 dm-medium leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 3. PURE FIXED PARALLAX COW SECTION (NO VIDEO) ================= */}
      <section
        style={{ backgroundImage: `url(${parallaxCowsImg})` }}
        className="relative w-full h-[400px] sm:h-[460px] lg:h-[520px] flex items-center justify-center bg-cover bg-center bg-no-repeat md:bg-fixed overflow-hidden"
      >
        {/* Dark Contrast Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#101854]/60 via-black/45 to-[#101854]/65" />

        {/* Center Clean Typography */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-2xl mx-auto px-4 text-center"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-xs text-[#68D35E] text-xs font-bold tracking-wider uppercase mb-3.5">
            Ethical Dairy Farming
          </span>

          <h2 className="text-3xl sm:text-4xl lg:text-[46px] outfit-bold text-white leading-[1.18] tracking-tight drop-shadow-sm">
            Work Everyday to Produce Delicious
            <br />
            and Fresh Cow Milk
          </h2>
        </motion.div>
      </section>

      {/* ================= 4. FARM STATS + MONTHLY SUBSCRIPTION SECTION ================= */}
      <section className="relative w-full py-20 sm:py-28 bg-gradient-to-b from-white via-[#F7F4EB]/55 to-[#F7F4EB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          {/* 3-Column Visual Stats Row */}
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 text-center">
            {farmStats.map((stat, idx) => (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.14,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -6 }}
                className="flex flex-col items-center group"
              >
                {/* Top Cutout/Framed Photo */}
                <div className="w-52 h-44 sm:w-56 sm:h-48 rounded-2xl overflow-hidden bg-white p-2 shadow-[0_10px_28px_rgba(31,42,140,0.06)] border border-[#48AD3E]/15">
                  <img
                    src={stat.image}
                    alt={stat.label}
                    className="w-full h-full object-cover rounded-xl group-hover:scale-108 transition-transform duration-500"
                  />
                </div>

                {/* Large Number */}
                <div className="mt-6 text-4xl sm:text-5xl lg:text-[54px] outfit-bold text-[#48AD3E] leading-none tracking-tight">
                  {stat.number}
                </div>

                {/* Subtitle & Description */}
                <h3 className="mt-2.5 text-lg sm:text-xl outfit-bold text-[#1F2A8C]">
                  {stat.label}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-500 dm-medium leading-relaxed max-w-xs">
                  {stat.description}
                </p>
              </motion.div>
            ))}
          </div>

          {/* ================= MONTHLY MILK SUBSCRIPTION BLOCK ================= */}
          <div className="max-w-6xl mx-auto mt-24 sm:mt-28">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl bg-white border border-[#48AD3E]/20 shadow-[0_18px_50px_rgba(31,42,140,0.07)] p-7 sm:p-11 lg:p-14 text-center"
            >
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#48AD3E]/10 text-[#48AD3E] text-xs font-bold tracking-wider uppercase">
                Hassle-Free Morning Routine
              </span>

              <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] outfit-bold text-[#1F2A8C] leading-tight tracking-tight">
                Fresh Cow Milk Delivered on Your Schedule
              </h2>

              <p className="mt-3.5 max-w-2xl mx-auto text-sm sm:text-[15px] text-slate-600 dm-medium leading-relaxed">
                Never worry about running out of pure milk again. With
                Nature&apos;s Dairy monthly subscription, you enjoy exclusive
                subscriber discounts, priority morning delivery, and complete
                flexibility over your delivery days.
              </p>

              {/* 3 Subscription Benefit Cards */}
              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                {subscriptionHighlights.map((item, idx) => {
                  const { Icon } = item;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.1,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileHover={{ y: -4 }}
                      className="rounded-2xl bg-[#F7F4EB]/65 border border-[#48AD3E]/15 p-6 transition-all"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-[#1F2A8C] text-white flex items-center justify-center shadow-sm">
                        <Icon className="w-5 h-5 text-[#68D35E]" />
                      </div>
                      <h3 className="mt-4 text-base sm:text-lg outfit-bold text-[#1F2A8C]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dm-medium leading-relaxed">
                        {item.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>

              {/* Bottom Center Signature Button */}
              <div className="mt-11 flex justify-center">
                <motion.div
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                >
                  <Link
                    to="/subscriptions"
                    className="group relative inline-flex items-center justify-center overflow-hidden min-w-[230px] px-9 py-4 rounded-full bg-[#48AD3E] text-white text-sm font-bold shadow-lg shadow-[#48AD3E]/25 transition-colors duration-300"
                  >
                    <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#1F2A8C] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />
                    <span className="relative z-10">Start Milk Subscription</span>
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;