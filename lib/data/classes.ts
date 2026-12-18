/** One date of a class. Each date is its own listing on Sawyer. */
export type ClassSession = {
  /** "YYYY-MM-DD", Austin local time */
  date: string;
  time: string;
  /** a daytime session set aside for homeschool students */
  homeschool?: true;
  /** registration page; until set, the date shows "registration opens soon" */
  registerUrl?: string;
};

/**
 * A class at one age level. Classes that share a name (two age versions of
 * Intro to Welding, say) are grouped together on /programs/classes.
 */
export type ClassOffering = {
  name: string;
  slug: string;
  /** short title for the /calendar chip */
  shortName?: string;
  ages: string;
  length: string;
  price: string;
  capacity: number;
  room?: string;
  description: string;
  sessions: ClassSession[];
};

/** the #id of a class's card on /programs/classes ("Intro to Welding" → "welding") */
export const classAnchor = (name: string) =>
  name
    .toLowerCase()
    .replace(/^intro to /, "")
    .replace(/₂/g, "2")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** a description's first sentence, for short summaries, and the rest */
export function splitDescription(description: string) {
  const match = /^([\s\S]+?[.!?])\s+([\s\S]+)$/.exec(description);
  return match
    ? { summary: match[1], rest: match[2] }
    : { summary: description, rest: "" };
}

/** a class's own registration page in Sawyer, by its activity-set id */
const sawyer = (id: number) =>
  `https://www.hisawyer.com/austin-stem-center/schedules/activity-set/${id}`;

