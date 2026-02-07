"use client"
import HowitWorksIphoneImg from "../../public/assets/images/hiw-img-1.png"
// import { IoIosArrowDropdown } from "react-icons/io";
import { texts } from "../../public/data/HowItWorks";
import CircleImg from "../../public/assets/images/red-circle.png"
import { motion } from "framer-motion"
export const HowitWorks = () => {

    return (
        <section
            id="HowitWorks"
            className="z-0 bg-customBlue h-fit flex justify-center items-center md:items-start gap-x-20 p-4 sm:p-12">


            {/* image box */}
            <div className="relative z-10 w-[350px] h-[620px] py-7 hidden md:flex md:flex-col md:justify-start">
                <img src={CircleImg.src} alt="red-circle" loading="lazy" className="hidden md:flex absolute -z-10 bottom-0 left-0 -translate-x-32 " />
                <img
                    // viewport={{ once: true }}
                    // initial={{
                    //     x: -450
                    // }}
                    // whileInView={{
                    //     x: 0
                    // }}
                    // transition={{
                    //     duration: 1
                    // }}
                    src={HowitWorksIphoneImg.src} alt="Sponsor" loading="lazy" className="w-full h-full" />
            </div>

            {/* content box */}
            <div className="z-0 text-white p-4 sm:p-6 w-[570px] max-h-max sm:h-[460px]">

                <h1 

                    // initial={{
                    //     x:400
                    // }}
                    // whileInView={{
                    //     x:0
                    // }}
                    // transition={{
                    //     duration:1
                    // }}
                    className="text-2xl sm:text-4xl font-medium mb-4">
                    How It Works
                </h1>
                {

                    texts.map((item, index) => {
                        return (
                            <div
                                // viewport={{ once: true }}
                                // initial={{
                                //     x: 400
                                // }}
                                // whileInView={{
                                //     x: 0
                                // }}
                                // transition={{
                                //     duration: 1,
                                //     staggerChildren: 0.1
                                // }}
                                key={item.id}
                                className={`text-white space-x-2 h-[50px] mb-2 relative flex items-start ${texts.length - 1 === index ? ("border-l-2 border-dashed border-customBlue") : ("border-l-2 border-dashed border-white")}`}>
                                <p className="bg-customBlue top-0 left-0 absolute -translate-y-1 -translate-x-3 sm:-translate-y-1 sm:-translate-x-4 outline rounded-full p-2 w-6 h-6 sm:h-8 sm:w-8 text-[12px] flex items-center justify-center">
                                    {item.number}
                                </p>
                                <p className="text-xs sm:text-base translate-x-4">{item.text}</p>
                            </div>

                        )
                    })
                }

            </div>
        </section>
    )
}
