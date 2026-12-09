import React from 'react';
import {
  AboutSection,
  AccomplishmentsSection,
  ExperienceSection,
  FooterPool,
  HeroPool,
  IntroStatement,
  MarqueeBand,
  SelectedWork,
  SkillsSection,
} from '../components/Sections';

export const HomePage: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  return (
    <main>
      <HeroPool motionOff={motionOff} />
      <IntroStatement motionOff={motionOff} />
      <AboutSection motionOff={motionOff} />
      <MarqueeBand motionOff={motionOff} />
      <SkillsSection motionOff={motionOff} />
      <ExperienceSection motionOff={motionOff} />
      <SelectedWork motionOff={motionOff} />
      <AccomplishmentsSection motionOff={motionOff} />
      <FooterPool motionOff={motionOff} />
    </main>
  );
};
