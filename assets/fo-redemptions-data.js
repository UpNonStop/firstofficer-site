/* STAND-IN figures only. Swap this file when the real founder confirmations arrive privately. */
window.FO_REDEMPTIONS = {
  standIn: true,
  /* STAND-IN hero math for the founder Bali trip. Cash price checked on this trip only. */
  hero: {
    cashFare: 6000,
    awardTaxes: 100,
    miles: 120000,
    cashBack: 1200,
    awardBooking: 500,
    netSaved: 5400,
    earnRate: 1
  },
  flights: [
    /* STAND-IN 1 */
    { n: 1, when: "Jan 2030", from: "City A", to: "City B", via: "City C", airline: "Airline X", cabin: "Business", seats: 2, points: 111111, unit: "miles", program: "Program X", taxes: "$11.11", fromLL: [40.7, -74.0], toLL: [48.9, 2.3], viaLL: [51.5, -0.1] },
    /* STAND-IN 2 */
    { n: 2, when: "Feb 2030", from: "City D", to: "City E", via: "", airline: "Airline Y", cabin: "", seats: 2, points: 222222, unit: "points", program: "Program Y", taxes: "EUR 22.22", fromLL: [35.7, 139.7], toLL: [-33.9, 151.2] },
    /* STAND-IN Bali founder trip. Full sum lives on the torn bill. Cash price checked here only. */
    { n: 3, when: "Stand-in date", from: "Stand-in origin", to: "Bali", via: "Stand-in connection", airline: "Stand-in airline", cabin: "Business", seats: 2, points: 120000, unit: "miles", program: "Stand-in program", taxes: "$100", cashChecked: true, fromLL: [40.7, -74.0], toLL: [-8.4, 115.2], viaLL: [1.3, 103.8] },
    /* STAND-IN 4 */
    { n: 4, when: "Apr 2030", from: "City G", to: "City H", via: "", airline: "Airline X", cabin: "Economy", seats: 1, points: 44444, unit: "miles", program: "Program X", taxes: "$444.44", fromLL: [41.9, -87.6], toLL: [25.8, -80.2] },
    /* STAND-IN 5 */
    { n: 5, when: "May 2030", from: "City I", to: "City J", via: "City K", airline: "Airline Y", cabin: "Business", seats: 2, points: 188888, unit: "points", program: "Program Y", taxes: "$18.88", fromLL: [34.0, -118.2], toLL: [19.4, -99.1], viaLL: [29.8, -95.4] },
    /* STAND-IN 6 */
    { n: 6, when: "Jun 2030", from: "City L", to: "City M", via: "", airline: "Airline X", cabin: "Business", seats: 2, points: 66666, unit: "miles", program: "Program X", taxes: "$6.66", fromLL: [51.5, -0.1], toLL: [40.4, -3.7] },
    /* STAND-IN 7. Cabin left blank: one confirmation in the brief has none. */
    { n: 7, when: "Jul 2030", from: "City N", to: "City O", via: "City P", airline: "Airline Y", cabin: "", seats: 2, points: 155555, unit: "points", program: "Program Y", taxes: "EUR 55.55", fromLL: [52.5, 13.4], toLL: [28.6, 77.2], viaLL: [41.0, 29.0] },
    /* STAND-IN 8 */
    { n: 8, when: "Aug 2030", from: "City Q", to: "City R", via: "", airline: "Airline X", cabin: "Economy", seats: 1, points: 33333, unit: "miles", program: "Program X", taxes: "$333.33", fromLL: [37.8, -122.4], toLL: [47.6, -122.3] }
  ],
  stays: [
    /* STAND-IN 9 */
    { n: 9, when: "Mar 2030", hotel: "Hotel Z", place: "City F", nights: 5, points: 333333, extra: "", ll: [13.8, 100.5] },
    /* STAND-IN 10. 10,000 points a night. */
    { n: 10, when: "Apr 2030", hotel: "Hotel Q", place: "City S", nights: 3, points: 30000, extra: "", ll: [48.9, 2.3] },
    /* STAND-IN 11. 30,000 points a night, three times stay 10. */
    { n: 11, when: "May 2030", hotel: "Hotel R", place: "City T", nights: 4, points: 120000, extra: "", ll: [35.7, 139.7] },
    /* STAND-IN 12 */
    { n: 12, when: "Jun 2030", hotel: "Hotel S", place: "City U", nights: 2, points: 40000, extra: "One stand-in certificate", ll: [-33.9, 151.2] }
  ]
};
