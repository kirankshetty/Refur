interface DescriptionMakerProps {
    title: string;
    para1: string;
    para2: string;
    visibility: string; 
}

export const DescriptionMaker = ({title, para1, para2, visibility}: DescriptionMakerProps) => {
    return(
        <div className="max-h-full flex flex-col gap-y-6 text-black p-2">
            <p className={`${visibility} text-4xl font-medium text-customBlue`}>
                {title}
            </p>

            <p className="text-sm sm:text-base text-customDarkGray">
                {para1}
            </p>
            <p className="text-sm sm:text-base text-customDarkGray">
                {para2}
            </p>
        </div>
    )
}