import HeroSection from "../components/Hero.Section"
import OurStorySection from "../components/OurStory.Section"
import FoundersSection from "../founders/Founders.Section"
import ByTheNumbersSection from "../components/ByTheNumbers.Section"
import HowWeGrewSection from "../components/HowWeGrew.Section"
import TacticalExpertiseSection from "../components/TacticalExpertise.Section"
import FourPillarsSection from "../components/FourPillars.Section"
import CreativeVersatilitySection from "../components/CreativeVersatility.Section"
import BestOrNothingSection from "../components/BestOrNothing.Section"
import TestimonialsSection from "../components/Testimonials.Section"
import MarketPenetrationSection from "../components/MarketPenetration.Section"

/** The About us page (Figma "About Us · Desktop"): the inner sections, between the site's navbar and footer. */
function AboutPage() {
    return (
        <>
            {/* marks the page: from 1450px it grows by up to 20% (see --hs in globals.css) */}
            <span hidden className="wide-page" />
            <HeroSection />
            <OurStorySection />
            <FoundersSection />
            <ByTheNumbersSection />
            <HowWeGrewSection />
            <TacticalExpertiseSection />
            <FourPillarsSection />
            <CreativeVersatilitySection />
            <BestOrNothingSection />
            <TestimonialsSection />
            <MarketPenetrationSection />
        </>
    )
}

export default AboutPage
