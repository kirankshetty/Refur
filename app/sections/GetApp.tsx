"use client"
import { easeIn, easeInOut, motion } from "framer-motion"
import DownloadCenterImg from "../../public/assets/images/download-center-img.png"
import DownloadRightImg from "../../public/assets/images/download-img-right.png"
import DownloadLeftImg from "../../public/assets/images/download-img-left.png"
import { DownloadButtons } from "../components/DownloadButtons"
import content from "../../public/data/GetApp.json"

export const GetApp = () => {
    return (
        <section
            id="GetApp"
            className="relative bg-white h-[600px] md:h-[600px] lg:h-[800px] w-screen flex justify-center items-end -z-20 overflow-y-clip py-8 overflow-hidden">
            {/* Image Box */}

            <div 
                // initial={{
                //     x:-150,
                //     y:-200
                // }}
                // whileInView={{
                //     x:-150,
                //     y:160
                // }}
                // transition={{
                //     duration:0.8
                // }}
                className="absolute flex w-[210px] top-1 sm:top-0 -translate-x-4 translate-y-36 sm:translate-y-40 sm:-translate-x-44">
                <img
                    src={DownloadLeftImg.src} alt="Dowload-Left-Image" loading="lazy" className="relative invisible sm:invisble md:visible md:w-[150px] md:h-[200px] lg:w-[240px] lg:scale-125 md:-translate-y-12 lg:translate-y-6 lg:-translate-x-16 -z-10" />
                <img
                    
                    src={DownloadCenterImg.src} alt="Download-Center-Image" className="sm:w-[300px] lg:w-[300px] -translate-y-10 -translate-x-48 right-10 sm:-translate-y-24 sm:-translate-x-4 lg:scale-150 md:-translate-x-0 md:-translate-y-24 lg:-translate-y-12 z-0" />
                <img src={DownloadRightImg.src} alt="Download-Right-Image" loading="lazy" className="invisible sm:invisible md:visible md:w-[150px] md:h-[200px] lg:w-[240px] lg:scale-125 md:-translate-y-12 lg:translate-x-16 lg:translate-y-6 -z-10" />
            </div>

            {/* content box */}
            <div className="w-[400px] max-w-[90%] md:w-[920px] h-[210px] sm:h-[250px] md:h-[260px] lg:w-[1024px] lg:h-[360px] flex items-center justify-center rounded-xl bg-customWhite z-0 p-2">
                <div className=" text-black md:w-[500px] lg:w-[700px] md:h-[240px] lg:h-[240px] max-h-full flex flex-col items-center justify-center gap-y-2 sm:gap-y-8 z-0 p-2">

                    <p className="text-customDarkGray mx-auto text-xl sm:text-3xl">
                        Get the App Now
                    </p>

                    <p className=" text-customMidGray text-xs sm:text-sm">
                        {content.text}
                    </p>


                    <DownloadButtons />


                </div>
            </div>




        </section>
    )
}