export const classes: ClassOffering[] = [
  // Fall 2026: Sunday labs (October – December), registered on Givebutter.
  {
    name: "Tinkercad 101",
    slug: "tinkercad-101",
    ages: "Ages 10–12",
    length: "3 hours",
    price: "$75",
    capacity: 10,
    description:
      "Turn simple shapes into big ideas! Students learn the basics of 3D design in Tinkercad while practicing spatial reasoning, measurement, and the engineering process of designing and refining a model.",
    sessions: [
      {
        date: "2026-11-08",
        time: "1:00–4:00 pm",
        registerUrl: "https://givebutter.com/tinkercad-101",
      },
    ],
  },
  {
    name: "Visualizing Sound",
    slug: "visualizing-sound",
    ages: "Ages 13–15",
    length: "3 hours",
    price: "$75",
    capacity: 10,
    description:
      "What can sound show us? Students explore how vibrations create sound and how sound can be represented visually, building skills in scientific observation, pattern recognition, and creative problem-solving.",
    sessions: [
      {
        date: "2026-11-15",
        time: "1:00–4:00 pm",
        registerUrl: "https://givebutter.com/visualizing-sound",
      },
    ],
  },
  {
    name: "Intro to Physical Computing",
    slug: "physical-computing",
    shortName: "Physical Computing",
    ages: "Ages 10–12",
    length: "3 hours",
    price: "$75",
    capacity: 10,
    description:
      "Bring your ideas to life! Students explore how sensors and microcontrollers work together through a hands-on physical computing project, practicing programming logic, circuits, and troubleshooting.",
    sessions: [
      {
        date: "2026-12-13",
        time: "1:00–4:00 pm",
        registerUrl: "https://givebutter.com/holiday-physical-computing",
      },
    ],
  },

  // Spring 2027 (January – May), from the spring programming calendar.
  {
    name: "Intro to Welding",
    slug: "welding-8-12",
    shortName: "Welding 8–12",
    ages: "Ages 8–12",
    length: "2 hours",
    price: "$45",
    capacity: 6,
    room: "Shop",
    description:
      "Learn how heat joins metal and how the shape of a joint affects what you can build. In this two-hour beginner welding class, students ages 8–12 learn the purpose of protective gear, watch an instructor demonstrate MIG welding, and practice their first welds and simple joints under close supervision. They apply those skills to a small metal sculpture, deciding how to position pieces and how the connections will support the shape they want. The project gives students a hands-on introduction to materials science, spatial reasoning, and the engineering decisions behind a welded structure. No experience is needed.",
    sessions: [
      {
        date: "2027-01-12",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147404),
      },
      {
        date: "2027-01-17",
        time: "1:00–3:00 pm",
        registerUrl: sawyer(2147407),
      },
      {
        date: "2027-02-03",
        time: "12:30–2:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147408),
      },
      {
        date: "2027-02-25",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147409),
      },
      {
        date: "2027-03-23",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147410),
      },
      {
        date: "2027-04-14",
        time: "12:30–2:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147411),
      },
      {
        date: "2027-05-06",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147416),
      },
    ],
  },
  {
    name: "Intro to Welding",
    slug: "welding-13-18",
    shortName: "Welding 13–18",
    ages: "Ages 13–18",
    length: "3 hours",
    price: "$45",
    capacity: 6,
    room: "Shop",
    description:
      "Develop the foundational skills that turn separate pieces of metal into a square, stable frame. Participants ages 13–18 start with MIG welding fundamentals, then practice laying weld beads and joining metal with instructor guidance. They learn how a fixture table and clamps keep pieces aligned and apply those techniques to assemble and weld a picture frame from pre-cut stock. Along the way, they see how heat, joint placement, and accurate setup affect the finished part. The three-hour class connects materials science and geometry to a practical fabrication project. No experience is needed.",
    sessions: [
      {
        date: "2027-01-20",
        time: "12:30–3:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147384),
      },
      {
        date: "2027-02-11",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147387),
      },
      {
        date: "2027-03-02",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147389),
      },
      {
        date: "2027-03-14",
        time: "1:00–4:00 pm",
        registerUrl: sawyer(2147393),
      },
      {
        date: "2027-03-31",
        time: "12:30–3:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147397),
      },
      {
        date: "2027-04-06",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147398),
      },
      {
        date: "2027-05-11",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147399),
      },
      {
        date: "2027-05-16",
        time: "1:00–4:00 pm",
        registerUrl: sawyer(2147401),
      },
    ],
  },
  {
    name: "Intro to 3D Printing",
    slug: "3d-printing-8-12",
    shortName: "3D Printing 8–12",
    ages: "Ages 8–12",
    length: "2 hours",
    price: "$45",
    capacity: 8,
    room: "Makerspace",
    description:
      "Turn a digital model into a physical object and learn to think like a 3D printing engineer. Students ages 8–12 explore how a printer builds shapes one layer at a time, prepare a model with their instructor, and send it to the printer. They compare sample prints and test how different materials bend or hold their shape. When a print comes out differently than expected, students use what they can see and feel to suggest what to change on the next try. This two-hour beginner class builds digital fabrication skills and gives students practice testing an idea and explaining their results. No experience is needed.",
    sessions: [
      {
        date: "2027-01-19",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147257),
      },
      {
        date: "2027-01-31",
        time: "1:00–3:00 pm",
        registerUrl: sawyer(2147264),
      },
      {
        date: "2027-02-10",
        time: "12:30–2:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147271),
      },
      {
        date: "2027-03-04",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147272),
      },
      {
        date: "2027-03-07",
        time: "1:00–3:00 pm",
        registerUrl: sawyer(2147288),
      },
      {
        date: "2027-03-30",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147290),
      },
      {
        date: "2027-04-21",
        time: "12:30–2:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147293),
      },
      {
        date: "2027-05-13",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147297),
      },
    ],
  },
  {
    name: "Intro to 3D Printing",
    slug: "3d-printing-13-18",
    shortName: "3D Printing 13–18",
    ages: "Ages 13–18",
    length: "3 hours",
    price: "$45",
    capacity: 12,
    room: "Makerspace",
    description:
      "Learn how engineers make trade-offs when they turn digital designs into physical parts. Students ages 13–18 use slicing software to prepare a model and see how layer height, internal fill, and supports affect the finished print. They compare sample parts for strength and surface quality, consider how changes affect material use and print time, and diagnose common print problems. By the end, students can explain which settings they would change for a stronger or cleaner part and why. This three-hour class introduces digital manufacturing, materials science, and evidence-based troubleshooting. No experience is needed.",
    sessions: [
      {
        date: "2027-01-13",
        time: "12:30–3:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147220),
      },
      {
        date: "2027-02-04",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147221),
      },
      {
        date: "2027-02-23",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147230),
      },
      {
        date: "2027-03-24",
        time: "12:30–3:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147241),
      },
      {
        date: "2027-04-15",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147246),
      },
      {
        date: "2027-04-18",
        time: "1:00–4:00 pm",
        registerUrl: sawyer(2147251),
      },
      {
        date: "2027-05-04",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147253),
      },
    ],
  },
  {
    name: "Intro to Wood Fabrication",
    slug: "wood-fabrication-8-12",
    shortName: "Wood Fabrication 8–12",
    ages: "Ages 8–12",
    length: "2 hours",
    price: "$45",
    capacity: 8,
    room: "Wood Shop",
    description:
      "Build a birdhouse and put measurement, geometry, and spatial reasoning to work in the woodshop. Students ages 8–12 start with shop safety and learn what each tool contributes to the build. With instructor guidance, they measure and mark wood, use a plan to identify where the pieces go, and check how the parts fit as they assemble the birdhouse. They see how a small measurement error can affect the fit and learn to check their work before fastening pieces together. This two-hour class gives beginners a practical introduction to building from a plan. No experience is needed.",
    sessions: [
      {
        date: "2027-01-14",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147443),
      },
      {
        date: "2027-01-24",
        time: "1:00–3:00 pm",
        registerUrl: sawyer(2147449),
      },
      {
        date: "2027-02-02",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147456),
      },
      {
        date: "2027-02-24",
        time: "12:30–2:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147457),
      },
      {
        date: "2027-03-25",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147462),
      },
      {
        date: "2027-04-13",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147463),
      },
      {
        date: "2027-05-05",
        time: "12:30–2:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147464),
      },
    ],
  },
  {
    name: "Intro to Wood Fabrication",
    slug: "wood-fabrication-13-18",
    shortName: "Wood Fabrication 13–18",
    ages: "Ages 13–18",
    length: "3 hours",
    price: "$45",
    capacity: 8,
    room: "Wood Shop",
    description:
      "Turn a cut list into a finished birdhouse and learn the planning that makes parts fit. Participants ages 13–18 start with woodshop safety, then read a cut list, measure and mark stock, and work through the sequence of fabrication and assembly with instructor guidance. They check dimensions and fit before joining pieces, applying geometry and spatial reasoning as separate parts become a three-dimensional structure. The three-hour class builds a workflow participants can use on future woodworking projects, from reading the plan through checking the final assembly. No experience is needed.",
    sessions: [
      {
        date: "2027-01-21",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147466),
      },
      {
        date: "2027-02-09",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147468),
      },
      {
        date: "2027-03-03",
        time: "12:30–3:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147470),
      },
      {
        date: "2027-04-01",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147476),
      },
      {
        date: "2027-04-20",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147477),
      },
      {
        date: "2027-05-02",
        time: "1:00–4:00 pm",
        registerUrl: sawyer(2147479),
      },
      {
        date: "2027-05-12",
        time: "12:30–3:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147482),
      },
    ],
  },
  {
    name: "Intro to CO₂ Laser Cutting",
    slug: "laser-cutting-13-18",
    shortName: "Laser Cutting 13–18",
    ages: "Ages 13–18",
    length: "3 hours",
    price: "$55",
    capacity: 6,
    room: "Shop",
    description:
      "Turn a digital design into an assembled object while learning how a CO₂ laser cuts and engraves flat material. Participants ages 13–18 start with the basics of laser operation, prepare and personalize a design file, and learn what to check before a job runs. With instructor guidance, they see how the laser produces the parts, then assemble them and check the fit. The project brings together digital fabrication, geometry, and design for assembly as students see how choices on screen affect the physical result. This three-hour class is designed for first-time laser users. No experience is needed.",
    sessions: [
      {
        date: "2027-01-26",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147365),
      },
      {
        date: "2027-02-17",
        time: "12:30–3:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147366),
      },
      {
        date: "2027-02-28",
        time: "1:00–4:00 pm",
        registerUrl: sawyer(2147370),
      },
      {
        date: "2027-03-11",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147374),
      },
      {
        date: "2027-04-22",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147375),
      },
      {
        date: "2027-04-28",
        time: "12:30–3:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147379),
      },
      {
        date: "2027-05-20",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147380),
      },
    ],
  },
  {
    name: "Intro to Basic Tools",
    slug: "basic-tools-8-12",
    shortName: "Basic Tools 8–12",
    ages: "Ages 8–12",
    length: "2 hours",
    price: "$45",
    capacity: 8,
    room: "Wood Shop",
    description:
      "Build a project with hand tools and learn how to choose the tool that fits the job. In this two-hour beginner class, students ages 8–12 work with tools such as screwdrivers, wrenches, and hex keys. They practice measuring and lining up parts, choose hardware that fits, and fasten pieces together with instructor guidance. Each step gives them a reason to use measurement and spatial reasoning to solve an immediate problem, from matching a tool to a fastener to checking that the parts line up. No tool experience is needed.",
    sessions: [
      {
        date: "2027-01-27",
        time: "12:30–2:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147340),
      },
      {
        date: "2027-02-18",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147346),
      },
      {
        date: "2027-03-09",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147352),
      },
      {
        date: "2027-04-07",
        time: "12:30–2:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147354),
      },
      {
        date: "2027-04-11",
        time: "1:00–3:00 pm",
        registerUrl: sawyer(2147355),
      },
      {
        date: "2027-04-29",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147358),
      },
      {
        date: "2027-05-18",
        time: "5:30–7:30 pm",
        registerUrl: sawyer(2147360),
      },
    ],
  },
  {
    name: "Intro to Basic Tools",
    slug: "basic-tools-13-18",
    shortName: "Basic Tools 13–18",
    ages: "Ages 13–18",
    length: "3 hours",
    price: "$45",
    capacity: 8,
    room: "Wood Shop",
    description:
      "Build practical assembly skills by learning how tools, measurements, and hardware work together. In this three-hour beginner class, participants ages 13–18 use screwdrivers, ratchets, wrenches, hex keys, and measuring tools as they assemble a project. They check dimensions, match tools and fasteners to the task, and learn how tightening and alignment affect how securely parts connect. They also discuss mounting options for a finished piece. The class builds a process participants can apply to future repairs and builds. No tool experience is needed.",
    sessions: [
      {
        date: "2027-01-28",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147309),
      },
      {
        date: "2027-02-07",
        time: "1:00–4:00 pm",
        registerUrl: sawyer(2147313),
      },
      {
        date: "2027-02-16",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147318),
      },
      {
        date: "2027-03-10",
        time: "12:30–3:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147319),
      },
      {
        date: "2027-04-08",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147323),
      },
      {
        date: "2027-04-27",
        time: "5:30–8:30 pm",
        registerUrl: sawyer(2147326),
      },
      {
        date: "2027-05-19",
        time: "12:30–3:30 pm",
        homeschool: true,
        registerUrl: sawyer(2147327),
      },
    ],
  },
];
