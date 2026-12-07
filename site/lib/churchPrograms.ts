import type { Locale } from './i18n';

export const churchProgramTopics = {
  'child-sponsorship': 'Child Sponsorship Program',
  'building-project': 'Church Building Project',
} as const;

export function churchProgramTopic(value: unknown) {
  return typeof value === 'string' && Object.hasOwn(churchProgramTopics, value)
    ? churchProgramTopics[value as keyof typeof churchProgramTopics]
    : null;
}

export const churchPrograms = {
  en: {
    heading: 'Get involved at PLCC',
    sponsorship: {
      title: 'Child Sponsorship Program',
      description: 'Ask the church how sponsorship works and how you can support a child through the program.',
      action: 'Explore sponsorship',
    },
    building: {
      title: 'Church Building Project',
      description: 'Ask about the building plans, the latest progress, and ways to support the project.',
      action: 'Explore the project',
    },
    activities: {
      title: 'Church Community Activities',
      description: 'Find upcoming gatherings, church events, and opportunities to take part in community life.',
      action: 'Explore community activities',
    },
  },
  lg: {
    heading: 'Weenyigire mu mirimu gya PLCC',
    sponsorship: {
      title: 'Enteekateeka y’Okuyamba Abaana',
      description: 'Buuza ekkanisa engeri enteekateeka eno gy’ekolamu n’engeri gy’oyinza okuyamba omwana.',
      action: 'Manya ebisingawo ku kuyamba abaana',
    },
    building: {
      title: 'Omulimu gw’Okuzimba Ekkanisa',
      description: 'Buuza ku nteekateeka y’okuzimba, omulimu we gutuuse n’engeri gy’oyinza okuyamba.',
      action: 'Manya ebisingawo ku kuzimba',
    },
    activities: {
      title: 'Emirimu gy’Ab’ekkanisa',
      description: 'Laba enkuŋŋaana n’emikolo egijja, n’engeri gy’oyinza okubyenyigiramu.',
      action: 'Laba emirimu gy’ab’ekkanisa',
    },
  },
  sw: {
    heading: 'Shiriki katika shughuli za PLCC',
    sponsorship: {
      title: 'Mpango wa Ufadhili wa Watoto',
      description: 'Uliza kanisa jinsi mpango huu unavyofanya kazi na jinsi unavyoweza kumsaidia mtoto.',
      action: 'Soma kuhusu ufadhili',
    },
    building: {
      title: 'Mradi wa Ujenzi wa Kanisa',
      description: 'Uliza kuhusu mipango ya ujenzi, maendeleo ya mradi na jinsi unavyoweza kusaidia.',
      action: 'Soma kuhusu mradi',
    },
    activities: {
      title: 'Shughuli za Jumuiya ya Kanisa',
      description: 'Tazama mikutano na matukio yajayo ya kanisa na jinsi unavyoweza kushiriki.',
      action: 'Tazama shughuli za jumuiya',
    },
  },
} satisfies Record<Locale, {
  heading: string;
  sponsorship: ProgramCopy;
  building: ProgramCopy;
  activities: ProgramCopy;
}>;

type ProgramCopy = { title: string; description: string; action: string };
