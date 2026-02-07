"use client"
import { DescriptionMaker } from "../components/DescriptionMaker"
import { DownloadButtons } from "../components/DownloadButtons"
import SponsorImg from "../../public/assets/images/sponsor-img.png"
import CircleImg from "../../public/assets/images/red-circle.png"
import content from "../../public/data/SponsorSection.json"
import { motion } from "framer-motion"

export const Sponsor = () => {
    return (
        <section
            id="Sponsor"
            className="-z-10 relative bg-white h-fit flex flex-col-reverse md:flex-row md:justify-center md:items-center gap-x-4 gap-y-8 py-9 px-4 sm:px-12 overflow-y-clip">


            <div
                // initial={{
                //     x: -400
                // }}
                // whileInView={{
                //     x: 0
                // }}
                // transition={{
                //     duration: 1
                // }}
                className="z-0 w-[530px] max-w-[90%] h-fit flex flex-col justify-center items-start gap-y-4 p-2 sm:p-6">
                <DescriptionMaker
                    title={"Sponsor"}
                    para1={content.text1}
                    para2={content.text2}
                    visibility={"hidden md:flex"}
                />

                <DownloadButtons />

            </div>


            <div
                // initial={{
                //     x: 400
                // }}
                // whileInView={{
                //     x: 0
                // }}
                // transition={{
                //     duration: 1
                // }}
                className="z-0 w-[400px] max-w-[90%] h-1/2 sm:h-[600px] sm:py-7 flex flex-col justify-start">
                <p className="flex md:hidden text-3xl font-medium text-customBlue ml-6">Sponsor</p>
                <img src={SponsorImg.src} alt="Sponsor" loading="lazy" className="w-full h-full" />
            </div>

            <img src={CircleImg.src} alt="red-circle" loading="lazy" className="hidden md:flex absolute -z-10 bottom-0 right-0 translate-y-36 translate-x-40 " />



        </section>
    )
}
