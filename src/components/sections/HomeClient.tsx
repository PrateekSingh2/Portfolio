"use client";

import { HeroSection } from "@/components/sections/HeroSection";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { CPDashboard } from "@/components/sections/CPDashboard";
import { CoreSkills } from "@/components/sections/CoreSkills";
import { DailyQuote } from "@/components/sections/DailyQuote";
import { Footer } from "@/components/layout/Footer";
import { Spotlight } from "@/components/ui/Spotlight";
import {
  FullScreenBand,
  HatchedSeparator,
} from "@/components/ui/ArchitecturalLayout";
import { motion } from "framer-motion";
import type { ProfileContent } from "@/lib/portfolioDefaults";
import type { ManagedProject } from "@/lib/portfolioStore";

export function HomeClient({
  profile,
  projects,
}: {
  profile: ProfileContent;
  projects: ManagedProject[];
}) {
  return (
    <div className="flex flex-col min-h-screen bg-transparent text-foreground relative overflow-hidden transition-colors duration-300">
      <Spotlight />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col w-full"
      >
        {/* Hero + GitHub Heatmap + About Bio */}
        <HeroSection profile={profile} />

        <HatchedSeparator />

        {/* Selected Flagship Builds Showcase */}
        <FeaturedProjects projects={projects} />

        <HatchedSeparator />

        {/* Work Experience */}
        <ExperienceSection experiences={profile.experiences} />

        <HatchedSeparator />

        {/* Education */}
        <EducationSection educations={profile.educations} />

        <HatchedSeparator />

        {/* Competitive Programming & DSA Stats */}
        <CPDashboard />

        <HatchedSeparator />

        {/* Core Skills */}
        <CoreSkills skills={profile.skills} />

        <HatchedSeparator />

        {/* Daily Quote */}
        <FullScreenBand borderBottom={false}>
          <DailyQuote />
        </FullScreenBand>

        {/* Footer (includes top HatchedSeparator) */}
        <Footer />
      </motion.div>
    </div>
  );
}
