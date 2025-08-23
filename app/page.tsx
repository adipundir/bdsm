"use client";

import { useEffect } from "react";
import Link from "next/link";
import { renderCanvas } from "@/components/ui/canvas";
import { Button } from "@/components/ui/button";
import { TextPressure } from "@/components/ui/interactive-text-pressure";
import { Navbar } from "@/components/Navbar";

export default function Hero() {
  useEffect(() => {
    renderCanvas();
  }, []);

  return (
    <>
      <Navbar />
      <section id="home" className="relative h-screen overflow-hidden bg-black">
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 text-center pt-16">
        {/* Status badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md px-4 py-2 mb-8 shadow-lg">
          <div className="w-2 h-2 rounded-full bg-blue-300 animate-pulse"></div>
          <span className="text-sm font-medium text-neutral-200">Gasless on Mantle</span>
        </div>

        {/* Main heading */}
        <div className="space-y-6 mb-8">
          <div className="h-56 md:h-64 flex items-center justify-center overflow-visible">
            <div className="w-full h-full">
              <TextPressure
                text="BDSM"
                flex={false}
                alpha={false}
                stroke={false}
                width={true}
                weight={true}
                italic={false}
                textColor="#ffffff"
                minFontSize={48}
                className="cursor-default"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <h2 className="text-xl md:text-2xl font-light italic tracking-[0.05em] bg-gradient-to-r from-neutral-300 via-neutral-200 to-neutral-300 bg-clip-text text-transparent">
              Blockchain Debt Settlement Mechanism
            </h2>
          </div>
        </div>

        {/* Description */}
        <div className="max-w-3xl mx-auto mb-12">
          <p className="text-sm md:text-base text-neutral-400 leading-relaxed">
            Split bills with friends. <span className="text-blue-400">Pay zero gas fees.</span> But here's the twist — 50% can vote to sabotage and make one random person pay everything.
          </p>
        </div>

          {/* Action button */}
          <div className="flex justify-center">
            <Link href="/app">
              <button className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md px-6 py-3 font-medium text-white hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                Launch App
              </button>
            </Link>
          </div>
        </div>

        <canvas
          className="pointer-events-none absolute inset-0 mx-auto opacity-30"
          id="canvas"
        ></canvas>
      </section>
    </>
  );
}