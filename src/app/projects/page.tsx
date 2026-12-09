import { getProjectsList } from "@/lib/portfolioStore";
import { ProjectsClient } from "@/components/sections/ProjectsClient";

export const revalidate = 60;

export default async function ProjectsPage() {
  const projects = await getProjectsList();
  return <ProjectsClient initialProjects={projects} />;
}
