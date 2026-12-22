import StartConversationSection from "@/features/home/components/StartConversation.Section";
import HeroSection from "../components/Hero.Section";
import PolicySection from "../components/Policy.Section";

/**
 * /privacy-policy: the privacy file. The hero (the file on the desk), the
 * policy on numbered sheets beside its contents, then the homepage's
 * "Start a conversation" meeting room, reused as it is.
 */
function PrivacyPage() {
  return (
    <>
      {/* marks the page: from 1450px it grows by up to 20% (see --hs in globals.css) */}
      <span hidden className="wide-page" />
      <HeroSection />
      <PolicySection />
      <StartConversationSection />
    </>
  );
}

export default PrivacyPage;
