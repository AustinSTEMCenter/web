export type PricingRow = {
  option: string;
  duration?: string;
  price: string;
  description: string;
  /** most students in one group, where the option has a limit */
  capacity?: number;
};

export type Program = {
  title: string;
  slug: string;
  href: string;
  image: string;
  imageAlt: string;
  teaser: string;
  about: string[];
  experienceHeading: string;
  experience: string[];
  why?: string;
  inquiry?: string;
  pricing?: { heading: string; rows: PricingRow[] };
  /** the price on program cards, when "from" the first pricing row reads wrong */
  cardPrice?: string;
};

// same order as the programs nav tabs
export const programs: Program[] = [
  {
    title: "Classes",
    slug: "classes",
    href: "/programs/classes",
    image: "/images/facilities/machine-shop.jpg",
    imageAlt: "Students and a mentor at the CNC mill in the machine shop",
    teaser:
      "Hands-on beginner classes in welding, 3D printing, wood fabrication, laser cutting, and tool use.",
    about: [
      "Classes at the Austin STEM Center are hands-on introductions to one tool or technique at a time. Students work with real equipment in our shops and makerspace, build a project from start to finish, and leave with skills they can keep building on. No experience is needed.",
      "Most classes come in two versions: two hours for ages 8–12 and three hours for ages 13–18. Classes meet on weekday evenings and Sunday afternoons, with daytime classes for homeschool students on Wednesdays, and they're kept small so everyone gets hands-on time.",
    ],
    experienceHeading: "What students experience",
    experience: [
      "Small-group instruction from ASC staff",
      "Hands-on time with real tools in our shops and makerspace",
      "A project of their own, built from start to finish",
      "Skills that carry into clubs, camps, and projects of their own",
    ],
    pricing: {
      heading: "Pricing",
      rows: [
        {
          option: "Ages 8–12",
          duration: "2 hours",
          price: "$45 / class",
          description: "A beginner class for younger students.",
        },
      ],
    },
  },
  {
    title: "STEM Clubs",
    slug: "after-school-clubs",
    href: "/programs/after-school-clubs",
    image: "/images/camps/build-a-synth-3.jpg",
    imageAlt: "An instructor helping students assemble synthesizer kits",
    teaser:
      "Semester-long STEM clubs that design and build a shared project for the community, after school or during the day for homeschoolers.",
    about: [
      "Our STEM clubs give students a regular place to build, tinker, and explore. Students start at their own skill level and bring their own interests, from art and design to coding and figuring out how things move, with guidance from ASC staff in our makerspace and electronics lab.",
      "Clubs run for the whole semester and meet once a week, after school or during the day for homeschool students. Over the semester, each group identifies a real need in the community and designs a shared project that addresses it.",
    ],
    experienceHeading: "What club members experience",
    experience: [
      "Building circuits, programming sensors and motors, and digital fabrication",
      "Starting at their own skill level and building on their own interests",
      "Prototyping, testing, improving, and troubleshooting what they make",
      "A shared project designed to benefit the community",
    ],
    inquiry: "Interested in joining a STEM club?",
    cardPrice: "$400 / semester",
    pricing: {
      heading: "Pricing",
      rows: [
        {
          option: "Spring semester",
          price: "$400",
          description: "Every meeting of one club group, January through May.",
        },
        {
          option: "Payment plan",
          price: "5 × $80",
          description: "The same semester, split into five payments.",
        },
      ],
    },
  },
  {
    title: "Field Trips",
    slug: "field-trips",
    href: "/programs/field-trips",
    image: "/images/camps/race-lab-1.jpg",
    imageAlt:
      "Students working on laptops around a table during a Race Lab session",
    teaser:
      "Hands-on STEM experiences that connect classroom learning to real-world tools, careers, and problem-solving.",
    about: [
      "Go behind the scenes at Austin STEM Center on a hands-on tour of the makerspace, electronics lab, shop, and robotics field. Along the way, students are introduced to calipers, a tool with sliding jaws that engineers use to measure things like the thickness of a sheet or the diameter of a wheel. Students get an up-close, interactive look at the machines used to make the parts, then assemble a set of calipers themselves.",
      "The build shows why precise measurements matter when parts need to fit together and gives students a firsthand look at what they can design, build, and test at the center. The two-hour Standard Field Trip includes the caliper activity. Groups can extend their visit to four hours by adding a two-hour class, Laser Harp or Mechatronic Whale, for more hands-on time in the electronics lab and makerspace.",
      "Field trips run Tuesdays and Thursdays for students ages 8–18, in a morning slot starting at 9:00 or an afternoon slot ending at 3:00. Larger groups can split across both slots on the same day.",
    ],
    experienceHeading: "What students experience",
    experience: [
      "A guided tour of the makerspace, electronics lab, shop, and robotics field",
      "A set of calipers to assemble, and a first lesson in precise measurement",
      "Safe interaction with industry tools and machines",
      "Exposure to careers in STEM, skilled trades, and technical fields",
      "Learning that emphasizes curiosity, problem-solving, and how things are made",
    ],
    why: "ASC offers access to tools and environments students rarely see in traditional classrooms. Our field trips are built around real equipment, real processes, and real-world relevance, helping students connect learning to future opportunities.",
    inquiry: "Interested in scheduling an experience with ASC?",
    pricing: {
      heading: "Experiences & pricing",
      rows: [
        {
          option: "Standard Field Trip",
          duration: "2 hours",
          price: "$10 / student",
          description:
            "A hands-on tour of the shops and labs, with the caliper-building activity. Up to 60 students per slot.",
          capacity: 60,
        },
        {
          option: "Field Trip + Laser Harp",
          duration: "4 hours",
          price: "$35 / student",
          description:
            "The Standard Field Trip plus a two-hour class in the electronics lab, exploring how light and electronics can make music. Up to 12 students.",
          capacity: 12,
        },
        {
          option: "Field Trip + Mechatronic Whale",
          duration: "4 hours",
          price: "$35 / student",
          description:
            "The Standard Field Trip plus a two-hour class exploring how electronics and mechanical parts work together to create motion. Up to 24 students.",
          capacity: 24,
        },
      ],
    },
  },
  {
    title: "Summer Camps",
    slug: "summer-camps",
    href: "/programs/summer-camps",
    image: "/images/camps/fort-minecrafters-1.jpg",
    imageAlt: "Campers building a life-size fort out of cardboard boxes",
    teaser:
      "Hands-on camps where creativity, STEM, fun, and real-world skills come together.",
    about: [
      "ASC summer camps are multi-day experiences that give students the time and space to explore, build, and create. Camps are designed around hands-on projects, collaboration, and experimentation, giving campers the chance to work with real tools and real materials.",
      "Camps are available for a range of age groups and interests, with programming rooted in STEM, design, and making.",
    ],
    experienceHeading: "What campers experience",
    experience: [
      "Project-based learning using real tools and materials",
      "Exposure to engineering, fabrication, design, and technology",
      "Opportunities to test ideas, iterate, and learn through doing",
      "A supportive environment that values curiosity and creativity",
    ],
  },
  {
    title: "Howdy Bots",
    slug: "howdy-bots",
    href: "/programs/howdy-bots",
    image: "/images/facilities/first-arena.jpg",
    imageAlt:
      "Howdy Bots team members driving their competition robot in the FIRST arena",
    teaser:
      "Our FIRST Robotics Competition team, providing students ages 13–18 with hands-on engineering and business experience.",
    about: [
      "We are a co-ed community robotics team comprised of 13 to 18-year-olds from Austin, TX that participates in FRC (FIRST Robotics Competition).",
      "We have a passion for STEM education, and we love sharing it with everyone we can in our community. Our mentors are professional engineers, business leaders, and Howdy Bot alumni.",
    ],
    experienceHeading: "What team members experience",
    experience: [
      "Competing as FRC Team 6377 in the FIRST Robotics Competition",
      "Hands-on engineering and business experience",
      "Mentorship from professional engineers, business leaders, and Howdy Bot alumni",
      "A team open to students who are homeschooled, non-traditionally enrolled, or attend schools without a team",
    ],
  },
];

/** the price a program card shows: its own, or "from" its first pricing row */
export const cardPrice = (p: Program) =>
  p.cardPrice ?? (p.pricing && `from ${p.pricing.rows[0].price}`);

export const getProgram = (slug: string) =>
  programs.find((p) => p.slug === slug);
