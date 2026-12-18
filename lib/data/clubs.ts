/** Clubs meet after school, or during the day for homeschool students. */
export type ClubAudience = "after-school" | "homeschool";

export const audiences: Record<
  ClubAudience,
  { label: string; who: string }
> = {
  "after-school": {
    label: "After-school",
    who: "For students in school: weekday afternoons and evenings",
  },
  homeschool: {
    label: "Homeschool",
    who: "For homeschool students: daytime, during school hours",
  },
};

/** the season the clubs page is showing, in its handwritten heading */
export const CLUB_SEASON = "spring 2027";

/** One group of a club: the same day, time, and students all season. */
export type ClubMeeting = {
  audience: ClubAudience;
  ages: string;
  /** usual meeting day, 0 = Sunday — dates on another day get flagged */
  weekday: number;
  day: string;
  time: string;
  room: string;
  capacity: number;
  price: string;
  /** after the price, e.g. "for the semester" */
  priceNote?: string;
  /** this group's own write-up; the club's description stands in when unset */
  description?: string;
  /** registration page for this group */
  registerUrl?: string;
  /** "YYYY-MM-DD", Austin local time */
  dates: string[];
};

export type Club = {
  name: string;
  slug: string;
  /** square club poster */
  image: string;
  description: string;
  /** tools and topics, shown as tags under the description */
  tools: string[];
  meetings: ClubMeeting[];
};

/** a club group's registration page in Sawyer, by its activity-set id */
const sawyer = (id: number) =>
  `https://www.hisawyer.com/austin-stem-center/schedules/activity-set/${id}`;

// Fall 2026 (October – December): drop-in sessions, registered on Givebutter.
const fall = {
  capacity: 8,
  price: "$50",
  priceNote: "per session, or 4 for $150",
};

// Spring 2027 (January – May): one semester-long group, registered on Sawyer.
const spring = {
  capacity: 10,
  price: "$400",
  priceNote: "for the semester, or 5 payments of $80",
};

