import { BiChevronRight } from "react-icons/bi"; 
import React from 'react'
import {BitcountGridDouble} from "@/Fonts/Bitcount_Grid_Double";
import Link from 'next/link';

const Page = () => {
    return (
        <div className={`flex justify-start items-center h-full w-full flex-1 p-3`}>
            <div>
                <div className={`flex justify-start items-center gap-3`}>
                    <div className={`h-[3px] w-[50px] bg-purple-600`}></div>

                    <p className={`text-purple-600 text-sm font-bold font-mono`}>
                        My work, in their words
                    </p>
                </div>
                <div className={`m-3 p-3`}>
                    <h3 className={`${BitcountGridDouble.className} text-7xl text-black font-normal `}>
                        The proof is in the praise.
                    </h3>
                </div>

                <div className={`m-3 p-3 flex items-center gap-5 h-10`}>
                    <div className={``}>
                        <Link href={``}>
                            <button className={`flex items-center p-2 justify-center rounded-full border hover:bg-black hover:text-[#F8F9FB] hover:scale-105 hover:text-xl transition-all ease-in`}>
                                Explore Wall <BiChevronRight className="text-lg" />
                            </button>
                        </Link>
                    </div>
                    <div className={``}>
                        <Link href={``}>
                            <button className={`flex items-center p-2 justify-center rounded-full border hover:bg-black hover:text-[#F8F9FB] hover:scale-105 hover:text-xl transition-all ease-in`}>
                                Leave a review <BiChevronRight className="text-lg" />
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default Page
