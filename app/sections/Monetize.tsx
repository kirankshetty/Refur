"use client"
import { IoIosArrowDropdown } from "react-icons/io";
import MoneyImg from "../../public/assets/images/money.png"
import AddPeopleImg from "../../public/assets/images/addPeople.png"
import HornImg from "../../public/assets/images/horn.png"
import CoinsImg from "../../public/assets/images/coins.png"
import content from "../../public/data/MonetizeSection.json"
import { motion } from "framer-motion"
import arrowDown from "../../public/assets/images/circle-down-ico.svg"
export const Monetize = () => {
    return (
        <section className="z-10 bg-white relative flex items-center lg:items-end h-[400px] lg:h-[500px] w-screen p-4 overflow-hidden">

            <img
                
                
                src={AddPeopleImg.src} alt="addPeople" loading="lazy" className="absolute visible h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 lg:w-14 lg:h-14 left-1/3 top-1/4 sm:top-20 md:top-10 lg:top-1/4" />

            <img
                // initial={{
                //     y: -90
                // }}
                // // animate={{
                // //     x: 0
                // // }}
                // whileInView={{
                //     y:0
                // }}
                // transition={{
                //     duration: 0.8
                // }}
                src={HornImg.src} alt="Horn" loading="lazy" className="absolute visible h-8 w-8 sm:h-10 sm:w-10 md:w-12 md:h-12 lg:w-14 lg:h-14 right-1/3 top-1/4 sm:top-20 md:top-10 lg:top-1/4 transform scale-x-[-1]" />

            <img
                // initial={{
                //     x:0
                // }}
                // animate={{
                //     x: 120
                // }}
                // whileInView={{
                //     x:60
                // }}
                // transition={{
                //     duration: 0.8
                // }}
                src={MoneyImg.src} alt="Coins" loading="lazy" className="absolute visible h-8 w-8 sm:h-10 sm:w-10 md:w-12 md:h-12 lg:w-14 lg:h-14 left-0 top-42 sm:top-40 md:top-1/3 lg:top-1/2 translate-x-4 sm:translate-x-32 lg:translate-x-28" />

            <img
                // initial={{
                //     x: 0
                // }}
                // animate={{
                //     x: -120
                // }}
                // whileInView={{
                //     x:-60
                // }}
                // transition={{
                //     duration: 0.8
                // }}
                src={CoinsImg.src} alt="money" loading="lazy" className="absolute visible h-8 w-8 sm:h-10 sm:w-10 md:w-12 md:h-12 lg:w-14 lg:h-14 right-0 top-42 sm:top-40 md:top-1/3 lg:top-1/2 -translate-x-4 sm:-translate-x-32 md:-translate-x-36 lg:-translate-x-28" />

            {/* content box */}
            <div className="mx-auto lg:mb-16 flex flex-col gap-y-4 sm:justify-center md:justify-between items-center text-black w-[430px] max-w-[90%] h-fit sm:h-[229px] p-2">
                <p
                    // initial={{
                    //     y: 50
                    // }}
                    // animate={{
                    //     y: 0
                    // }}
                    // whileInView={{
                    //     y:0
                    // }}
                    // transition={{
                    //     duration: 0.8
                    // }}
                    className="text-2xl md:text-5xl">{content.text1}</p>

                <div
                    // initial={{
                    //     y: 50
                    // }}
                    // animate={{
                    //     y: 0
                    // }}

                    // whileInView={{
                    //     y:0
                    // }}
                    // transition={{
                    //     duration: 0.8
                    // }}
                    className="text-2xl md:text-5xl flex gap-x-2 ">
                    <p className="text-customBlue uppercase font-semibold"> {content.highlightText}</p>
                    <span className="">{content.text2}</span>
                </div>
                <p
                    // initial={{
                    //     y: 50
                    // }}
                    // animate={{
                    //     y: 0
                    // }}
                    // whileInView={{
                    //     y:0
                    // }}
                    // transition={{
                    //     duration: 0.8
                    // }}
                    className="md:text-xl text-center">
                    <a href="#Referrer" className="italic flex justify-center items-center gap-x-2 hover:text-customBlue transition-colors ease-in-out duration-150 hover:ease-in ">
                        Start Now
                        <img src={arrowDown.src} className="w-5 h-5"/>
                    </a>
                </p>

            </div>

        </section>

    )
}
