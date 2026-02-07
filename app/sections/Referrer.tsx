"use client"
import { DescriptionMaker } from "../components/DescriptionMaker"
import ReferrerImg from "../../public/assets/images/referrer-img.png"
import { DownloadButtons } from "../components/DownloadButtons"
import CircleImg from "../../public/assets/images/red-circle.png"
import content from "../../public/data/ReferrerSection.json"
import { motion } from "framer-motion"

export const Referrer = () => {
  return (
    <section
      id="Referrer"
      className="relative bg-customWhite z-0 h-fit flex flex-col md:flex-row md:justify-center md:items-center gap-x-4 gap-y-8 py-9 px-4 sm:px-12 overflow-y-clip">

      <img src={CircleImg.src} alt="red-circle" loading="lazy" className="hidden md:flex absolute z-10 bottom-0 left-0 -translate-x-32 translate-y-40" />

      <div
        // initial={{
        //   x: -400
        // }}
        // whileInView={{
        //   x: 0
        // }}
        // transition={{
        //   duration: 1
        // }}
        className="mx-auto z-20 w-[400px] max-w-[90%] h-1/2 sm:h-[600px] sm:py-7 flex flex-col justify-center">
        <p className="flex lg:hidden text-3xl font-medium text-customBlue ml-6">Referrer</p>
        <img src={ReferrerImg.src} loading="lazy" alt="Referrer" className="w-full h-full" />
      </div>

      <div
        // initial={{
        //   x: 400
        // }}
        // whileInView={{
        //   x: 0
        // }}
        // transition={{
        //   duration: 1
        // }}
        className="z-0 w-[530px] max-w-[90%] h-fit flex flex-col justify-center items-start gap-y-4 p-2 sm:p-6">
        <DescriptionMaker
          title={"Referrer"}
          para1={content.text1}
          para2={content.text2}
          visibility={"hidden lg:flex"}
        />
        <DownloadButtons />
      </div>

    </section>
  )
}

