import { getProfileContent, getProjectsList } from "@/lib/portfolioStore";
import { HomeClient } from "@/components/sections/HomeClient";

export const revalidate = 60;

export default async function Home() {
  const [profile, projects] = await Promise.all([
    getProfileContent(),
    getProjectsList(),
  ]);
  return <HomeClient profile={profile} projects={projects} />;
}
