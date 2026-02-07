import { FaFacebookF } from "react-icons/fa";
import { FaLinkedinIn } from "react-icons/fa";
import { MdArrowRight } from "react-icons/md";
import SocialMediaLinks from "../../public/data/SocialMediaLinks.json"

export const Footer = () => {
    return (
        <footer className="w-screen h-fit bg-customBlue flex flex-col sm:justify-center items-center justify-between py-4 gap-y-4">
            <div className="text-xs sm:text-base w-[1024px] max-w-[90%] h-fit flex flex-col sm:flex-row sm:justify-between border-b border-b-white py-2 px-4 gap-y-4">

                {/* footer items */}
                <ul className="flex flex-col sm:flex-row list-disc gap-x-6 gap-y-8 text-white">
                    <li className="list-disc sm:first:list-none">
                        <a
                            href="#Referrer"
                            className="first:list-disc sm:first:list-none hover:underline">

                            Referrer

                        </a>
                    </li>

                    <li>
                        <a
                            href="#Sponsor"
                            className="hover:underline">
                            Sponsor

                        </a>
                    </li>

                    <li>
                        <a
                            href="#HowitWorks"
                            className="hover:underline">

                            How it Works

                        </a>
                    </li>
   <li>
                        <a
                            href="/privacy-policy"
                            className="hover:underline">

                            Privacy-Policy

                        </a>
                    </li>
                </ul>
                
                {/* socialmedialinks */}
                {/* <div className="flex justify-between sm:justify-center items-center w-[120px] h-[30px] gap-x-2">
                    <a href={SocialMediaLinks.Facebook}>
                        <div className="flex items-center justify-center rounded-full w-6 h-6 sm:w-8 sm:h-8 bg-white">
                            <FaFacebookF className="text-customBlue" />
                        </div>
                    </a>


                    <a href={SocialMediaLinks.LinkedIn}>
                        <div className="w-8 h-6 sm:w-8 sm:h-8 flex items-center justify-center rounded-md bg-white">
                            <FaLinkedinIn className="text-customBlue" />
                        </div>
                    </a>


                    <a href={SocialMediaLinks.Youtube}>
                        <div className="w-8 h-6 flex items-center justify-center rounded-md bg-white">
                            <MdArrowRight className="text-customBlue w-full h-full" />
                        </div>
                    </a>


                </div> */}

            </div>

            <p className="text-white text-xs opacity-70">Copyright © 2024. All rights reserved by Refur (GreyOctopus Technologies Pvt. Ltd.) </p>

        </footer>
    )
}
