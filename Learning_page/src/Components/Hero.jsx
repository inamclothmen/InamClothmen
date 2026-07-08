import { motion } from "framer-motion";
import { Search, Star } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative  overflow-hidden bg-[#f8f9fb] pt-[140px] pb-20">
      <div className="absolute left-24 top-40 text-[#2563eb] text-2xl">✦</div>

      <div className="absolute right-24 top-24 h-3 w-3 rounded-full bg-[#2563eb]" />
      <div className="absolute left-10 bottom-32 h-2 w-2 rounded-full bg-red-400" />
      <div className="absolute right-[35%] bottom-24 h-3 w-3 rounded-full bg-violet-500" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="mb-5 inline-block text-sm font-semibold uppercase tracking-[2px] text-[#2563eb]">
              Start To Success
            </span>

            <h1 className="max-w-[650px] text-[42px] font-bold leading-[1.15] text-[#0f172a] lg:text-[58px]">
              Access To{" "}
              <span className="relative text-[#2563eb]">
                5000+
                <svg
                  className="absolute -bottom-3 left-0 w-full"
                  viewBox="0 0 100 10"
                  fill="none"
                >
                  <path
                    d="M2 5C30 10 70 10 98 5"
                    stroke="#F4B459"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{" "}
              Courses
              <br />
              from{" "}
              <span className="relative text-[#2563eb]">
                300
                <svg
                  className="absolute -bottom-3 left-0 w-full"
                  viewBox="0 0 100 10"
                  fill="none"
                >
                  <path
                    d="M2 5C30 10 70 10 98 5"
                    stroke="#F4B459"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{" "}
              Instructors
              <br />& Institutions
            </h1>

            <p className="mt-6 max-w-[550px] text-lg text-slate-500">
              Learn from industry experts and access thousands of professional
              courses designed for your career growth.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-10 max-w-[580px]"
            >
              <div className="flex h-[68px] items-center rounded-2xl border border-slate-200 bg-white px-5 shadow-lg shadow-slate-200/40">
                <input
                  type="text"
                  placeholder="What do you want to learn?"
                  className="flex-1 bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                />

                <button className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563eb] text-white transition hover:scale-105">
                  <Search size={18} />
                </button>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
            className="relative mt-10 h-[420px] lg:mt-0 lg:h-[520px]"
          >
            <motion.div
              whileHover={{ y: -10 }}
              className="absolute left-6 top-10 z-10 h-[340px] w-[250px] overflow-hidden rounded-[24px] bg-gradient-to-b from-[#251846] to-[#58557a] shadow-[0_25px_50px_rgba(0,0,0,0.18)] lg:h-[380px] lg:w-[280px] -rotate-6"
            >
              <div className="absolute left-5 top-6 z-20">
                <h3 className="text-xl font-bold text-white">
                  UI-UX Design Course
                </h3>

                <span className="mt-3 inline-block rounded-md bg-red-500 px-3 py-1 text-xs text-white">
                  Leslie Alexander
                </span>
              </div>

              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=900"
                alt=""
                className="absolute bottom-0 h-[75%] w-full object-cover"
              />
            </motion.div>

            <motion.div
              whileHover={{ y: -10 }}
              className="absolute left-40 top-0 z-20 h-[340px] w-[250px] overflow-hidden rounded-[24px] bg-gradient-to-b from-[#007b78] to-[#00c6a7] shadow-[0_25px_50px_rgba(0,0,0,0.18)] lg:h-[380px] lg:w-[280px] rotate-[4deg]"
            >
              <div className="absolute left-5 top-6 z-20">
                <h3 className="text-2xl font-bold leading-tight text-white">
                  Social Media
                  <br />
                  <span className="text-[#c9fff1]">Marketing</span>
                </h3>

                <span className="mt-3 inline-block rounded-md bg-yellow-400 px-3 py-1 text-xs font-semibold text-black">
                  Wade Warren
                </span>
              </div>

              <img
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900"
                alt=""
                className="absolute bottom-0 h-[75%] w-full object-cover"
              />
            </motion.div>

            <motion.div
              animate={{
                y: [0, -10, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
              }}
              className="absolute bottom-24 right-0 z-30 flex items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-xl"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <Star
                  size={18}
                  fill="currentColor"
                  className="text-[#2563eb]"
                />
              </div>

              <span className="font-medium text-slate-600">5.0 Rating</span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
