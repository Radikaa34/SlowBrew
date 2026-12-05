import BrewStory from "@/components/story/BrewStory";
import Brewing from "@/components/sections/Brewing";
import Collection from "@/components/sections/Collection";
import Finale from "@/components/sections/Finale";
import Intro from "@/components/sections/Intro";
import Motion from "@/components/sections/Motion";
import Origin from "@/components/sections/Origin";
import Ritual from "@/components/sections/Ritual";
import Story from "@/components/sections/Story";

export default function Home() {
  return (
    <main id="top">
      <BrewStory />
      <Motion>
        <Intro />
        <Collection />
        <Origin />
        <Ritual />
        <Brewing />
        <Story />
        <Finale />
      </Motion>
    </main>
  );
}
