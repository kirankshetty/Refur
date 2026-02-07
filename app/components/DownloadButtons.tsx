import PlayStoreImg from "../../public/assets/images/google-play-btn.svg"
import AppStoreImg from "../../public/assets/images/appstore-btn.svg"
import DownloadLinks from "../../public/data/DownloadLinks.json"

export const DownloadButtons = () => {
    return (
        <div className="w-fit sm:w-[315px] h-fit gap-y-2 gap-x-1 flex sm:justify-between p-1 ">

            <a  
                className="sm:w-[45%] rounded-md"
                href={DownloadLinks.googlePlayStore}>
                <button className="sm:w-full rounded-md">
                    <img src={PlayStoreImg.src} alt="PlayStore" className=" w-full h-full rounded-md" />
                </button>
            </a>

            <a
                className="sm:w-[45%] rounded-md"
                href={DownloadLinks.appStore}>
                <button className="sm:w-full rounded-md">
                    <img src={AppStoreImg.src} alt="App Store" className="w-full h-full rounded-md" />
                </button>
            </a>

        </div>
    )
}
