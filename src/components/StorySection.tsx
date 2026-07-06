'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

interface StorySectionProps {
  title: string;
  subtitle: string;
  description: string;
  align?: 'left' | 'right';
}

export default function StorySection({ title, subtitle, description, align = 'left' }: StorySectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  return (
    <section ref={containerRef} className="relative w-full h-screen flex items-center px-10 md:px-32">
      <motion.div 
        style={{ y, opacity }} 
        className={`max-w-2xl flex flex-col gap-6 ${align === 'right' ? 'ml-auto text-right' : ''}`}
      >
        <h3 className="text-bmw-blue uppercase tracking-[0.3em] text-sm font-semibold">{subtitle}</h3>
        <h2 className="text-5xl md:text-7xl font-bold text-white tracking-tighter">{title}</h2>
        <p className="text-gray-400 text-lg md:text-xl leading-relaxed">{description}</p>
        <div className={`mt-4 ${align === 'right' ? 'justify-end' : 'justify-start'} flex`}>
          <button className="px-8 py-3 bg-white text-black uppercase tracking-widest font-semibold hover:bg-gray-200 transition-colors">
            Discover More
          </button>
        </div>
      </motion.div>
    </section>
  );
}
