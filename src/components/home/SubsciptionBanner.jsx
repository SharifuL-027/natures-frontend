import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

const subscriptionCards = [
  {
    id: 1,
    title: "Daily Morning Delivery",
    subtitle: "Fresh raw cow milk delivered before 7:30 AM",
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
    link: "/subscriptions",
    isMiddle: false,
  },
  {
    id: 2,
    title: "Monthly Cow Milk Plan",
    subtitle: "Save up to 10% with flexible 30-day plans",
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80",
    link: "/subscriptions",
    isMiddle: true,
  },
  {
    id: 3,
    title: "Pause or Skip Anytime",
    subtitle: "One-click calendar control when you travel",
    image:
      "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80",
    link: "/subscriptions",
    isMiddle: false,
  },
];

// কার্ডগুলোর জন্য স্মুথ স্টেগার অ্যানিমেশন ভ্যারিয়েন্ট
const gridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.16,
      delayChildren: 0.1,
    },
  },
};

const cardItemVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const SubscriptionBanner = () => {
  return (
    <section className="relative w-full py-20 sm:py-28 bg-white overflow-hidden">
      {/* Subtle Ambient Floating Glows */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-[#F7F4EB] blur-2xl pointer-events-none"
      />
      <motion.div
        animate={{ scale: [1.1, 1, 1.1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-[#48AD3E]/5 blur-3xl pointer-events-none"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* ================= SECTION HEADER ================= */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto"
        >
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#48AD3E]/10 text-xs sm:text-sm font-bold tracking-wider uppercase text-[#48AD3E]">
            <Sparkles className="w-3.5 h-3.5" />
            Hassle-Free Morning Routine
          </span>

          <h2 className="mt-3.5 text-3xl sm:text-4xl lg:text-[44px] outfit-bold text-[#1F2A8C] leading-[1.18] tracking-tight">
            Pure Cow Milk on a
            <br />
            <span className="text-[#48AD3E]">Monthly Subscription</span>
          </h2>

          <p className="mt-4 text-sm sm:text-[15px] text-slate-600 dm-medium leading-relaxed">
            Subscribe once and get 100% pure, farm-fresh cow milk delivered to
            your doorstep every morning. Choose your daily quantity, customize
            delivery days, and pause or skip anytime with zero hassle.
          </p>
        </motion.div>

        {/* ================= 3 STAGGERED ANIMATED CARDS ================= */}
        <motion.div
          variants={gridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-14 sm:mt-16 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 items-start"
        >
          {subscriptionCards.map((card, idx) => (
            <motion.div
              key={card.id}
              variants={cardItemVariants}
              whileHover={{
                y: -10,
                transition: { type: "spring", stiffness: 320, damping: 20 },
              }}
              className={card.isMiddle ? "md:mt-14" : ""}
            >
              <Link
                to={card.link}
                className="group relative block bg-[#F7F4EB] hover:bg-[#EFEAD9] rounded-tl-[32px] rounded-br-[32px] rounded-tr-xl rounded-bl-xl p-7 sm:p-8 text-center border border-[#48AD3E]/15 hover:border-[#48AD3E]/45 shadow-[0_8px_30px_rgba(31,42,140,0.04)] hover:shadow-[0_20px_42px_rgba(31,42,140,0.12)] transition-all duration-300 overflow-hidden"
              >
                {/* কার্ডের ভেতরে হালকা শিমার/গ্লো ইফেক্ট */}
                <div className="absolute -inset-full top-0 block h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent to-white/40 opacity-0 group-hover:opacity-100 group-hover:animate-[shimmer_1.2s_ease-in-out] pointer-events-none" />

                {/* মাঝখানের কার্ড হলে টাইটেল ওপরে থাকবে */}
                {card.isMiddle && (
                  <div className="mb-6">
                    <h3 className="text-xl sm:text-[22px] outfit-bold text-[#1F2A8C] group-hover:text-[#48AD3E] transition-colors duration-300">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-500 dm-medium leading-relaxed">
                      {card.subtitle}
                    </p>
                  </div>
                )}

                {/* Circular Image with Subtle Floating & Rotating Dashed Ring */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 4 + idx * 0.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative w-44 h-44 sm:w-48 sm:h-48 mx-auto flex items-center justify-center"
                >
                  {/* Hover করলে চারপাশে ঘুরতে থাকা সবুজ ড্যাশড রিং */}
                  <div className="absolute -inset-2 rounded-full border-2 border-dashed border-[#48AD3E]/0 group-hover:border-[#48AD3E]/60 group-hover:rotate-45 transition-all duration-700 pointer-events-none" />

                  <div className="w-full h-full rounded-full overflow-hidden border-[5px] border-white shadow-md group-hover:shadow-lg transition-shadow duration-300">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover group-hover:scale-112 transition-transform duration-500 ease-out"
                    />
                  </div>
                </motion.div>

                {/* বাম ও ডানের কার্ড হলে টাইটেল নিচে থাকবে */}
                {!card.isMiddle && (
                  <div className="mt-7">
                    <h3 className="text-xl sm:text-[22px] outfit-bold text-[#1F2A8C] group-hover:text-[#48AD3E] transition-colors duration-300">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-500 dm-medium leading-relaxed">
                      {card.subtitle}
                    </p>
                  </div>
                )}
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* ================= BOTTOM CTA BUTTON ================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 flex flex-col items-center"
        >
          <motion.div
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
          >
            <Link
              to="/subscriptions"
              className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden min-w-[240px] px-8 py-4 rounded-full bg-[#48AD3E] text-white text-sm font-bold shadow-lg shadow-[#48AD3E]/25 transition-colors duration-300"
            >
              {/* নিচের মাঝখান থেকে নেভি ব্লু গোল হয়ে ছড়িয়ে যাওয়ার ইফেক্ট */}
              <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-72 h-72 rounded-full bg-[#1F2A8C] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />

              <span className="relative z-10">
                Explore Monthly Subscription
              </span>
              <ArrowRight className="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default SubscriptionBanner;