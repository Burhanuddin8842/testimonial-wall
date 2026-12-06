'use client';

import { useEffect, useRef } from 'react';
import { LiquidGlass } from '@ybouane/liquidglass';
import Image from "next/image";
import Link from "next/link";
import { arimo } from "@/Fonts/Arimo";
import { playfairDisplay } from "@/Fonts/Playfair Display";

const Navbar = () => {
    
    return (
        <div className="flex justify-center">
            <nav
                className="isolate flex gap-5 border-b p-2 w-[98%] my-1 shadow-xl rounded items-center justify-between glassify"
            >
                <div className="flex gap-3 justify-center items-center">
                    <Image
                        src="/Burhanuddin.webp"
                        alt="Burhanuddin"
                        width={50}
                        height={50}
                        className="rounded"
                    />

                    <h1 className={`text-black text-4xl font-bold ${playfairDisplay.className}`}>
                        Burhanuddin&apos;s Praise Wall
                    </h1>
                </div>

                <div className="flex items-center justify-center gap-3">
                    <Link
                        href="#leave-review"
                        className={`inline-flex items-center justify-center p-3 rounded-full text-[#F8F9FB] bg-black font-bold ${arimo.className} hover:bg-[#fadc7840] hover:text-black transition-all active:scale-85`}
                    >
                        Leave A Review
                    </Link>
                    <Link
                        href="#reviews"
                        className={`inline-flex items-center justify-center p-3 rounded-full text-[#F8F9FB] bg-black font-bold ${arimo.className} hover:bg-[#fadc7840] hover:text-black transition-all active:scale-85`}
                    >
                        View My Reviews
                    </Link>
                </div>
            </nav>
        </div>
    );
};

export default Navbar;
