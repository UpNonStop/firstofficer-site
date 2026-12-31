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
   sample: true marks every stamp entry. Client, brief, past, date, journey,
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
      id: "lhr", sample: true, iata: "LHR", destination: "London", date: "12 Mar 2026",
      stampHorizontal: "img/stamps/london-LHR-horizontal.png", stampHorizontalWebp: "img/stamps/london-LHR-horizontal.webp",
      stampVertical: "img/stamps/london-LHR-vertical.png", stampVerticalWebp: "img/stamps/london-LHR-vertical.webp",
      stampAlt: "London destination stamp",
      type: "Transfer-partner business", program: "Virgin Atlantic", cabin: "Business", region: "Europe",
      clientType: "Dental practice", location: "Austin, TX",
      line: "An Austin dental practice wanted London business,",
      twist: "and the desk held both Virgin seats.",
      brief: "Two business seats to London. Show the cash price before we move.",
      ask: "Two business seats to London.",
      reply: "The desk held both Virgin seats.",
      past: "Last time, the desk matched their supply spend to the card that earned more.",
      seats: 2, points: 190000, taxes: 680, taxCurrency: "USD", cashFare: 12400,
      journey: [
        { step: "The brief", line: "Two business seats to London. Show the cash price before we move." },
        { step: "The hunt", line: "The desk moved points to Virgin Atlantic and held two Upper Class seats." },
        { step: "The snatch", line: "190,000 miles and $680 USD in taxes, for the round trip." },
        { step: "The seat", line: "2 seats. London. The cash price was $12,400." }
      ],
      iiwi: { sample: true, score: 91, pillars: [
        { name: "Value", score: 94, tone: "value" }, { name: "Quality", score: 90, tone: "quality" },
        { name: "Timing", score: 86, tone: "timing" }, { name: "Certainty", score: 92, tone: "certainty" },
        { name: "Ease", score: 88, tone: "ease" }
      ] }
    },
    {
      id: "hnl", sample: true, iata: "HNL", destination: "Honolulu", date: "4 Apr 2026",
      stampHorizontal: "img/stamps/honolulu-HNL-horizontal.png", stampHorizontalWebp: "img/stamps/honolulu-HNL-horizontal.webp",
      stampVertical: "img/stamps/honolulu-HNL-vertical.png", stampVerticalWebp: "img/stamps/honolulu-HNL-vertical.webp",
      stampAlt: "Honolulu destination stamp",
      type: "Family economy sweet spot", program: "Alaska Airlines", cabin: "Economy", region: "Pacific",
      clientType: "Family bakery", location: "San Diego, CA",
      line: "A San Diego bakery needed four Honolulu seats,",
      twist: "and the desk booked the Alaska savers.",
      brief: "Four economy seats to Honolulu for the school break.",
      ask: "Four economy seats to Honolulu.",
      reply: "The desk booked the Alaska savers.",
      past: "Last time, the desk showed which card should carry the flour orders.",
      seats: 4, points: 90000, taxes: 180, taxCurrency: "USD", cashFare: 3200,
      journey: [
        { step: "The brief", line: "Four economy seats to Honolulu for the school break." },
        { step: "The hunt", line: "The desk priced the Alaska saver seats against the cash fare for four." },
        { step: "The snatch", line: "90,000 miles and $180 USD in taxes, round trip for four." },
        { step: "The seat", line: "4 seats. Honolulu. The cash price was $3,200." }
      ],
      iiwi: { sample: true, score: 78, pillars: [
        { name: "Value", score: 80, tone: "value" }, { name: "Quality", score: 72, tone: "quality" },
        { name: "Timing", score: 84, tone: "timing" }, { name: "Certainty", score: 77, tone: "certainty" },
        { name: "Ease", score: 79, tone: "ease" }
      ] }
    },
    {
      id: "cdg", sample: true, iata: "CDG", destination: "Paris", date: "18 May 2026",
      stampHorizontal: "img/stamps/paris-CDG-horizontal.png", stampHorizontalWebp: "img/stamps/paris-CDG-horizontal.webp",
      stampVertical: "img/stamps/paris-CDG-vertical.png", stampVerticalWebp: "img/stamps/paris-CDG-vertical.webp",
      stampAlt: "Paris destination stamp, the Zinc Rooftops",
      type: "Hotel points stay", program: "Hyatt", cabin: "Hotel", region: "Europe",
      clientType: "Architecture studio", location: "Seattle, WA",
      line: "A Seattle studio wanted four Paris nights,",
      twist: "and the desk used the Hyatt points.",
      brief: "Four nights in Paris. Use the hotel points, and check the cash rate.",
      ask: "Four nights in Paris.",
      reply: "The desk used the Hyatt points.",
      past: "Last time, the desk read a year of card spend and marked the hotel stays.",
      seats: 1, points: 60000, taxes: 0, taxCurrency: "USD", cashFare: 2400,
      journey: [
        { step: "The brief", line: "Four nights in Paris. Use the hotel points, and check the cash rate." },
        { step: "The hunt", line: "The desk checked the Paris cash rate against the Hyatt award for four nights." },
        { step: "The snatch", line: "60,000 points and $0 USD in taxes." },
        { step: "The seat", line: "Paris. Four nights. The cash price was $2,400." }
      ],
      iiwi: { sample: true, score: 86, pillars: [
        { name: "Value", score: 88, tone: "value" }, { name: "Quality", score: 91, tone: "quality" },
        { name: "Timing", score: 80, tone: "timing" }, { name: "Certainty", score: 85, tone: "certainty" },
        { name: "Ease", score: 84, tone: "ease" }
      ] }
    },
    {
      id: "hnd", sample: true, iata: "HND", destination: "Tokyo", date: "9 Feb 2026",
      stampHorizontal: "img/stamps/tokyo-HND-horizontal.png", stampHorizontalWebp: "img/stamps/tokyo-HND-horizontal.webp",
      stampVertical: "img/stamps/tokyo-HND-vertical.png", stampVerticalWebp: "img/stamps/tokyo-HND-vertical.webp",
      stampAlt: "Tokyo destination stamp",
      type: "First class splurge", program: "ANA", cabin: "First", region: "Asia",
      clientType: "Import wholesaler", location: "Chicago, IL",
      line: "A Chicago importer asked for Tokyo first class,",
      twist: "and the desk found the ANA seat.",
      brief: "One first class seat to Tokyo for the buying trip.",
      ask: "One first class seat to Tokyo.",
      reply: "The desk found the ANA seat.",
      past: "Last time, the desk split the freight bills onto the card that fit them.",
      seats: 1, points: 120000, taxes: 280, taxCurrency: "USD", cashFare: 11800,
      journey: [
        { step: "The brief", line: "One first class seat to Tokyo for the buying trip." },
        { step: "The hunt", line: "The desk found one ANA first seat and checked the cash fare beside it." },
        { step: "The snatch", line: "120,000 miles and $280 USD in taxes, one way." },
        { step: "The seat", line: "1 seat. Tokyo. The cash price was $11,800." }
      ],
      iiwi: { sample: true, score: 94, pillars: [
        { name: "Value", score: 96, tone: "value" }, { name: "Quality", score: 97, tone: "quality" },
        { name: "Timing", score: 88, tone: "timing" }, { name: "Certainty", score: 93, tone: "certainty" },
        { name: "Ease", score: 90, tone: "ease" }
      ] }
    },
    {
      id: "lis", sample: true, iata: "LIS", destination: "Lisbon", date: "21 Jan 2026",
      stampHorizontal: "img/stamps/lisbon-LIS-horizontal.png", stampHorizontalWebp: "img/stamps/lisbon-LIS-horizontal.webp",
      stampVertical: "img/stamps/lisbon-LIS-vertical.png", stampVerticalWebp: "img/stamps/lisbon-LIS-vertical.webp",
      stampAlt: "Lisbon destination stamp",
      type: "Off-peak award", program: "Flying Blue", cabin: "Business", region: "Europe",
      clientType: "Civil engineering firm", location: "Denver, CO",
      line: "A Denver engineering firm waited on Lisbon,",
      twist: "and the desk booked the off-peak award.",
      brief: "Two business seats to Lisbon on the off-peak dates.",
      ask: "Two business seats to Lisbon.",
      reply: "The desk booked the off-peak award.",
      past: "Last time, the desk found the points sitting unused after a software renewal.",
      seats: 2, points: 100000, taxes: 420, taxCurrency: "USD", cashFare: 5600,
      journey: [
        { step: "The brief", line: "Two business seats to Lisbon on the off-peak dates." },
        { step: "The hunt", line: "The desk waited for the Flying Blue off-peak business award." },
        { step: "The snatch", line: "100,000 miles and $420 USD in taxes, for two seats." },
        { step: "The seat", line: "2 seats. Lisbon. The cash price was $5,600." }
      ],
      iiwi: { sample: true, score: 88, pillars: [
        { name: "Value", score: 91, tone: "value" }, { name: "Quality", score: 86, tone: "quality" },
        { name: "Timing", score: 89, tone: "timing" }, { name: "Certainty", score: 87, tone: "certainty" },
        { name: "Ease", score: 85, tone: "ease" }
      ] }
    },
    {
      id: "kef", sample: true, iata: "KEF", destination: "Reykjavik", date: "3 Jun 2026",
      stampHorizontal: "img/stamps/reykjavik-KEF-horizontal.png", stampHorizontalWebp: "img/stamps/reykjavik-KEF-horizontal.webp",
      stampVertical: "img/stamps/reykjavik-KEF-vertical.png", stampVerticalWebp: "img/stamps/reykjavik-KEF-vertical.webp",
      stampAlt: "Reykjavik destination stamp",
      type: "Positioning flight + award", program: "United", cabin: "Economy", region: "Europe",
      clientType: "Outdoor outfitter", location: "Boulder, CO",
      line: "A Boulder outfitter accepted another gateway,",
      twist: "and the desk paired the United award.",
      brief: "Two economy seats to Reykjavik, even if the award starts in another city.",
      ask: "Two economy seats to Reykjavik.",
      reply: "The desk paired the United award.",
      past: "Last time, the desk showed where the gear orders were earning.",
      seats: 2, points: 60000, taxes: 140, taxCurrency: "USD", cashFare: 1680,
      positioningFare: 186,
      journey: [
        { step: "The brief", line: "Two economy seats to Reykjavik, even if the award starts in another city." },
        { step: "The hunt", line: "The desk found the award from a gateway city, plus a short positioning flight." },
        { step: "The snatch", line: "60,000 miles and $140 USD in taxes. The positioning flight was $186." },
        { step: "The seat", line: "2 seats. Reykjavik. The cash price was $1,680." }
      ],
      iiwi: { sample: true, score: 76, pillars: [
        { name: "Value", score: 79, tone: "value" }, { name: "Quality", score: 72, tone: "quality" },
        { name: "Timing", score: 81, tone: "timing" }, { name: "Certainty", score: 74, tone: "certainty" },
        { name: "Ease", score: 70, tone: "ease" }
      ] }
    },
    {
      id: "rak", sample: true, iata: "RAK", destination: "Marrakech", date: "11 Jul 2026",
      stampHorizontal: "img/stamps/marrakech-RAK-horizontal.png", stampHorizontalWebp: "img/stamps/marrakech-RAK-horizontal.webp",
      stampVertical: "img/stamps/marrakech-RAK-vertical.png", stampVerticalWebp: "img/stamps/marrakech-RAK-vertical.webp",
      stampAlt: "Marrakech destination stamp",
      type: "Companion fare", program: "United", cabin: "Economy", region: "Africa",
      clientType: "Landscaping company", location: "Atlanta, GA",
      line: "An Atlanta landscaper wanted Marrakech on a companion fare,",
      twist: "and the desk booked United.",
      brief: "Two economy seats to Marrakech, with the companion fare on the second seat.",
      ask: "Two economy seats to Marrakech.",
      reply: "The desk booked United.",
      past: "Last time, the desk put the fuel spend on the card that fit it.",
      seats: 2, points: 80000, taxes: 214, taxCurrency: "USD", cashFare: 3180,
      journey: [
        { step: "The brief", line: "Two economy seats to Marrakech, with the companion fare on the second seat." },
        { step: "The hunt", line: "The desk booked the United award and used the companion fare for the second seat." },
        { step: "The snatch", line: "80,000 miles and $214 USD in taxes, for two seats." },
        { step: "The seat", line: "2 seats. Marrakech. The cash price was $3,180." }
      ],
      iiwi: { sample: true, score: 75, pillars: [
        { name: "Value", score: 77, tone: "value" }, { name: "Quality", score: 70, tone: "quality" },
        { name: "Timing", score: 76, tone: "timing" }, { name: "Certainty", score: 74, tone: "certainty" },
        { name: "Ease", score: 73, tone: "ease" }
      ] }
    },
    {
      id: "jfk", sample: true, iata: "JFK", destination: "New York", date: "16 Sep 2026",
      stampHorizontal: "img/stamps/new-york-JFK-horizontal.png", stampHorizontalWebp: "img/stamps/new-york-JFK-horizontal.webp",
      stampVertical: "img/stamps/new-york-JFK-vertical.png", stampVerticalWebp: "img/stamps/new-york-JFK-vertical.webp",
      stampAlt: "New York destination stamp",
      type: "Points + cash", program: "Hyatt", cabin: "Hotel", region: "Northeast",
      clientType: "Law firm", location: "Boston, MA",
      line: "A Boston law firm wanted three New York nights,",
      twist: "and the desk used points and cash.",
      brief: "Three nights in New York. Use points and cash together if the rate holds.",
      ask: "Three nights in New York.",
      reply: "The desk used points and cash.",
      past: "Last time, the desk showed the travel spend that was earning the least.",
      seats: 1, points: 24000, taxes: 360, taxCurrency: "USD", cashFare: 1650,
      oopLabel: "Cash portion, share of cash",
      journey: [
        { step: "The brief", line: "Three nights in New York. Use points and cash together if the rate holds." },
        { step: "The hunt", line: "The desk compared the full award with the Hyatt points and cash rate." },
        { step: "The snatch", line: "24,000 points and $360 USD in cash." },
        { step: "The seat", line: "New York. Three nights. The cash price was $1,650." }
      ],
      iiwi: { sample: true, score: 71, pillars: [
        { name: "Value", score: 73, tone: "value" }, { name: "Quality", score: 76, tone: "quality" },
        { name: "Timing", score: 68, tone: "timing" }, { name: "Certainty", score: 70, tone: "certainty" },
        { name: "Ease", score: 72, tone: "ease" }
      ] }
    },
    {
      id: "syd", sample: true, iata: "SYD", destination: "Sydney", date: "8 Oct 2026",
      stampHorizontal: "img/stamps/sydney-SYD-horizontal.png", stampHorizontalWebp: "img/stamps/sydney-SYD-horizontal.webp",
      stampVertical: "img/stamps/sydney-SYD-vertical.png", stampVerticalWebp: "img/stamps/sydney-SYD-vertical.webp",
      stampAlt: "Sydney destination stamp",
      type: "Stopover", program: "American Airlines", cabin: "Business", region: "Oceania",
      clientType: "Solar installer", location: "Sacramento, CA",
      line: "A Sacramento installer wanted Sydney with a stopover,",
      twist: "and the desk held that award.",
      brief: "Two business seats to Sydney, with a stopover on the way.",
      ask: "Two business seats to Sydney.",
      reply: "The desk held that award.",
      past: "Last time, the desk read the equipment spend and named the card for it.",
      seats: 2, points: 180000, taxes: 310, taxCurrency: "USD", cashFare: 9200,
      journey: [
        { step: "The brief", line: "Two business seats to Sydney, with a stopover on the way." },
        { step: "The hunt", line: "The desk held a partner award that allowed the stopover before Sydney." },
        { step: "The snatch", line: "180,000 miles and $310 USD in taxes, for two seats." },
        { step: "The seat", line: "2 seats. Sydney. The cash price was $9,200." }
      ],
      iiwi: { sample: true, score: 82, pillars: [
        { name: "Value", score: 84, tone: "value" }, { name: "Quality", score: 83, tone: "quality" },
        { name: "Timing", score: 78, tone: "timing" }, { name: "Certainty", score: 81, tone: "certainty" },
        { name: "Ease", score: 80, tone: "ease" }
      ] }
    },
    {
      id: "cpt", sample: true, iata: "CPT", destination: "Cape Town", date: "2 Nov 2026",
      stampHorizontal: "img/stamps/cape-town-CPT-horizontal.png", stampHorizontalWebp: "img/stamps/cape-town-CPT-horizontal.webp",
      stampVertical: "img/stamps/cape-town-CPT-vertical.png", stampVerticalWebp: "img/stamps/cape-town-CPT-vertical.webp",
      stampAlt: "Cape Town destination stamp",
      type: "Premium economy long-haul", program: "United", cabin: "Premium economy", region: "Africa",
      clientType: "Winery", location: "Walla Walla, WA",
      line: "A Walla Walla winery wanted Cape Town premium economy,",
      twist: "and the desk booked both seats.",
      brief: "Two premium economy seats to Cape Town for the harvest.",
      ask: "Two premium seats to Cape Town.",
      reply: "The desk booked both seats.",
      past: "Last time, the desk read the barrel invoices and named the card.",
      seats: 2, points: 140000, taxes: 340, taxCurrency: "USD", cashFare: 4800,
      journey: [
        { step: "The brief", line: "Two premium economy seats to Cape Town for the harvest." },
        { step: "The hunt", line: "The desk looked for two premium economy seats on the long haul." },
        { step: "The snatch", line: "140,000 miles and $340 USD in taxes, for two seats." },
        { step: "The seat", line: "2 seats. Cape Town. The cash price was $4,800." }
      ],
      iiwi: { sample: true, score: 69, pillars: [
        { name: "Value", score: 71, tone: "value" }, { name: "Quality", score: 73, tone: "quality" },
        { name: "Timing", score: 64, tone: "timing" }, { name: "Certainty", score: 68, tone: "certainty" },
        { name: "Ease", score: 66, tone: "ease" }
      ] }
    },
    {
      id: "fco", sample: true, iata: "FCO", destination: "Rome", date: "27 Apr 2026",
      stampHorizontal: "img/stamps/rome-FCO-horizontal.png", stampHorizontalWebp: "img/stamps/rome-FCO-horizontal.webp",
      stampVertical: "img/stamps/rome-FCO-vertical.png", stampVerticalWebp: "img/stamps/rome-FCO-vertical.webp",
      stampAlt: "Rome destination stamp",
      type: "Saver award in the shoulder season", program: "ITA Airways", cabin: "Economy", region: "Europe",
      clientType: "Print shop", location: "Philadelphia, PA",
      line: "A Philadelphia print shop wanted Rome in shoulder season,",
      twist: "and the desk booked the saver.",
      brief: "Two economy seats to Rome in the shoulder season.",
      ask: "Two economy seats to Rome.",
      reply: "The desk booked the saver.",
      past: "Last time, the desk read the paper invoices and named the card that fit them.",
      seats: 2, points: 70000, taxes: 186, taxCurrency: "USD", cashFare: 2480,
      journey: [
        { step: "The brief", line: "Two economy seats to Rome in the shoulder season." },
        { step: "The hunt", line: "The desk looked for the saver award on the shoulder dates." },
        { step: "The snatch", line: "70,000 miles and $186 USD in taxes, for two seats." },
        { step: "The seat", line: "2 seats. Rome. The cash price was $2,480." }
      ],
      iiwi: { sample: true, score: 80, pillars: [
        { name: "Value", score: 82, tone: "value" }, { name: "Quality", score: 74, tone: "quality" },
        { name: "Timing", score: 86, tone: "timing" }, { name: "Certainty", score: 79, tone: "certainty" },
        { name: "Ease", score: 81, tone: "ease" }
      ] }
    },
    {
      id: "eze", sample: true, iata: "EZE", destination: "Buenos Aires", date: "19 Aug 2026",
      stampHorizontal: "img/stamps/buenos-aires-EZE-horizontal.png", stampHorizontalWebp: "img/stamps/buenos-aires-EZE-horizontal.webp",
      stampVertical: "img/stamps/buenos-aires-EZE-vertical.png", stampVerticalWebp: "img/stamps/buenos-aires-EZE-vertical.webp",
      stampAlt: "Buenos Aires destination stamp",
      type: "Partner award over a dynamic price", program: "Air Canada", cabin: "Business", region: "South America",
      clientType: "Coffee roaster", location: "Portland, OR",
      line: "A Portland roaster wanted Buenos Aires business,",
      twist: "and the desk took the partner award.",
      brief: "Two business seats to Buenos Aires, and check the dynamic cash price.",
      ask: "Two business seats to Buenos Aires.",
      reply: "The desk took the partner award.",
      past: "Last time, the desk read the green coffee invoices and named the card.",
      seats: 2, points: 160000, taxes: 290, taxCurrency: "USD", cashFare: 8400,
      journey: [
        { step: "The brief", line: "Two business seats to Buenos Aires, and check the dynamic cash price." },
        { step: "The hunt", line: "The desk compared the partner award with the dynamic cash fare." },
        { step: "The snatch", line: "160,000 miles and $290 USD in taxes, for two seats." },
        { step: "The seat", line: "2 seats. Buenos Aires. The cash price was $8,400." }
      ],
      iiwi: { sample: true, score: 85, pillars: [
        { name: "Value", score: 88, tone: "value" }, { name: "Quality", score: 86, tone: "quality" },
        { name: "Timing", score: 80, tone: "timing" }, { name: "Certainty", score: 84, tone: "certainty" },
        { name: "Ease", score: 82, tone: "ease" }
      ] }
    }
  ]
};
