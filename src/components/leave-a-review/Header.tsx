import { arimo } from "@/Fonts/Arimo";
import { BitcountGridDouble } from "@/Fonts/Bitcount_Grid_Double";
import React from "react";

const Header = () => {
  return (
    <>
    <div className={`flex justify-center items-center`}>
        <div className="">
            <h1
          className={`flex gap-3 justify-start items-center text-purple-600 text-sm font-bold font-mono`}
          >
          <div className={`h-0.75 w-12.5 bg-purple-600`}></div>
          Leave A Review
        </h1>
        <p className={`text-7xl ${BitcountGridDouble.className} `}>
          How was it working together?
        </p>
        <p className={`text-gray-500 text-lg ${arimo.className}`}>
          Honest feedback helps future clients know what to expect. A few
          thoughtful sentences are more than enough.
        </p>
        </div>
            </div>
      </>
  );
};

export default Header;
