import PageHero from "@/components/website/shared/PageHero";
import StartConversationSection from "@/features/home/components/StartConversation.Section";
import ContactInfoSection from "../components/ContactInfo.Section";
import FindUsSection from "../components/FindUs.Section";
import { contactHero } from "../constants/contact.constants";

/**
 * /contact-us (Figma 316:2046): the sections in Figma order. "03 · Meeting room
 * form" is the homepage's, reused as it is.
 */
function ContactPage() {
  return (
    <>
      <PageHero {...contactHero} />
      <ContactInfoSection />
      <StartConversationSection />
      <FindUsSection />
    </>
  );
}

export default ContactPage;
