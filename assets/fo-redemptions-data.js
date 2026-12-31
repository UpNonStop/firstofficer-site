/* One row per founder trip. Drop the real entries in here later. Empty fields stay empty. */
window.FO_REDEMPTIONS = {
  earnRate: 2.0,
  photo: "img/rec/bg/16.webp",
  trips: [
    {
      kind: "flight",
      when: "",
      from: "",
      via: "",
      to: "Bali",
      airlineOrHotel: "",
      cabinOrNights: "",
      seats: 2,
      points: 120000,
      program: "",
      taxes: 100,
      taxCurrency: "USD",
      note: "",
      cashFare: 6000,
      cashBackFloor: 1200,
      awardBookingFee: 500,
      netCashKept: 5400
    },
    { kind: "flight", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" },
    { kind: "flight", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" },
    { kind: "flight", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" },
    { kind: "flight", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" },
    { kind: "flight", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" },
    { kind: "flight", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" },
    { kind: "flight", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" },
    { kind: "stay", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" },
    { kind: "stay", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" },
    { kind: "stay", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" },
    { kind: "stay", when: "", from: "", via: "", to: "", airlineOrHotel: "", cabinOrNights: "", seats: "", points: "", program: "", taxes: "", taxCurrency: "", note: "" }
  ],
  lessons: [
    { title: "Lesson still waiting.", text: "Stand-in. This card waits for the founder logbook. No lesson is written here until the real flight and stay entries are on the page." },
    { title: "Second card, still blank.", text: "Stand-in. A second lesson stays blank on purpose. The missing trips are not guessed, and no points, taxes or cash figure fills this card." },
    { title: "Third card, still blank.", text: "Stand-in. The third lesson waits with the other two. When the real entries arrive, this card can be replaced without changing this page." }
  ]
};

/* Kiss and Tell. One data file. The page reads FO_KISS and nothing else.
   sample: true marks every stamp entry. Client, brief, past, journey numbers,
   KPIs and IIWI scores on those entries are mockup samples.
   Bali keeps the booking figures. Bali has no stamp. */
window.FO_KISS = {
  earnRate: 2,
  assumedMonthlySpend: 10000,
  featured: {
    id: "bali",
    sample: true,
    destination: "Bali",
    clientType: "Roofing contractor",
    location: "Phoenix, AZ",
    brief: "Two seats to Bali. Check the cash price before anyone moves.",
    past: "Last time, the desk read their card spend and showed where the points were sitting.",
    seats: 2,
    points: 120000,
    taxes: 100,
    taxCurrency: "USD",
    cashFare: 6000,
    bookingFigures: true,
    photo: "img/rec/bg/16.webp",
    photoAlt: "Jatiluwih rice terraces in Bali at sunrise",
    photoCaption: "Jatiluwih rice terraces, Bali.",
    journey: [
      { step: "The brief", line: "Two seats to Bali. Check the cash price before anyone moves." },
      { step: "The hunt", line: "The desk looked for two seats to Bali, and checked the cash price." },
      { step: "The snatch", line: "120,000 miles and $100 USD in taxes." },
      { step: "The seat", line: "2 seats. Bali. The cash price was $6,000." }
    ],
    iiwi: {
      sample: true,
      score: 87,
      pillars: [
        { name: "Value", score: 92, tone: "value" },
        { name: "Quality", score: 84, tone: "quality" },
        { name: "Timing", score: 78, tone: "timing" },
        { name: "Certainty", score: 88, tone: "certainty" },
        { name: "Ease", score: 90, tone: "ease" }
      ]
    }
  },
  stamps: [
    {
      id: "lhr", sample: true, iata: "LHR", destination: "London",
      stamp: "img/stamps/london-stamp.png", stampWebp: "img/stamps/london-stamp.webp",
      stampAlt: "London destination stamp",
      type: "Transfer partner", program: "Virgin Atlantic", cabin: "Business", region: "Europe",
      clientType: "Dental practice", location: "Austin, TX",
      brief: "Two business seats to London. Show the cash price before we move.",
      past: "Last time, the desk matched their supply spend to the card that earned more.",
      seats: 2, points: 140000, taxes: 420, taxCurrency: "USD", cashFare: 6200,
      journey: [
        { step: "The brief", line: "Two business seats to London. Show the cash price before we move." },
        { step: "The hunt", line: "The desk looked for two business seats to London." },
        { step: "The snatch", line: "140,000 miles and $420 USD in taxes." },
        { step: "The seat", line: "2 seats. London. The cash price was $6,200." }
      ],
      iiwi: { sample: true, score: 91, pillars: [
        { name: "Value", score: 94, tone: "value" }, { name: "Quality", score: 90, tone: "quality" },
        { name: "Timing", score: 86, tone: "timing" }, { name: "Certainty", score: 92, tone: "certainty" },
        { name: "Ease", score: 88, tone: "ease" }
      ] }
    },
    {
      id: "cdg", sample: true, iata: "CDG", destination: "Paris",
      stamp: "img/stamps/paris-vertical.png", stampWebp: "img/stamps/paris-vertical.webp",
      stampAlt: "Paris destination stamp, the Zinc Rooftops",
      type: "Hotel points", program: "Hyatt", cabin: "Hotel", region: "Europe",
      clientType: "Architecture studio", location: "Seattle, WA",
      brief: "Four nights in Paris. Use the hotel points, and check the cash rate.",
      past: "Last time, the desk read a year of card spend and marked the hotel stays.",
      seats: 1, points: 60000, taxes: 0, taxCurrency: "USD", cashFare: 2400,
      journey: [
        { step: "The brief", line: "Four nights in Paris. Use the hotel points, and check the cash rate." },
        { step: "The hunt", line: "The desk checked the Paris cash rate against the hotel points." },
        { step: "The snatch", line: "60,000 points and $0 USD in taxes." },
        { step: "The seat", line: "Paris. The cash price was $2,400." }
      ],
      iiwi: { sample: true, score: 86, pillars: [
        { name: "Value", score: 88, tone: "value" }, { name: "Quality", score: 91, tone: "quality" },
        { name: "Timing", score: 80, tone: "timing" }, { name: "Certainty", score: 85, tone: "certainty" },
        { name: "Ease", score: 84, tone: "ease" }
      ] }
    },
    {
      id: "hnl", sample: true, iata: "HNL", destination: "Honolulu",
      stamp: "img/stamps/honolulu-stamp.png", stampWebp: "img/stamps/honolulu-stamp.webp",
      stampAlt: "Honolulu destination stamp",
      type: "Family economy", program: "Alaska Airlines", cabin: "Economy", region: "Pacific",
      clientType: "Family bakery", location: "San Diego, CA",
      brief: "Four economy seats to Honolulu for the school break.",
      past: "Last time, the desk showed which card should carry the flour orders.",
      seats: 4, points: 100000, taxes: 68, taxCurrency: "USD", cashFare: 3200,
      journey: [
        { step: "The brief", line: "Four economy seats to Honolulu for the school break." },
        { step: "The hunt", line: "The desk looked for four economy seats to Honolulu." },
        { step: "The snatch", line: "100,000 miles and $68 USD in taxes." },
        { step: "The seat", line: "4 seats. Honolulu. The cash price was $3,200." }
      ],
      iiwi: { sample: true, score: 74, pillars: [
        { name: "Value", score: 76, tone: "value" }, { name: "Quality", score: 70, tone: "quality" },
        { name: "Timing", score: 82, tone: "timing" }, { name: "Certainty", score: 73, tone: "certainty" },
        { name: "Ease", score: 71, tone: "ease" }
      ] }
    },
    {
      id: "lis", sample: true, iata: "LIS", destination: "Lisbon",
      stamp: "img/stamps/lisbon-stamp.png", stampWebp: "img/stamps/lisbon-stamp.webp",
      stampAlt: "Lisbon destination stamp",
      type: "Transfer partner", program: "Flying Blue", cabin: "Business", region: "Europe",
      clientType: "Civil engineering firm", location: "Denver, CO",
      brief: "Two business seats to Lisbon in the spring.",
      past: "Last time, the desk found the points sitting unused after a software renewal.",
      seats: 2, points: 120000, taxes: 310, taxCurrency: "USD", cashFare: 4100,
      journey: [
        { step: "The brief", line: "Two business seats to Lisbon in the spring." },
        { step: "The hunt", line: "The desk looked for two business seats to Lisbon." },
        { step: "The snatch", line: "120,000 miles and $310 USD in taxes." },
        { step: "The seat", line: "2 seats. Lisbon. The cash price was $4,100." }
      ],
      iiwi: { sample: true, score: 88, pillars: [
        { name: "Value", score: 90, tone: "value" }, { name: "Quality", score: 87, tone: "quality" },
        { name: "Timing", score: 84, tone: "timing" }, { name: "Certainty", score: 89, tone: "certainty" },
        { name: "Ease", score: 86, tone: "ease" }
      ] }
    },
    {
      id: "hnd", sample: true, iata: "HND", destination: "Tokyo",
      stamp: "img/stamps/tokyo-stamp.png", stampWebp: "img/stamps/tokyo-stamp.webp",
      stampAlt: "Tokyo destination stamp",
      type: "Transfer partner", program: "ANA", cabin: "Business", region: "Asia",
      clientType: "Import wholesaler", location: "Chicago, IL",
      brief: "One business seat to Tokyo for the buying trip.",
      past: "Last time, the desk split the freight bills onto the card that fit them.",
      seats: 1, points: 80000, taxes: 180, taxCurrency: "USD", cashFare: 5400,
      journey: [
        { step: "The brief", line: "One business seat to Tokyo for the buying trip." },
        { step: "The hunt", line: "The desk looked for one business seat to Tokyo." },
        { step: "The snatch", line: "80,000 miles and $180 USD in taxes." },
        { step: "The seat", line: "1 seat. Tokyo. The cash price was $5,400." }
      ],
      iiwi: { sample: true, score: 93, pillars: [
        { name: "Value", score: 96, tone: "value" }, { name: "Quality", score: 94, tone: "quality" },
        { name: "Timing", score: 88, tone: "timing" }, { name: "Certainty", score: 91, tone: "certainty" },
        { name: "Ease", score: 90, tone: "ease" }
      ] }
    },
    {
      id: "fco", sample: true, iata: "FCO", destination: "Rome",
      stamp: "img/stamps/rome-horizontal.png", stampWebp: "img/stamps/rome-horizontal.webp",
      stampAlt: "Rome destination stamp",
      type: "Hotel points", program: "Hilton", cabin: "Hotel", region: "Europe",
      clientType: "Restaurant group", location: "Nashville, TN",
      brief: "Five nights in Rome after the food fair.",
      past: "Last time, the desk moved the produce invoices onto a better earning card.",
      seats: 1, points: 80000, taxes: 40, taxCurrency: "USD", cashFare: 2100,
      journey: [
        { step: "The brief", line: "Five nights in Rome after the food fair." },
        { step: "The hunt", line: "The desk checked the Rome cash rate against the hotel points." },
        { step: "The snatch", line: "80,000 points and $40 USD in taxes." },
        { step: "The seat", line: "Rome. The cash price was $2,100." }
      ],
      iiwi: { sample: true, score: 81, pillars: [
        { name: "Value", score: 83, tone: "value" }, { name: "Quality", score: 80, tone: "quality" },
        { name: "Timing", score: 78, tone: "timing" }, { name: "Certainty", score: 82, tone: "certainty" },
        { name: "Ease", score: 79, tone: "ease" }
      ] }
    },
    {
      id: "syd", sample: true, iata: "SYD", destination: "Sydney",
      stamp: "img/stamps/sydney-stamp.png", stampWebp: "img/stamps/sydney-stamp.webp",
      stampAlt: "Sydney destination stamp",
      type: "Transfer partner", program: "American Airlines", cabin: "Business", region: "Oceania",
      clientType: "Solar installer", location: "Sacramento, CA",
      brief: "Two business seats to Sydney for the partner visit.",
      past: "Last time, the desk read the equipment spend and named the card for it.",
      seats: 2, points: 160000, taxes: 240, taxCurrency: "USD", cashFare: 7800,
      journey: [
        { step: "The brief", line: "Two business seats to Sydney for the partner visit." },
        { step: "The hunt", line: "The desk looked for two business seats to Sydney." },
        { step: "The snatch", line: "160,000 miles and $240 USD in taxes." },
        { step: "The seat", line: "2 seats. Sydney. The cash price was $7,800." }
      ],
      iiwi: { sample: true, score: 77, pillars: [
        { name: "Value", score: 80, tone: "value" }, { name: "Quality", score: 79, tone: "quality" },
        { name: "Timing", score: 72, tone: "timing" }, { name: "Certainty", score: 76, tone: "certainty" },
        { name: "Ease", score: 74, tone: "ease" }
      ] }
    },
    {
      id: "jfk", sample: true, iata: "JFK", destination: "New York",
      stamp: "img/stamps/new-york-stamp.png", stampWebp: "img/stamps/new-york-stamp.webp",
      stampAlt: "New York destination stamp",
      type: "Hotel points", program: "Hyatt", cabin: "Hotel", region: "Northeast",
      clientType: "Law firm", location: "Boston, MA",
      brief: "Three nights in New York for the client week.",
      past: "Last time, the desk showed the travel spend that was earning the least.",
      seats: 1, points: 45000, taxes: 0, taxCurrency: "USD", cashFare: 1650,
      journey: [
        { step: "The brief", line: "Three nights in New York for the client week." },
        { step: "The hunt", line: "The desk checked the New York cash rate against the hotel points." },
        { step: "The snatch", line: "45,000 points and $0 USD in taxes." },
        { step: "The seat", line: "New York. The cash price was $1,650." }
      ],
      iiwi: { sample: true, score: 64, pillars: [
        { name: "Value", score: 66, tone: "value" }, { name: "Quality", score: 70, tone: "quality" },
        { name: "Timing", score: 61, tone: "timing" }, { name: "Certainty", score: 63, tone: "certainty" },
        { name: "Ease", score: 68, tone: "ease" }
      ] }
    },
    {
      id: "sjd", sample: true, iata: "SJD", destination: "Los Cabos",
      stamp: "img/stamps/los-cabos-SJD-horizontal.png",
      stampAlt: "Los Cabos destination stamp",
      type: "Family economy", program: "Alaska Airlines", cabin: "Economy", region: "Mexico",
      clientType: "Landscaping company", location: "Tucson, AZ",
      brief: "Four economy seats to Los Cabos in July.",
      past: "Last time, the desk put the fuel spend on the card that fit it.",
      seats: 4, points: 80000, taxes: 92, taxCurrency: "USD", cashFare: 2480,
      journey: [
        { step: "The brief", line: "Four economy seats to Los Cabos in July." },
        { step: "The hunt", line: "The desk looked for four economy seats to Los Cabos." },
        { step: "The snatch", line: "80,000 miles and $92 USD in taxes." },
        { step: "The seat", line: "4 seats. Los Cabos. The cash price was $2,480." }
      ],
      iiwi: { sample: true, score: 72, pillars: [
        { name: "Value", score: 74, tone: "value" }, { name: "Quality", score: 68, tone: "quality" },
        { name: "Timing", score: 77, tone: "timing" }, { name: "Certainty", score: 71, tone: "certainty" },
        { name: "Ease", score: 70, tone: "ease" }
      ] }
    },
    {
      id: "rak", sample: true, iata: "RAK", destination: "Marrakech",
      stamp: "img/stamps/marrakech-horizontal.png", stampWebp: "img/stamps/marrakech-horizontal.webp",
      stampAlt: "Marrakech destination stamp",
      type: "Hotel points", program: "IHG", cabin: "Hotel", region: "Africa",
      clientType: "Textile studio", location: "Portland, OR",
      brief: "Six nights in Marrakech for the buying trip.",
      past: "Last time, the desk read the fabric orders and named the card for them.",
      seats: 1, points: 70000, taxes: 25, taxCurrency: "USD", cashFare: 1680,
      journey: [
        { step: "The brief", line: "Six nights in Marrakech for the buying trip." },
        { step: "The hunt", line: "The desk checked the Marrakech cash rate against the hotel points." },
        { step: "The snatch", line: "70,000 points and $25 USD in taxes." },
        { step: "The seat", line: "Marrakech. The cash price was $1,680." }
      ],
      iiwi: { sample: true, score: 84, pillars: [
        { name: "Value", score: 86, tone: "value" }, { name: "Quality", score: 85, tone: "quality" },
        { name: "Timing", score: 80, tone: "timing" }, { name: "Certainty", score: 83, tone: "certainty" },
        { name: "Ease", score: 82, tone: "ease" }
      ] }
    },
    {
      id: "eze", sample: true, iata: "EZE", destination: "Buenos Aires",
      stamp: "img/stamps/buenos-aires-horizontal.png", stampWebp: "img/stamps/buenos-aires-horizontal.webp",
      stampAlt: "Buenos Aires destination stamp",
      type: "Transfer partner", program: "Delta", cabin: "Business", region: "South America",
      clientType: "Coffee roaster", location: "Minneapolis, MN",
      brief: "Two business seats to Buenos Aires for the harvest visit.",
      past: "Last time, the desk moved the green coffee invoices to a better card.",
      seats: 2, points: 150000, taxes: 380, taxCurrency: "USD", cashFare: 2900,
      journey: [
        { step: "The brief", line: "Two business seats to Buenos Aires for the harvest visit." },
        { step: "The hunt", line: "The desk looked for two business seats to Buenos Aires." },
        { step: "The snatch", line: "150,000 miles and $380 USD in taxes." },
        { step: "The seat", line: "2 seats. Buenos Aires. The cash price was $2,900." }
      ],
      iiwi: { sample: true, score: 58, pillars: [
        { name: "Value", score: 54, tone: "value" }, { name: "Quality", score: 72, tone: "quality" },
        { name: "Timing", score: 60, tone: "timing" }, { name: "Certainty", score: 57, tone: "certainty" },
        { name: "Ease", score: 55, tone: "ease" }
      ] }
    },
    {
      id: "kef", sample: true, iata: "KEF", destination: "Reykjavik",
      stamp: "img/stamps/reykjavik-stamp.png", stampWebp: "img/stamps/reykjavik-stamp.webp",
      stampAlt: "Reykjavik destination stamp",
      type: "Transfer partner", program: "United", cabin: "Economy", region: "Europe",
      clientType: "Outdoor outfitter", location: "Boulder, CO",
      brief: "Two economy seats to Reykjavik before the season opens.",
      past: "Last time, the desk showed where the gear orders were earning.",
      seats: 2, points: 60000, taxes: 110, taxCurrency: "USD", cashFare: 1480,
      journey: [
        { step: "The brief", line: "Two economy seats to Reykjavik before the season opens." },
        { step: "The hunt", line: "The desk looked for two economy seats to Reykjavik." },
        { step: "The snatch", line: "60,000 miles and $110 USD in taxes." },
        { step: "The seat", line: "2 seats. Reykjavik. The cash price was $1,480." }
      ],
      iiwi: { sample: true, score: 79, pillars: [
        { name: "Value", score: 81, tone: "value" }, { name: "Quality", score: 74, tone: "quality" },
        { name: "Timing", score: 83, tone: "timing" }, { name: "Certainty", score: 78, tone: "certainty" },
        { name: "Ease", score: 76, tone: "ease" }
      ] }
    },
    {
      id: "cpt", sample: true, iata: "CPT", destination: "Cape Town",
      stamp: "img/stamps/cape-town-horizontal.png", stampWebp: "img/stamps/cape-town-horizontal.webp",
      stampAlt: "Cape Town destination stamp",
      type: "Transfer partner", program: "United", cabin: "Premium economy", region: "Africa",
      clientType: "Winery", location: "Walla Walla, WA",
      brief: "Two premium economy seats to Cape Town for the harvest.",
      past: "Last time, the desk read the barrel invoices and named the card.",
      seats: 2, points: 110000, taxes: 260, taxCurrency: "USD", cashFare: 3600,
      journey: [
        { step: "The brief", line: "Two premium economy seats to Cape Town for the harvest." },
        { step: "The hunt", line: "The desk looked for two premium economy seats to Cape Town." },
        { step: "The snatch", line: "110,000 miles and $260 USD in taxes." },
        { step: "The seat", line: "2 seats. Cape Town. The cash price was $3,600." }
      ],
      iiwi: { sample: true, score: 69, pillars: [
        { name: "Value", score: 71, tone: "value" }, { name: "Quality", score: 73, tone: "quality" },
        { name: "Timing", score: 64, tone: "timing" }, { name: "Certainty", score: 68, tone: "certainty" },
        { name: "Ease", score: 66, tone: "ease" }
      ] }
    }
  ]
};
