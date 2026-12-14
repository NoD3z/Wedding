const base = {
  names: "Love Is Isibor",
  date: "Sunday, 2 January 2028",
  venue: "Owelli Court, Awgu, Enugu State",
  items: [
    "How it all began",
    "Hand in hand",
    "A world of our own",
    "Even in the rain",
    "Still dancing",
    "We’re engaged!",
  ].map((caption, i) => ({
    caption,
    year: ["2018", "2020", "2022", "2024", "2025", "2026"][i],
    path: "photos/photo-" + i + ".webp",
  })),
};
const homeText = {
  special: ["Invitation · heading", ""],
  ceremony: ["Invitation · ceremony", "Ịgba Nkwụ Nwanyị"],
  originA: ["First family · hometown (optional)", ""],
  originB: ["Second family · hometown (optional)", ""],
  children: ["Invitation · children", "THEIR CHILDREN"],
  groomShort: ["Carousel · first name", "Dennis"],
  brideShort: ["Carousel · second name", "Chidera"],
  motto: ["Carousel · message", "Two families, One Celebration, One Forever."],
  stampDate: ["Carousel · date", "02.01.28"],
  hashtag: ["Carousel · hashtag", "#LoveIsIsi2028"],
  familyLead: ["Invitation · opening", "THE FAMILIES OF"],
  parents: ["Invitation · parents", "Mr Charles Udeani & Mr Fredy Isibor"],
  invitation: [
    "Invitation · message",
    "cordially invite you to the\ntraditional marriage ceremony of",
  ],
  weddingNames: ["Invitation · couple", "Chidera Udeani & Dennis Isibor"],
};
const extra = {
  ...homeText,
  mapPin: [
    "Google Maps link for the venue entrance",
    "https://www.google.com/maps/search/?api=1&query=6.1811875%2C7.4645625",
  ],
  directions: [
    "Getting there",
    "We’ll share arrival directions and the meeting point here before the wedding.",
  ],
  events: [
    "Wedding day",
    "Join our families in Awgu for our traditional wedding. We’ll share the timings for the day here.",
  ],
  travel: [
    "Travel",
    "If you’re staying in Enugu City, please allow time for the journey to Awgu.",
  ],
  accommodation: [
    "Accommodation",
    "If you’re staying in Enugu for our wedding weekend, here are a few hotels to explore. Please contact your chosen hotel directly for rates and availability.",
  ],
  recommendations: [
    "Introduction",
    "Our Enugu guide includes places to eat, things to do and people to help you get ready for the wedding.",
  ],
  party: [
    "Wedding party",
    "Maid of honour\nDoris\n\nMore introductions to come.",
  ],
  dress: [
    "Dress code",
    "We’d love to see our guests in mint, olive or sage green.",
  ],
  faq: [
    "Further information",
    "Please check back here for updates as the day approaches.",
  ],
  reply: ["RSVP message", "We’d love to celebrate with you."],
  fabric: [
    "Ákwà Òtù message",
    "We’ll share fabric choices, prices and collection details here.",
  ],
  anko: ["Ankoo · fabric order link", ""],
  rsvp: ["Zola RSVP URL", ""],
};
const hotelDefaults = [
  [
    "The Andover Hotel",
    "23 Vosan Drive, adjacent to the NDLEA office, Enugu",
    "theandover.hotel",
  ],
  [
    "Hotel Oranto Enugu",
    "Plot 556, Akanu Ibiam International Airport, Emene, Enugu",
    "hotelorantoenugu",
  ],
  [
    "Ristop Luxury Hotel",
    "11 Nteje Street, New Haven, Enugu",
    "ristopluxuryhotel",
  ],
  [
    "Hotel Presidential by Amber",
    "80 Presidential Road, Independence Layout, Enugu",
    "hotelpresidentialbyamber",
  ],
  [
    "Topx Santorini Exclusive Hotel",
    "87 Nza Street, Independence Layout, Enugu",
    "topxsantoriniexclusivehotel",
  ],
].map(([name, address, instagram]) => ({ name, address, instagram }));
const airDefault =
  "If you’d prefer an Airbnb in Enugu, please contact me directly. I’d be happy to help you find a place and arrange your booking.\nWith love, Chidera";
