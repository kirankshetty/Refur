"use client"
import React from 'react'
import { FAQs } from "../../public/data/FAQs"
// import { IoIosArrowDropdown } from "react-icons/io";
import circleDown from "../../public/assets/images/circle-down-ico.svg"
// import { AnimatePresence, motion } from 'framer-motion';
import { Accordion, AccordionItem as Item } from '@szhsin/react-accordion';
/**
 * @type {React.ExoticComponent<import('@szhsin/react-accordion').AccordionItemProps>}
 */
const AccordionItem = ({ header, ...rest }: { header: string, [key: string]: any }) => (
    <Item
        {...rest}
        header={({ state: { isEnter } }) => (
            <>
                {header}
                <img
                    className={`ml-auto transition-transform duration-200 ease-out ${isEnter && "rotate-180"
                        }`}
                    src={circleDown.src}
                    alt="Circle Down"
                />
            </>
        )}
        
        buttonProps={{
            className: ({ isEnter }) =>
                `rounded-lg bg-customWhite text-customDarkGray flex w-full p-4 text-left ${isEnter && ""
                }`
        }}
        contentProps={{
            className: "opacity-80 text-customDarkGray transition-height duration-200 ease-out"
        }}
        panelProps={{ className: "p-4" }}
    />
);

export const FAQsSection = () => {



    return (
        <section
            id="FAQs"
            className='w-screen h-fit bg-white space-y-6 py-8 sm:p-4 md:p-0 lg:py-10'>

            <h1 className='text-customDarkGray text-5xl text-center'>FAQs</h1>


            <Accordion 
                className='mx-auto  w-[1024px] max-w-[90%] space-y-4'
                transition transitionTimeout={200}>
                {FAQs.map((item) => (
                    <AccordionItem
                        // className="text-customMidGray bg-customWhite"
                        header={item.question}
                        key={item.id}>
                        {item.answer}
                    </AccordionItem>
                ))}
            </Accordion>


        </section>
    )
}
