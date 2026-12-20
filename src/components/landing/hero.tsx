"use client";

import { motion, type Variants } from "framer-motion";
import Image from "next/image";
import { FiArrowDown, FiMail } from "react-icons/fi";
import { FaGithub } from "react-icons/fa";
import { appleEasing, createContainerVariants, createCardVariants } from "@/lib/animations";
import { siteConfig } from "@/config/site";
import { SplitText } from "@/components/common/split-text";
import { Typewriter } from "@/components/common/typewriter";
import { SpaceButton } from "@/components/common/space-button";

const containerVariants = createContainerVariants(0.12, 0.3);
const itemVariants = createCardVariants(0.8, 40);

const avatarVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1, ease: appleEasing },
  },
};

const socialLinks = [
  { icon: FaGithub, href: siteConfig.social.github, label: "GitHub" },
  { icon: FiMail, href: siteConfig.social.email, label: "Email" },
];

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* 背景装饰（底部渐隐遮罩：模糊球超出下边缘被 overflow 硬裁剪会产生全宽色差线，
          用 mask 让色晕在到达 section 边界前自然消隐） */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none [mask-image:linear-gradient(to_bottom,black_55%,transparent_96%)] [-webkit-mask-image:linear-gradient(to_bottom,black_55%,transparent_96%)]">
        {/* 暗色模式用 rice-white 3% 替代米色 5%：更贴近 #121212 底色，避免局部泛白斑 */}
        <div className="absolute top-[20%] left-[10%] w-[600px] h-[600px] bg-warm-gray/20 dark:bg-rice-white/[0.03] rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] right-[10%] w-[500px] h-[500px] bg-warm-gray/15 dark:bg-rice-white/[0.03] rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-5xl mx-auto"
        >
          {/* 头像区域 */}
          <motion.div variants={avatarVariants} className="flex justify-center mb-12">
            <div className="relative group pointer-events-none">
              <div className="absolute -inset-2 bg-gradient-to-br from-warm-gray/30 to-warm-gray/10 dark:from-warm-gray/20 dark:to-warm-gray/5 rounded-full blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="relative w-32 h-32 sm:w-40 sm:h-40 lg:w-48 lg:h-48 rounded-full overflow-hidden bg-white/30 dark:bg-white/10 backdrop-blur-md border border-white/20 dark:border-white/10 shadow-xl pointer-events-auto">
                <Image
                  src={siteConfig.avatar}
                  alt="个人头像"
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 640px) 128px, (max-width: 1024px) 160px, 192px"
                />
                <div className="absolute inset-0 bg-ink-black/0 group-hover:bg-ink-black/5 dark:group-hover:bg-rice-white/5 transition-all duration-300 rounded-full" />
              </div>
            </div>
          </motion.div>

          {/* 文字区域 */}
          <div className="text-center">
            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg text-ink-gray/60 dark:text-rice-white-dim/60 mb-4 font-light tracking-wider uppercase"
            >
              {siteConfig.hero.greeting}
            </motion.p>

            <motion.div variants={itemVariants} className="mb-8">
              {/* 实心字 + 悬停主题色扫入（扫入层与底层同文字同排版，宽度 0→100% 裁剪显现） */}
              <div className="hero-name">
                <SplitText
                  text={siteConfig.name}
                  as="h1"
                  className="font-song text-2xl sm:text-3xl md:text-4xl font-bold text-ink-black dark:text-rice-white tracking-wide leading-none transition-colors duration-300"
                  delay={0.3}
                  staggerChildren={0.08}
                />
                <span
                  aria-hidden="true"
                  className="hero-name__fill font-song text-2xl sm:text-3xl md:text-4xl font-bold tracking-wide leading-none"
                >
                  {siteConfig.name}
                </span>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="mb-6">
              <h2 className="text-xl sm:text-2xl text-brand-strong font-light transition-colors duration-300">
                <Typewriter
                  texts={[siteConfig.hero.subtitle]}
                  typingSpeed={120}
                  pauseDuration={5000}
                />
              </h2>
            </motion.div>

            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg text-brand-strong max-w-2xl mx-auto mb-8 leading-relaxed transition-colors duration-300"
            >
              {siteConfig.hero.bio}
            </motion.p>

            <motion.blockquote
              variants={itemVariants}
              className="text-sm sm:text-base text-brand-strong max-w-xl mx-auto mb-12
                italic tracking-wide text-center w-full transition-colors duration-300"
            >
              &ldquo;{siteConfig.hero.quote}&rdquo;
            </motion.blockquote>

            {/* CTA 按钮组 */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10"
            >
              <SpaceButton href="/blog">{siteConfig.hero.ctaLabel}</SpaceButton>
            </motion.div>

            {/* 社交链接 - 玻璃拟态胶囊 */}
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-5 px-7 py-3 mx-auto
                bg-white/40 dark:bg-white/10 backdrop-blur-lg
                rounded-full border border-white/20 dark:border-white/10
                shadow-sm"
            >
              {socialLinks.map((social) => {
                const isMail = social.href.startsWith("mailto:");
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    {...(isMail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                    className="group relative p-2.5 rounded-xl
                      text-ink-gray/40 dark:text-rice-white-dim/40
                      hover:text-ink-black dark:hover:text-rice-white
                      hover:bg-ink-black/5 dark:hover:bg-rice-white/5
                      transition-all duration-300"
                    aria-label={social.label}
                    onClick={(e) => e.stopPropagation()}
                    style={{ transitionTimingFunction: `cubic-bezier(${appleEasing.join(",")})` }}
                  >
                    <social.icon className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:scale-110" />
                  </a>
                );
              })}
            </motion.div>
          </div>

          {/* 底部留白：矮视口下内容超出一屏，为 absolute 定位的滚动指示器
              （高 45.5px + bottom-8）预留空间，避免与上方社交胶囊重叠 */}
          <div aria-hidden="true" className="h-24" />

          {/* 滚动指示器 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
          >
            <a
              href="#skills"
              className="flex flex-col items-center gap-3 text-ink-gray/30 dark:text-rice-white-dim/30
                hover:text-ink-gray/60 dark:hover:text-rice-white-dim/60 transition-colors duration-300"
            >
              <span className="text-[10px] tracking-[0.3em] uppercase">向下滚动</span>
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <FiArrowDown className="w-4 h-4" />
              </motion.div>
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
