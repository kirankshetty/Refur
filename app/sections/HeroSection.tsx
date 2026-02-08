"use client"
import { AnimatePresence, motion } from "framer-motion";
import { Squash as Hamburger } from "hamburger-react";
import React from 'react'
import IphoneImg from "../../public/assets/images/iPhone12ProMax.png"
import { DownloadButtons } from "../components/DownloadButtons";
import { useState, useRef } from "react";
import CircleImg from "../../public/assets/images/gray-circle.png"
import content from "../../public/data/HeroSection.json"
import useCloseOnOutsideClick from "../hooks/useCloseOnOutsideClick"
import { routes } from "../../public/data/DropdownMenu"
import LogoImg from "../../public/assets/images/logo.png"
import { useAuth } from "../context/AuthContext";
import AuthModal from "../components/AuthModal";
import { FiUser, FiLogOut } from "react-icons/fi";

export const HeroSection = () => {
  const [showNavbarItems, setShowNavbarItems] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const ref = useRef(null);
  const userMenuRef = useRef(null);
  const { user, logout } = useAuth();

  const handleOutsideClick = () => {
    setShowNavbarItems(false);
  }

  useCloseOnOutsideClick(ref, handleOutsideClick);

  const handleLogout = async () => {
    await logout();
    setShowUserMenu(false);
  };

  return (
    <header
      className="z-0 relative h-fit sm:h-[700px] w-screen mx-auto bg-customBlue py-4 sm:py-8 flex flex-col items-center gap-y-20 overflow-y-clip">

      {/* navbar */}
      <nav 
      className="rounded-lg p-1 bg-customBlue z-20 w-[1024px] max-w-[90%] h-fit max-h-16 text-white flex justify-between gap-x-3 mt-4 ">

        <p className="font-semibold uppercase text-4xl flex items-center cursor-pointer">
          refur
        </p>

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
                          </a>
                        </motion.li>
                      );
                    })}
                    <motion.li
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                        delay: 0.4
                      }}
                      className="w-full p-[0.08rem] rounded-xl"
                    >
                      {user ? (
                        <button
                          onClick={() => { handleLogout(); setShowNavbarItems(false); }}
                          className="flex items-center justify-center w-full p-5 rounded-xl bg-customBlue text-white"
                        >
                          <span className="flex gap-2 text-lg font-medium items-center">
                            <FiLogOut /> Logout
                          </span>
                        </button>
                      ) : (
                        <button
                          onClick={() => { setShowAuthModal(true); setShowNavbarItems(false); }}
                          className="flex items-center justify-center w-full p-5 rounded-xl bg-customBlue text-white"
                        >
                          <span className="flex gap-2 text-lg font-medium items-center">
                            <FiUser /> Login / Register
                          </span>
                        </button>
                      )}
                    </motion.li>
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

          </ul>

          {/* Login/Register or User button */}
          {user ? (
            <div className="relative hidden md:flex">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 text-customBlue bg-white px-4 rounded-full h-10 font-medium shadow hover:shadow-lg transition duration-100"
              >
                <FiUser className="w-4 h-4" />
                <span className="max-w-[100px] truncate">{user.name.split(" ")[0]}</span>
              </button>
              {showUserMenu && (
                <div className="absolute right-0 top-12 bg-white rounded-xl shadow-lg py-2 min-w-[160px] z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-customDarkGray truncate">{user.name}</p>
                    <p className="text-xs text-customMidGray truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"
                  >
                    <FiLogOut /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="hidden md:flex text-customBlue bg-white px-6 rounded-full h-10 items-center font-medium shadow hover:shadow-lg transition duration-100"
            >
              Login / Register
            </button>
          )}

        </div>

      </nav>

      <img src={CircleImg.src} alt="gray-circle" className="absolute z-10 bottom-0 left-0 -translate-x-28 translate-y-28 scale-125" />

      {/* content */}
      <div className="z-10 w-[1024px] max-w-[90%] flex justify-center items-center md:justify-between md:items-start gap-y-14 gap-x-8 max-h-max sm:h-full md:h-full lg:h-[70%] xl:[80%] text-white mx-4 p-1 sm:p-8 ">

        {/* description container */}
        <div 
        className="px-2 w-[450px] h-[350px] flex flex-col justify-center">

          <p className="text-3xl flex items-center lg:text-5xl">{content.title}</p>
          <p className="lg:text-lg opacity-70">{content.text}</p>


          <p className="lg:mt-10 mb-4 lg:text-lg opacity-90">Get the App Now!</p>


          <DownloadButtons />
        </div>

        {/* phone container */}
        <div className="relative hidden md:flex w-[400px] h-[700px]">
          <img src={IphoneImg.src} alt="phone.jpg" loading="lazy" className="w-full h-full scale-110" />
        </div>
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />

    </header>
  )
}
