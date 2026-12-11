import { SearchDevice } from "../hero/Hero.Search";

/**
 * The About hero's picture: Creative Thinks Media being looked up on Google,
 * LinkedIn and YouTube, on a cut-paper monitor (tablets and up) or phone
 * (phones), with paper fact notes around it. No people in it.
 * Each variant animates only while it is the one shown.
 */
function HeroScene() {
  return (
    <>
      <div className="hidden sm:block">
        <SearchDevice variant="desk" />
      </div>
      <div className="mx-auto max-w-[360px] sm:hidden">
        <SearchDevice variant="phone" />
      </div>
    </>
  );
}

export default HeroScene;
