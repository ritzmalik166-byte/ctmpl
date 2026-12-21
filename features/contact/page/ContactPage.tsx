import StartConversationSection from "@/features/home/components/StartConversation.Section";
import ContactInfoSection from "../components/ContactInfo.Section";
import FindUsSection from "../components/FindUs.Section";
import HeroSection from "../components/Hero.Section";

/**
 * /contact-us (Figma 316:2046): the sections in Figma order. "03 · Meeting room
 * form" is the homepage's, reused as it is.
 */
function ContactPage() {
  return (
    <>
      {/* marks the page: from 1450px it grows by up to 20% (see --hs in globals.css) */}
      <span hidden className="wide-page" />
      <HeroSection />
      <ContactInfoSection />
      <StartConversationSection />
      <FindUsSection />
    </>
  );
}

export default ContactPage;
