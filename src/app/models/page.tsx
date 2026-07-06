'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { bmwModels } from '@/lib/data';
import Link from 'next/link';
import Image from 'next/image';

export default function ModelsPage() {
  const [filter, setFilter] = useState<string>('All');
  
  const categories = ['All', 'Sedan', 'SUV', 'Performance', 'Electric'];
  
  const filteredModels = filter === 'All' 
    ? bmwModels 
    : bmwModels.filter(model => model.category === filter);

  return (
    <div className="min-h-screen pt-32 px-10 md:px-32 pb-20 bg-black text-white">
      <div className="flex flex-col gap-6 mb-16">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-bold uppercase tracking-tighter"
        >
          All Models
        </motion.h1>
        
        {/* Filters */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap gap-4 mt-8"
        >
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`px-6 py-2 rounded-full border border-white/20 uppercase tracking-widest text-xs font-semibold transition-all ${
                filter === category 
                  ? 'bg-white text-black' 
                  : 'hover:bg-white/10'
              }`}
            >
              {category}
            </button>
          ))}
        </motion.div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filteredModels.map((model, index) => (
          <motion.div
            key={model.id}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group cursor-pointer flex flex-col"
          >
            <Link href={`/models/${model.id}`}>
              <div className="w-full h-64 bg-zinc-900 rounded-lg overflow-hidden relative mb-6">
                <Image 
                  src={model.image} 
                  alt={model.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                  <span className="text-bmw-blue uppercase tracking-widest text-sm font-semibold">View Details &rarr;</span>
                </div>
              </div>
              <h3 className="text-2xl font-bold tracking-tight mb-2">{model.name}</h3>
              <p className="text-gray-400 text-sm mb-4">{model.engine}</p>
              <div className="flex justify-between items-center border-t border-white/10 pt-4 mt-auto">
                <span className="font-medium">{model.price}</span>
                <span className="text-xs uppercase tracking-widest text-gray-500">{model.power}</span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