// Club tracks — short descriptions, write-ups, and spring meetings from the
// Spring 2027 programming calendar.
export const clubs: Club[] = [
  {
    name: "Design & Build",
    slug: "design-and-build",
    image: "/images/clubs/design-and-build.png",
    description:
      "Take an idea from sketch to prototype using 3D printing, laser cutting, and other makerspace tools.",
    tools: ["3D printing", "laser cutting", "makerspace tools"],
    meetings: [
      {
        ...fall,
        audience: "after-school",
        ages: "Ages 10–13",
        weekday: 1,
        day: "Mondays",
        time: "4:30–6:30 pm",
        room: "Makerspace",
        registerUrl: "https://givebutter.com/design-and-build",
        dates: [
          "2026-10-19",
          "2026-10-26",
          "2026-11-02",
          "2026-11-09",
          "2026-11-16",
          "2026-11-30",
          "2026-12-07",
          "2026-12-14",
        ],
      },
      {
        ...fall,
        audience: "homeschool",
        ages: "Ages 10–13",
        weekday: 3,
        day: "Wednesdays",
        time: "1:00–3:00 pm",
        room: "Electronics Lab",
        registerUrl: "https://givebutter.com/design-and-build",
        dates: [
          "2026-10-21",
          "2026-10-28",
          "2026-11-04",
          "2026-11-18",
          "2026-12-02",
          "2026-12-09",
          "2026-12-16",
        ],
      },
      {
        ...spring,
        audience: "after-school",
        ages: "Ages 10–13",
        weekday: 1,
        day: "Mondays",
        time: "5:30–7:30 pm",
        room: "Makerspace",
        description:
          "Take an idea from sketch to prototype using 3D printing, laser cutting, and other makerspace tools. In this semester-long after-school club, students bring their own interests in art, design, engineering, or making and build skills from wherever they’re starting. With Adrian’s guidance, they’ll learn to turn ideas into designs they can fabricate, assemble parts, and improve what they make based on how it works. Together, the group will identify a community need and design an interactive project in response. Students practice digital fabrication, problem-solving, and teamwork as they move from a first idea to a build designed to benefit others.",
        registerUrl: sawyer(2146870),
        dates: [
          "2027-01-11",
          "2027-01-25",
          "2027-02-01",
          "2027-02-08",
          "2027-02-22",
          "2027-03-01",
          "2027-03-08",
          "2027-03-22",
          "2027-03-29",
          "2027-04-05",
          "2027-04-12",
          "2027-04-19",
          "2027-04-26",
          "2027-05-03",
          "2027-05-10",
          "2027-05-17",
        ],
      },
    ],
  },
  {
    name: "Spark & Motion",
    slug: "spark-and-motion",
    image: "/images/clubs/spark-and-motion.png",
    description:
      "Use circuits, sensors, motors, and code to create interactive experiences that move, light up, and respond to people.",
    tools: ["circuits", "sensors", "motors", "coding"],
    meetings: [
      {
        ...fall,
        audience: "after-school",
        ages: "Ages 13–15",
        weekday: 4,
        day: "Thursdays",
        time: "5:30–7:30 pm",
        room: "Electronics Lab",
        registerUrl: "https://givebutter.com/spark-and-motion",
        dates: [
          "2026-10-22",
          "2026-10-29",
          "2026-11-05",
          "2026-11-12",
          "2026-11-19",
          "2026-12-03",
          "2026-12-10",
          "2026-12-17",
        ],
      },
      {
        ...fall,
        audience: "homeschool",
        ages: "Ages 13–15",
        weekday: 2,
        day: "Tuesdays",
        time: "9:30–11:30 am",
        room: "Electronics Lab",
        registerUrl: "https://givebutter.com/spark-and-motion",
        dates: [
          "2026-10-20",
          "2026-10-27",
          "2026-11-03",
          "2026-11-18", // Wednesday — Tuesday the 17th is a field trip
          "2026-12-01",
          "2026-12-08",
          "2026-12-15",
        ],
      },
      {
        ...spring,
        audience: "homeschool",
        ages: "Ages 13–15",
        weekday: 1,
        day: "Mondays",
        time: "10:00 am–12:00 pm",
        room: "Electronics Lab",
        description:
          "Build interactive projects that move, light up, and respond to people. In this January–May homeschool club, students explore circuits, sensors, motors, and coding with Meason. Each student starts at their own skill level and brings their interests to the group, from art and design to coding and figuring out how things move. Over the semester, the group identifies a real need in the community and designs a shared project that addresses it. Students practice building circuits, programming sensors and motors, and troubleshooting their prototypes. They’ll test what they build, use what they learn to improve it, and see how their ideas and skills can benefit others.",
        registerUrl: sawyer(2146892),
        dates: [
          "2027-01-11",
          "2027-01-25",
          "2027-02-01",
          "2027-02-08",
          "2027-02-22",
          "2027-03-01",
          "2027-03-08",
          "2027-03-22",
          "2027-03-29",
          "2027-04-05",
          "2027-04-12",
          "2027-04-19",
          "2027-04-26",
          "2027-05-03",
          "2027-05-10",
          "2027-05-17",
        ],
      },
      {
        ...spring,
        audience: "after-school",
        ages: "Ages 13–15",
        weekday: 3,
        day: "Wednesdays",
        time: "4:30–6:30 pm",
        room: "Electronics Lab",
        description:
          "Use circuits, sensors, motors, and code to create interactive experiences that move, light up, and respond to people. In this semester-long after-school club, students build on what already interests them, whether that’s art, design, coding, or figuring out how things move. With Meason’s guidance, they’ll start at their own skill level, try out ideas, and learn to troubleshoot when a circuit or a piece of code doesn’t behave as expected. The group will choose a real community need and develop one shared project in response. Along the way, students will prototype, test, and improve their work while learning to combine different skills and ideas into something that can benefit others.",
        registerUrl: sawyer(2146878),
        dates: [
          "2027-01-13",
          "2027-01-20",
          "2027-01-27",
          "2027-02-03",
          "2027-02-10",
          "2027-02-17",
          "2027-02-24",
          "2027-03-03",
          "2027-03-10",
          "2027-03-24",
          "2027-03-31",
          "2027-04-07",
          "2027-04-14",
          "2027-04-21",
          "2027-04-28",
          "2027-05-05",
          "2027-05-12",
          "2027-05-19",
        ],
      },
    ],
  },
];
