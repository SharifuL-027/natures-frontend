import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ChevronRight,
  CheckCircle2,
  Send,
} from "lucide-react";

const heroBannerImg =
  "https://res.cloudinary.com/kpuio2i4/image/upload/q_auto/f_auto/v1796289844/Gemini_Generated_Image_7k1g877k1g877k1g_sq6pm9.jpg";

// 01332-544429 with Bangladesh country code (digits only for wa.me)
const WHATSAPP_NUMBER = "8801332544429";

const contactDetails = [
  {
    id: 1,
    Icon: MapPin,
    title: "Location",
    lines: ["147/D Green Road", "Dhaka, Bangladesh"],
  },
  {
    id: 2,
    Icon: Phone,
    title: "Phone",
    lines: ["01332-544429"],
    isLink: true,
    prefix: "tel:",
  },
  {
    id: 3,
    Icon: Mail,
    title: "Email",
    lines: ["info@natureslivestock.com"],
    isLink: true,
    prefix: "mailto:",
  },
  {
    id: 4,
    Icon: Clock,
    title: "Working Hours",
    lines: ["Saturday - Friday", "6:00 AM - 9:00 PM"],
  },
];

const Contacts = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name || !email || !message) {
      return;
    }

    const formattedMessage = [
      "Hello Nature's Dairy!",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Message: ${message}`,
    ].join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      formattedMessage
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");

    setWhatsappUrl(url);
    setSubmitted(true);
    setFormData({ name: "", email: "", message: "" });
    setTimeout(() => setSubmitted(false), 7000);
  };

  return (
    <div className="w-full bg-white overflow-hidden">
      {/* ================= 1. TOP PAGE BANNER WITH BOTTOM WAVE & FIXED PARALLAX ================= */}
      <section
        style={{ backgroundImage: `url(${heroBannerImg})` }}
        className="relative w-full h-80 sm:h-95 lg:h-107.5 flex items-center justify-center bg-cover bg-center bg-no-repeat md:bg-fixed overflow-hidden bg-[#1F2A8C]"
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
            Contacts
          </h1>
          <div className="mt-3 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/90">
            <Link to="/" className="hover:text-[#68D35E] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#68D35E]" />
            <span className="text-[#68D35E]">Contacts</span>
          </div>
        </motion.div>

        {/* Bottom Organic Wave Divider */}
        <div className="absolute -bottom-px left-0 w-full overflow-hidden leading-none z-20 pointer-events-none">
          <svg
            viewBox="0 0 1440 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-12.5 sm:h-18.75 lg:h-23.75"
            preserveAspectRatio="none"
          >
            <path
              d="M0,65 C260,95 460,20 720,28 C980,36 1180,88 1440,52 L1440,100 L0,100 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* ================= 2. 4-COLUMN CONTACT INFO BAR ================= */}
      <section className="w-full py-16 sm:py-20 bg-white">
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0">
            {contactDetails.map((item, idx) => {
              const { Icon } = item;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -4 }}
                  className={`flex flex-col items-center text-center px-6 group ${
                    idx !== contactDetails.length - 1
                      ? "lg:border-r lg:border-slate-200/80"
                      : ""
                  }`}
                >
                  {/* Circular Green Icon Badge */}
                  <div className="w-13 h-13 rounded-full bg-[#48AD3E] text-white flex items-center justify-center shadow-md shadow-[#48AD3E]/25 group-hover:bg-[#1F2A8C] group-hover:scale-110 transition-all duration-300">
                    <Icon className="w-5 h-5 stroke-[2.2]" />
                  </div>

                  {/* Title */}
                  <h3 className="mt-4 text-base sm:text-[17px] outfit-bold text-[#1F2A8C]">
                    {item.title}
                  </h3>

                  {/* Details Lines */}
                  <div className="mt-2 space-y-1 text-xs sm:text-[13px] text-slate-600 dm-medium">
                    {item.lines.map((line, i) =>
                      item.isLink ? (
                        <a
                          key={i}
                          href={
                            item.prefix === "tel:"
                              ? `tel:${line.replace(/[^\d+]/g, "")}`
                              : `${item.prefix}${line.replace(/\s+/g, "")}`
                          }
                          {...(item.external
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                          className="block hover:text-[#48AD3E] transition-colors"
                        >
                          {line}
                        </a>
                      ) : (
                        <p key={i}>{line}</p>
                      )
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

  {/* ================= 3. FULL-WIDTH GOOGLE MAP SECTION ================= */}
      <section className="relative w-full h-[380px] sm:h-[450px] lg:h-[480px] overflow-hidden bg-[#F7F4EB] border-y border-slate-200/70">
        <iframe
          title="Natures Dairy Green Road Location"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.9024!2d90.3873717!3d23.7526131!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755b8a4e9051ee9%3A0xc87a26d7f740be54!2sNatures%20Dairy%2C%20147%2FD%20Green%20Rd%2C%20Dhaka%201215!5e0!3m2!1sen!2sbd!4v1700000000000!5m2!1sen!2sbd"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            border: 0,
            maxWidth: "none",
          }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>

      {/* ================= 4. CENTERED SEND MESSAGE FORM ================= */}
      <section className="w-full py-20 sm:py-28 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-xl sm:text-sm outfit-bold tracking-wider uppercase text-[#48AD3E]">
              Get In Touch
            </span>
            <h2 className="mt-1.5 text-4xl lg:text-[42px] outfit-bold text-[#1F2A8C] tracking-normal">
              Send Message
            </h2>
            <p className="mt-2.5 text-md md:text-[17px] text-slate-700 dm-medium">
              Have questions about our daily pure cow milk subscription or farm
              delivery? Write to us anytime.
            </p>
          </motion.div>

          {/* Success Alert */}
          {submitted && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#48AD3E]/30 bg-[#48AD3E]/10 px-4 py-3 text-xs sm:text-sm font-bold text-[#1F2A8C]"
            >
              <CheckCircle2 className="w-5 h-5 text-[#48AD3E] shrink-0" />
              <span>Opening WhatsApp with your message...</span>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#48AD3E] underline hover:text-[#1F2A8C]"
                >
                  Open WhatsApp
                </a>
              )}
            </motion.div>
          )}

          {/* Form matching reference pill inputs & rounded textarea */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 space-y-5 text-left"
          >
            {/* Top 2 Pill Inputs: Your name & Your email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  required
                  className="w-full rounded-full border border-slate-200 bg-[#F7F4EB]/35 px-6 py-3.5 text-sm text-[#1F2A8C] placeholder:text-slate-400 outline-none transition-all focus:border-[#48AD3E] focus:bg-white focus:ring-3 focus:ring-[#48AD3E]/15"
                />
              </div>

              <div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Your email"
                  required
                  className="w-full rounded-full border border-slate-200 bg-[#F7F4EB]/35 px-6 py-3.5 text-sm text-[#1F2A8C] placeholder:text-slate-400 outline-none transition-all focus:border-[#48AD3E] focus:bg-white focus:ring-3 focus:ring-[#48AD3E]/15"
                />
              </div>
            </div>

            {/* Rounded Message Textarea */}
            <div>
              <textarea
                name="message"
                rows={5}
                value={formData.message}
                onChange={handleChange}
                placeholder="Message"
                required
                className="w-full rounded-3xl border border-slate-200 bg-[#F7F4EB]/35 px-6 py-4 text-sm text-[#1F2A8C] placeholder:text-slate-400 outline-none transition-all focus:border-[#48AD3E] focus:bg-white focus:ring-3 focus:ring-[#48AD3E]/15 resize-none"
              />
            </div>

            {/* Centered Submit Button with Signature Bottom-Center Circle Fill */}
            <div className="pt-2 flex justify-center">
              <motion.button
                type="submit"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
                className="group relative inline-flex items-center justify-center gap-2 overflow-hidden min-w-47.5 px-9 py-3.5 rounded-full bg-[#48AD3E] text-white text-sm font-bold shadow-lg shadow-[#48AD3E]/25 transition-colors duration-300 cursor-pointer"
              >
                <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#1F2A8C] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />
                <span className="relative z-10">Submit</span>
                <Send className="relative z-10 w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </motion.button>
            </div>
          </motion.form>
        </div>
      </section>
    </div>
  );
};

export default Contacts;