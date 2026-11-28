import { HomeWelcome } from "@/components/layout/home-welcome";
import { homePageMetadata } from "@/lib/site-metadata";

export const metadata = homePageMetadata;

export default function HomePage() {
  return <HomeWelcome />;
}
