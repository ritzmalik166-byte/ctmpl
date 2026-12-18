import { heroContent } from "../constants/about.constants";
import HeroMeeting from "../hero/Hero.Meeting";

/**
 * The About hero's picture: a paper-craft meeting where one man walks a client
 * through Creative Thinks Media on Google, LinkedIn, YouTube, Instagram and
 * Facebook on the laptop between them, with chips to jump to each platform.
 */
function HeroScene() {
  return <HeroMeeting alt={heroContent.sceneAlt} />;
}

export default HeroScene;
