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

/* Kiss and Tell stories. One object per story. The page reads this file and nothing else.
   sample: true marks client type, location, brief, past line, and the IIWI scores.
   Those fields are mockup values. The Bali figures below are the booking. */
window.FO_KISS = {
  earnRate: 2,
  assumedMonthlySpend: 10000,
  stories: [
    {
      id: "bali-roofing",
      sample: true,
      clientType: "Roofing contractor",
      location: "Phoenix, AZ",
      region: "Southwest",
      brief: "Two seats to Bali. Check the cash price before anyone moves.",
      past: "Last time, the desk read their card spend and showed where the points were sitting.",
      program: "",
      cabin: "",
      destination: "Bali",
      seats: 2,
      points: 120000,
      taxes: 100,
      taxCurrency: "USD",
      cashFare: 6000,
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
        verdict: "Worth it",
        pillars: [
          { name: "Value", score: 92, tone: "value" },
          { name: "Quality", score: 84, tone: "quality" },
          { name: "Timing", score: 78, tone: "timing" },
          { name: "Certainty", score: 88, tone: "certainty" },
          { name: "Ease", score: 90, tone: "ease" }
        ]
      }
    },
    {
      id: "open-2",
      open: true,
      title: "This seat waits.",
      line: "No client, and no numbers, until a real booking is logged."
    },
    {
      id: "open-3",
      open: true,
      title: "Still pouring.",
      line: "Another seat stays empty until a real booking is logged."
    }
  ]
};
