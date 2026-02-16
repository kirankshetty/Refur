"use client"
import React from 'react'

import { useState } from "react";
import { IoMenu } from "react-icons/io5";
import { IoMdDownload } from "react-icons/io";

export const Navbar = () => {
    const [showNavbarItems, setShowNavbarItems] = useState(false);
  return (
    <div className="sticky top-0 z-30 w-[1024px] max-w-[90%] h-fit max-h-16 text-white flex justify-between gap-x-3 mt-4 ">

        <p className="font-semibold uppercase text-4xl flex items-center cursor-pointer gap-2">
          <img src="/refur-logo.png" alt="Refur" className="w-10 h-10 rounded" />
          refur
        </p>

        <div className="relative flex justify-center sm:justify-between items-center gap-x-2 sm:gap-x-6">

          <IoMenu
            onClick={() => setShowNavbarItems(!showNavbarItems)}
            className="flex sm:flex md:hidden lg:hidden w-8 2xl:w-14 h-8 2xl:h-14"
          />

          <div className={`absolute bg-customWhite text-white z-10 flex flex-col items-center w-[150px] h-fit gap-y-2 translate-y-28 -translate-x-10 sm:-translate-x-12 sm:translate-y-24 p-2 rounded-lg ${showNavbarItems ? (``) : (`hidden`)}`}>
            <a
              className='w-full'
              href='#Referrer'>
              <p className='text-center text-customDarkGray border border-t-customWhite border-l-customWhite border-r-customWhite border-b-customMidGray w-full'>
                Referrer
              </p>
            </a>

            <a
              className='w-full'
              href='#Sponsor'>
              <p className='text-center text-customDarkGray border border-t-customWhite border-l-customWhite border-r-customWhite border-b-customMidGray w-full'>
                Sponsor
              </p>
            </a>

            <a
              className='w-full'
              href='#HowitWorks'>
              <p className='text-center text-customDarkGray border border-t-customWhite border-l-customWhite border-r-customWhite border-b-customMidGray w-full'>
                How it Works
              </p>
            </a>

            <a
              className='w-full'
              href='#FAQs'>
              <p className=' text-customDarkGray text-center'>
                FAQs
              </p>
            </a>

          </div>

          <ul className="hidden sm:hidden md:flex lg:flex items-center gap-x-5 font-light text-base cursor-pointer">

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

          <a href='#GetApp'>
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
          </a>

        </div>

      </div>
  )
}
