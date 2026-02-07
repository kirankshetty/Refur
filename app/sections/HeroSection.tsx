"use client"
import { AnimatePresence, motion } from "framer-motion";
import { Squash as Hamburger } from "hamburger-react";
import React from 'react'
// import { IoMenu } from "react-icons/io5";
// import { IoMdDownload } from "react-icons/io";
import IphoneImg from "../../public/assets/images/iPhone12ProMax.png"
import { DownloadButtons } from "../components/DownloadButtons";
import { useState, useRef } from "react";
import CircleImg from "../../public/assets/images/gray-circle.png"
import content from "../../public/data/HeroSection.json"
import useCloseOnOutsideClick from "../hooks/useCloseOnOutsideClick"
// import "../HeroSection.css"
import { routes } from "../../public/data/DropdownMenu"
import LogoImg from "../../public/assets/images/logo.png"

export const HeroSection = () => {
  const [showNavbarItems, setShowNavbarItems] = useState(false);
  const ref = useRef(null);

  // useClickAway(ref, () => setShowNavbarItems(false));

  // const openMenu = () => {
  //   setShowNavbarItems(true);
  //   // console.log("This showNavbaritems state", showNavbarItems);
  // }

  const handleOutsideClick = () => {
    setShowNavbarItems(false);
    // console.log("This showNavbaritems state", showNavbarItems)
  }

  // useEffect(() => {
  //   console.log("This showNavbaritems state", showNavbarItems)
  // }, [showNavbarItems])


  useCloseOnOutsideClick(ref, handleOutsideClick);

  return (
    <header

      className="z-0 relative h-fit sm:h-[700px] w-screen mx-auto bg-customBlue py-4 sm:py-8 flex flex-col items-center gap-y-20 overflow-y-clip">

      {/* navbar */}
      <nav 
      // initial={{
      //   y:-80
      // }}
      // animate={{
      //   y:0
      // }}
      // transition={{
      //   duration:0.8
      // }}
      className="rounded-lg p-1 bg-customBlue z-20 w-[1024px] max-w-[90%] h-fit max-h-16 text-white flex justify-between gap-x-3 mt-4 ">

        <p className="font-semibold uppercase text-4xl flex items-center cursor-pointer">
          refur
        </p>
        {/* <img src={LogoImg.src} alt="RefurLogo" className="w-12 h-full"/> */}

        <div className="relative flex justify-center sm:justify-between items-center gap-x-2 sm:gap-x-6">

          {/* mobile screen menu items */}
          <div ref={ref} className="sm:hidden ">
            <Hamburger toggled={showNavbarItems} size={20} toggle={setShowNavbarItems} />
            <AnimatePresence>
              {showNavbarItems && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed left-2 shadow-4xl right-2 top-[5rem] p-5 bg-white rounded-xl">

                  <ul className="grid gap-2">
                    {routes.map((route) => {
                      // const { Icon } = route;

                      return (
                        <motion.li
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20,
                            delay: 0.3
                          }}
                          key={route.title}
                          className="w-full p-[0.08rem] rounded-xl "
                        >
                          <a
                            onClick={() => setShowNavbarItems((prev) => !prev)}
                            className={
                              "flex items-center justify-center w-full p-5 rounded-xl bg-customWhite"
                            }
                            href={route.href}
                          >
                            <span className="flex gap-1 text-lg text-customDarkGray font-medium">{route.title}</span>
                            {/* <Icon className="text-xl" /> */}
                          </a>
                        </motion.li>
                      );
                    })}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* large screen menu items */}
          <ul className="text-white font-medium hidden sm:hidden md:flex lg:flex items-center gap-x-5 text-base cursor-pointer">

            <li className="group">

              <a href="#Referrer">Referrer</a>

              <div className="h-1 w-full rounded-full group-hover:bg-white transition ease-out duration-150 group-hover:ease-in"></div>
            </li>

            <li className="group">
              <a href="#Sponsor">
                Sponsor
              </a>
              <div className="h-1 w-full rounded-full group-hover:bg-white transition duration-150 ease-out group-hover:ease-in"></div>
            </li>

            <li className="group w-fit">
              <a href="#HowitWorks">
                How it Works
              </a>

              <div className="h-1 w-full rounded-full group-hover:bg-white transition duration-150 ease-out group-hover:ease-in"></div>
            </li>

            <li className="group">
              <a href="#FAQs">
                FAQs

              </a>
              <div className="h-1 w-full rounded-full group-hover:bg-white transition duration-150 ease-out group-hover:ease-in"></div>
            </li>

            {/* <li className="group">
                <a href="#Contact">
                Contact

                </a>
                <div className="h-1 w-full rounded-full group-hover:bg-white transition duration-150 ease-out group-hover:ease-in"></div>
              </li> */}

          </ul>

          {/* <a href='#GetApp'>
            <button
              className="text-customBlue bg-white px-8 rounded-full w-30 h-8 py-5 justify-center items-center font-medium hidden sm:hidden md:hidden lg:flex  shadow hover:shadow-lg transition duration-100 hover:ease-in">
              Download
            </button>
          </a>

          <a href='#GetApp'>
            <button
              className="flex sm:flex md:flex lg:hidden text-customBlue bg-white rounded-full p-1">
              <IoMdDownload className="w-8 h-8" />
            </button>
          </a> */}

        </div>

      </nav>

      <img src={CircleImg.src} alt="gray-circle" className="absolute z-10 bottom-0 left-0 -translate-x-28 translate-y-28 scale-125" />

      {/* content */}
      <div className="z-10 w-[1024px] max-w-[90%] flex justify-center items-center md:justify-between md:items-start gap-y-14 gap-x-8 max-h-max sm:h-full md:h-full lg:h-[70%] xl:[80%] text-white mx-4 p-1 sm:p-8 ">

        {/* description container */}
        <div 
        // initial={{
        //   y:400
        // }}
        // animate={{
        //   y:0
        // }}
        // transition={{
        //   duration:0.9
        // }}
        className="px-2 w-[450px] h-[350px] flex flex-col justify-center">

          <p className="text-3xl flex items-center lg:text-5xl">{content.title}</p>
          {/* <p className="text-3xl lg:text-5xl flex items-center">Referral Marketplace</p> */}
          <p className="lg:text-lg opacity-70">{content.text}</p>


          <p className="lg:mt-10 mb-4 lg:text-lg opacity-90">Get the App Now!</p>


          <DownloadButtons />
        </div>

        {/* phone container */}
        <div className="relative hidden md:flex w-[400px] h-[700px]">
          {/* <img src={CircleImg.src} alt="gray-circle" loading="lazy" className="hidden md:flex absolute z-0 top-0 left-0 -translate-x-40 -translate-y-36 scale-150 outline" /> */}
          <img src={IphoneImg.src} alt="phone.jpg" loading="lazy" className="w-full h-full scale-110" />
        </div>
      </div>

    </header>
  )
}