const airContact = "+234 703 368 1006";
const pickTypes = {
  food: "Restaurants",
  fun: "Activities",
  tailors: "Tailors",
  makeup: "Makeup Artists",
  hair: "Hairstylists",
};
const artists = {
  makeup: [
    {
      name: "Isabel Makeover",
      link: "@isabelmakeover",
      note: "Bridal and event makeup in Enugu, across the South East and in Lagos. Available to travel.",
      phone: "07063685871",
      wa: "07063685871",
    },
    {
      name: "Noraniks",
      link: "@noraniks",
      note: "Bridal, event and photoshoot makeup, semi-permanent brows and lash extensions. Available to travel.",
      wa: "https://wa.me/message/GPRMJ5Z2NX4MC1",
    },
    {
      name: "Veth’s Glam",
      link: "@veths_glam",
      note: "Bridal, casual and event makeup. Send a message on Instagram to book.",
      address: "111 Goshen Estate Road, after Aston Villa, Enugu",
    },
    {
      name: "Juval Artistry",
      link: "@juval_artistry",
      note: "Bridal and luxury event makeup in Enugu. Available to travel.",
    },
    {
      name: "Sparkles Makeover",
      link: "@sparkles_makeoverr",
      note: "Studio walk-ins and home appointments in Enugu. Available to travel.",
    },
  ],
  hair: [
    {
      name: "Hair by Obi",
      link: "@hairbyobi",
      note: "Enugu hairstylist. Call or send a message on Instagram to book.",
      phone: "08160402781",
    },
  ],
};
const tailorsDefault = [
  {
    name: "Dorhann By Hannah",
    link: "@dorhann_",
    wa: "+2349160005161",
    address: "Lagos",
    note: "Custom bridal and aso ebi outfits with worldwide shipping. Enquiries via WhatsApp only.",
  },
  {
    name: "Xtravikky Styling",
    link: "@xtravikky_styling",
    wa: "08144915708",
    address: "Enugu",
    note: "Bridal, aso ebi, ready-to-wear and custom dresses with worldwide delivery.",
  },

  {
    name: "Oma Reels Apparel",
    link: "@omareels_apparel",
    wa: "https://wa.link/zxazqs",
    address: "6 Ezeani Close, New Haven, Enugu",
    note: "Bespoke bridal and evening wear with worldwide shipping.",
  },
  {
    name: "Altaé Atelier",
    link: "@altae_official",
    wa: "https://wa.me/message/MWOHPYZBEEK7A1",
    address: "Enugu",
    note: "Bridal wear, custom dresses and bespoke garments with worldwide shipping.",
  },
  {
    name: "La Divas Couture",
    link: "@ladivas.couture",
    wa: "+2349037533369",
    address: "Enugu",
    note: "Bridal styling, bespoke outfits and bulk aso ebi orders. Nationwide delivery. By appointment only.",
  },
];
const defaultRoutes = [
  [
    "United Kingdom · London Gatwick (LGW)",
    "Air Peace nonstop to Lagos or Abuja.",
    ["LOS", "ABV"],
  ],
  [
    "United Kingdom · London Heathrow (LHR)",
    "British Airways nonstop to Lagos or Abuja, Virgin Atlantic nonstop to Lagos, or Air Peace nonstop to Abuja.",
    ["LOS", "ABV"],
  ],
  [
    "United Kingdom · Manchester (MAN)",
    "Turkish Airlines via Istanbul to Lagos.",
    ["LOS"],
  ],
  [
    "United Kingdom · Glasgow (GLA)",
    "Check British Airways via London Heathrow (LHR) to Lagos or Abuja.",
    ["LOS", "ABV"],
  ],
  [
    "Italy · Rome (FCO)",
    "Check Turkish Airlines via Istanbul to Lagos.",
    ["LOS"],
  ],
  [
    "Norway · Oslo (OSL)",
    "Check KLM via Amsterdam (AMS) to Lagos, or Lufthansa via Frankfurt (FRA) to Abuja. Turkish Airlines via Istanbul to Lagos is another option.",
    ["LOS", "ABV"],
  ],
  [
    "Spain · Madrid (MAD)",
    "Check Turkish Airlines via Istanbul to Lagos.",
    ["LOS"],
  ],
  ["Germany · Frankfurt (FRA)", "Lufthansa nonstop to Abuja.", ["ABV"]],
  [
    "USA · Dallas–Fort Worth (DFW)",
    "Qatar Airways via Doha to Lagos.",
    ["LOS"],
  ],
  [
    "USA · Washington Dulles (IAD)",
    "United Airlines nonstop to Lagos.",
    ["LOS"],
  ],
  ["USA · Atlanta (ATL)", "Delta nonstop to Lagos.", ["LOS"]],
  ["South Africa · Johannesburg (JNB)", "Air Peace to Lagos.", ["LOS"]],
  [
    "Botswana · Gaborone (GBE)",
    "Air Botswana to Johannesburg, then Air Peace to Lagos.",
    ["LOS"],
  ],
  [
    "Russia · Moscow Vnukovo (VKO)",
    "Turkish Airlines via Istanbul to Lagos.",
    ["LOS"],
  ],
];
const flightText = {
  connection:
    "After landing in Lagos (LOS) or Abuja (ABV), you’ll need to take a domestic flight to Enugu (ENU).",
  arrival: "Please arrive in Enugu by 28 December 2027.",
  flightGuide:
    "Choose your departure airport below. Check flight schedules for your travel dates before booking. If you book separate tickets, allow time for immigration, baggage collection and domestic check-in.",
  flightTitle: "Flights to Enugu",
  lagos:
    "Lagos (LOS) to Akanu Ibiam International Airport, Enugu (ENU). Check Enugu Air or Air Peace for your dates.",
  abuja:
    "Abuja (ABV) to Akanu Ibiam International Airport, Enugu (ENU). Check Enugu Air for your dates.",
  enuguLink: "https://www.enuguairlines.ng/",
  peaceLink: "https://flyairpeace.com/",
};
function invitationUpdate(content) {
  if (content.ceremony === "Igba Nkwu Nwanyi") content.ceremony = homeText.ceremony[1];
  if (content.fabrics) return content;
  const fabric = () => ({
    name: "",
    description: "",
    url: content.anko || "",
    photos: [],
  });
  content.fabrics = { female: fabric(), male: fabric() };
  for (const key of [
    "ceremony",
    "parents",
    "invitation",
    "weddingNames",
    "children",
    "familyLead",
  ])
    content[key] = homeText[key][1];
  if (content.special === "Special Invitation") content.special = "";
  content.date = base.date;
  content.venue = base.venue;
  content.partyRows
    .filter((row) => row.group === "maids" && row.path)
    .slice(0, 4)
    .forEach((row, i) => {
      row.name = ["Doris", "Chidinma", "Sopuluchi", "Ornella"][i];
      if (i < 2) row.role = ["Maid of Honour", "Sister of the Bride"][i];
    });
  return content;
}
function initialContent(party) {
  return invitationUpdate(
    structuredClone({
      ...base,
      ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, v[1]])),
      ...flightText,
      airMessage: airDefault,
      airContact,
      hotels: hotelDefaults,
      picks: { food: [], fun: [], ...artists, tailors: tailorsDefault },
      routes: defaultRoutes.map(([departure, route, codes]) => ({
        departure,
        route,
        via: codes.join(","),
      })),
      partyRows: party,
      reel: [],
      inspiration: [],
      schedule: [],
      deadline: "",
      welcome: "",
      typeface: "Romance",
      music: "audio/golibe-live.mp3",
      autoplay: true,
      showMap: true,
      colors: [
        { name: "Mint", tone: "#b6dfca" },
        { name: "Olive", tone: "#7d8442" },
        { name: "Sage", tone: "#a1b49a" },
      ],
      faqs: [
        { question: "What should I wear?", answer: "{dress}" },
        {
          question: "When and where is the wedding?",
          answer: "{date}\n{venue}",
        },
        { question: "Where can I stay?", answer: "{accommodation}" },
        { question: "How do I RSVP?", answer: "{rsvp}" },
        { question: "Anything else to know?", answer: "{faq}" },
      ],
    }),
  );
}
if (typeof module !== "undefined")
  module.exports = { initialContent, pickTypes, invitationUpdate };
