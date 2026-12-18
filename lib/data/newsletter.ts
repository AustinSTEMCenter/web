/*
 * Newsletter signup choices. Each one becomes a Givebutter contact tag, so the
 * tag text is what shows up (and gets filtered on) in Givebutter. The server
 * only accepts values from these lists, so a form post can't invent tags.
 */
export type NewsletterOption = { value: string; label: string; tag: string };

export const newsletterRoles: NewsletterOption[] = [
  // homeschool first, so homeschool parents pick it over "Parent"
  { value: "homeschool", label: "Homeschool family", tag: "Role: Homeschool" },
  { value: "parent", label: "Parent or guardian", tag: "Role: Parent" },
  { value: "educator", label: "Teacher or school staff", tag: "Role: Educator" },
  // 13+ only: COPPA limits collecting emails from kids under 13
  { value: "student", label: "Student (13+)", tag: "Role: Student" },
  { value: "industry", label: "Industry or business partner", tag: "Role: Industry" },
  { value: "community", label: "Community member", tag: "Role: Community" },
];

export const newsletterInterests: NewsletterOption[] = [
  // the tag keeps its old name so existing Givebutter contacts stay grouped
  { value: "labs", label: "Classes", tag: "Interest: Labs" },
  { value: "camps", label: "Summer camps", tag: "Interest: Camps" },
  { value: "clubs", label: "STEM clubs", tag: "Interest: Clubs" },
  { value: "field-trips", label: "Field trips", tag: "Interest: Field Trips" },
  { value: "howdy-bots", label: "Howdy Bots robotics", tag: "Interest: Howdy Bots" },
  { value: "volunteering", label: "Volunteering", tag: "Interest: Volunteering" },
  { value: "rentals", label: "Facility rentals", tag: "Interest: Rentals" },
  { value: "donating", label: "Donating or sponsoring", tag: "Interest: Donating" },
];
