import HeroSection from "../components/Hero.Section"
import WhoWeAreSection from "../components/WhoWeAre.Section"
import WhatWeMakeSection from "../components/WhatWeMake.Section"
import CreativePlaygroundSection from "../components/CreativePlayground.Section"
import CaseWheelSection from "../components/CaseWheel.Section"
import ClientWallSection from "../components/ClientWall.Section"
import KindWordsSection from "../components/KindWords.Section"
import PinboardSection from "../components/Pinboard.Section"
import StartConversationSection from "../components/StartConversation.Section"

function HomePage() {
    return (
        <>
            {/* marks the home page: from 1450px it grows by up to 20% (see --hs in globals.css) */}
            <span hidden className="wide-page" />
            <HeroSection />
            <WhoWeAreSection />
            <WhatWeMakeSection />
            <CreativePlaygroundSection />
            {/* <CaseWheelSection />  */}
            <ClientWallSection />
            <KindWordsSection />
            <PinboardSection />
            <StartConversationSection />
        </>
    )
}

export default HomePage
