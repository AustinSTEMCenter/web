export type LabSession = {
  name: string;
  slug: string;
  /** short title for the /calendar chip, when `name` is too long for a day cell */
  shortName?: string;
  /** "YYYY-MM-DD", Austin local time */
  date: string;
  time: string;
  ages: string;
  price: string;
  capacity: number;
  description: string;
  /** Givebutter event page; until set, the card shows "registration opens soon" */
  registerUrl?: string;
};

// Sunday labs from the Fall 2026 programming calendar (October – December).
export const labs: LabSession[] = [
  {
    name: "Tinkercad 101",
    slug: "tinkercad-101",
    registerUrl: "https://givebutter.com/tinkercad-101",
    date: "2026-11-08",
    time: "1:00–4:00 pm",
    ages: "Ages 10–12",
    price: "$75",
    capacity: 10,
    description:
      "Turn simple shapes into big ideas! Students learn the basics of 3D design in Tinkercad while practicing spatial reasoning, measurement, and the engineering process of designing and refining a model.",
  },
  {
    name: "Visualizing Sound",
    slug: "visualizing-sound",
    registerUrl: "https://givebutter.com/visualizing-sound",
    date: "2026-11-15",
    time: "1:00–4:00 pm",
    ages: "Ages 13–15",
    price: "$75",
    capacity: 10,
    description:
      "What can sound show us? Students explore how vibrations create sound and how sound can be represented visually, building skills in scientific observation, pattern recognition, and creative problem-solving.",
  },
  {
    name: "Cardboard Design Challenge: Build a 2D Snow Globe",
    slug: "cardboard-snow-globe",
    shortName: "2D Snow Globe",
    registerUrl: "https://givebutter.com/cardboard-ornaments",
    date: "2026-12-06",
    time: "1:00–4:00 pm",
    ages: "Ages 13–15",
    price: "$75",
    capacity: 10,
    description:
      "Give engineering a festive twist! Students design and build a 2D cardboard snow globe, using measurement, geometry, and creative construction to test and improve their holiday designs.",
  },
  {
    name: "Intro to Physical Computing: Holiday Edition",
    slug: "physical-computing-holiday",
    shortName: "Physical Computing",
    registerUrl: "https://givebutter.com/holiday-physical-computing",
    date: "2026-12-13",
    time: "1:00–4:00 pm",
    ages: "Ages 10–12",
    price: "$75",
    capacity: 10,
    description:
      "Make the holidays interactive! Students explore how code and electronics work together through a holiday-themed physical computing project, practicing programming logic, circuits, and troubleshooting.",
  },
];
