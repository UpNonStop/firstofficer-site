/* STAND-IN: swap hero figures and the quarterly ledger with a live export. */
window.FO_REDEMPTIONS = {
  standIn: true,
  quarterlyTotal: 824,
  hero: {
    cashFare: 6000,
    awardTaxes: 100,
    miles: 120000,
    cashBack: 1200,
    awardFee: 500,
    netSaved: 5400,
    earnRate: 2.0
  },
  tags: [
    {id: "business", label: "Business Class", count: 186},
    {id: "first", label: "First Class", count: 42},
    {id: "family", label: "Family of 4+", count: 78},
    {id: "hotels", label: "Luxury Hotels", count: 91},
    {id: "bonus", label: "Transfer Bonuses", count: 84},
    {id: "stopover", label: "Stopovers & Open-Jaw", count: 47},
    {id: "positioning", label: "Positioning Plays", count: 39},
    {id: "shorthaul", label: "Short-Haul Sweet Spots", count: 71},
    {id: "lastminute", label: "Last-Minute Awards", count: 55},
    {id: "team", label: "Team & Executive Travel", count: 68},
    {id: "cashportal", label: "When Cash or Portal Won", count: 63}
  ],
  trades: [
    {id: "contractors", label: "Contractors", spend: 75000, floor: 1.1, routed: 2.3, bills: "lumber, equipment rental and fuel"},
    {id: "dental", label: "Dental Practices", spend: 62000, floor: 1.2, routed: 2.4, bills: "lab fees, supplies and software"},
    {id: "law", label: "Law Firms", spend: 88000, floor: 1.0, routed: 2.2, bills: "research tools, filings and travel"},
    {id: "ecommerce", label: "E-Commerce", spend: 140000, floor: 1.0, routed: 2.5, bills: "ads, shipping and inventory"},
    {id: "medical", label: "Medical & Vet", spend: 95000, floor: 1.1, routed: 2.3, bills: "labs, devices and clinic supplies"},
    {id: "agencies", label: "Agencies", spend: 110000, floor: 1.2, routed: 2.6, bills: "ad spend, software and production"},
    {id: "cpa", label: "CPA Firms", spend: 54000, floor: 1.0, routed: 2.4, bills: "software, filings and continuing education"},
    {id: "restaurants", label: "Restaurants & Hospitality", spend: 98000, floor: 1.0, routed: 2.1, bills: "food, beverage and linen"},
    {id: "hvac", label: "HVAC & Trades", spend: 81000, floor: 1.0, routed: 2.2, bills: "compressors, parts and fuel"},
    {id: "trucking", label: "Trucking & Logistics", spend: 160000, floor: 1.0, routed: 2.0, bills: "fuel, tires and maintenance"}
  ],
  published: [
    {id:"pub-lapland", title:"The accountant, the Avios, and Lapland", use:"CPA firm, family of 4 to Lapland", trade:"cpa", tags:["family","business","bonus"], primary:"family", cash:21800, points:143000, taxes:515, spend:143000, program:"British Airways Avios, fed by Chase Ultimate Rewards", play:"A 30 percent transfer bonus turned 143,000 Chase Ultimate Rewards into 185,000 Avios. Parents flew business, kids flew economy, and the cash fare on the same seats was $21,800.", url:"https://www.upnonstop.com/the-accountant-the-avios-and-the-lapland-winter-or-how-we-saved-him-21-285-in-cash/", photo:"", dest:"Lapland", cabin:"Business and economy"},
    {id:"pub-paris", title:"Two lie-flats to Paris for New Year", use:"Agency, two business seats to Paris", trade:"agencies", tags:["business","bonus"], primary:"business", cash:7532, points:100000, taxes:485, spend:32260, program:"Flying Blue, fed by American Express Membership Rewards", play:"A 20 percent American Express transfer bonus cut the Flying Blue bill from 120,000 to 100,000 points. The same two Paris business seats sold for $7,532 in cash.", url:"https://www.upnonstop.com/8-785-business-class-redemption-from-287-000-points-11-8-return/", photo:"09", dest:"Paris", cabin:"Business"},
    {id:"pub-singapore", title:"Singapore business, one restaurant owner", use:"Restaurant, one business seat to Singapore", trade:"restaurants", tags:["business","stopover"], primary:"business", cash:8785, points:287000, taxes:58, spend:100000, program:"Singapore Airlines KrisFlyer, fed by American Express Membership Rewards", play:"Nine months of routed restaurant spend built 287,000 Membership Rewards. The Singapore Airlines business round trip priced at $8,785 cash, with $58 in fees on the award.", url:"https://www.upnonstop.com/8-785-business-class-redemption-from-287-000-points-how-a-nyc-restaurant-owner-turned-100k-spend-into-luxury-travel/", photo:"", dest:"Singapore", cabin:"Business"},
    {id:"pub-rome", title:"The 45k zombie, Denver to Rome", use:"Contractor, two Polaris seats to Rome", trade:"contractors", tags:["business"], primary:"business", cash:12378, points:150000, taxes:150, spend:150000, program:"Air Canada Aeroplan, fed by American Express Membership Rewards", play:"Blogs still quote 45,000 miles for Europe business. That price died in 2024. The live Aeroplan door was 75,000 miles a seat on United Polaris, against $6,189 cash.", url:"https://www.upnonstop.com/the-45k-zombie-denver-to-rome-aeroplan/", photo:"22", dest:"Rome", cabin:"Business"},
    {id:"pub-portal", title:"The portal beat the transfer at 11:58pm", use:"Agency, Atlanta to San Diego, portal", trade:"agencies", tags:["cashportal","shorthaul"], primary:"cashportal", cash:487, points:48700, taxes:0, spend:48700, program:"Capital One travel portal", play:"A 50,000-mile Virgin Atlantic transfer would have been a one-way door. The portal took 48,700 miles at a clean cent and kept the miles liquid. Cash or portal won.", url:"https://www.upnonstop.com/portal-beats-the-transfer/", photo:"", dest:"San Diego", cabin:"Economy"},
    {id:"pub-kyoto", title:"The Kyoto claim that died in May", use:"Restaurant, JAL business to Japan", trade:"restaurants", tags:["business","hotels"], primary:"business", cash:4400, points:60000, taxes:50, spend:60000, program:"Alaska Atmos Rewards, JAL business", play:"The Kyoto hotel left its old flat award rate in May. The living claim was JAL business at 60,000 miles, $50 tax, and no fuel surcharge.", url:"https://www.upnonstop.com/the-kyoto-claim-that-died/", photo:"05", dest:"Kyoto", cabin:"Business"},
    {id:"pub-frankfurt", title:"Frankfurt in Polaris, on the invoices", use:"HVAC, two Polaris seats to Frankfurt", trade:"hvac", tags:["team","business"], primary:"team", cash:11812, points:150000, taxes:166, spend:75000, program:"Air Canada Aeroplan, United Polaris", play:"Supplier invoices moved to a 2x rail. Two Dallas to Frankfurt Polaris seats priced at 75,000 Aeroplan miles each, against $5,906 cash a seat.", url:"https://www.upnonstop.com/the-business-tank-frankfurt/", photo:"", dest:"Frankfurt", cabin:"Business"},
    {id:"pub-tokyo", title:"Bonus season, Tokyo with ANA", use:"Agency, ANA business to Tokyo", trade:"agencies", tags:["bonus","business"], primary:"bonus", cash:5743, points:80769, taxes:355, spend:80769, program:"Virgin Atlantic, ANA business, fed by Membership Rewards", play:"The seat was held first. Then 80,769 Membership Rewards became 105,000 Virgin Atlantic points in a 30 percent window. ANA business round trip priced at $5,743 cash.", url:"https://www.upnonstop.com/bonus-season-tokyo-ana/", photo:"03", dest:"Tokyo", cabin:"Business"},
    {id:"pub-lisbon", title:"The Lisbon trip that doubled overnight", use:"Agency, Air France business to Lisbon", trade:"agencies", tags:["business","hotels"], primary:"business", cash:3000, points:50000, taxes:180, spend:50000, program:"Flying Blue, Air France business", play:"The Lisbon hotel award moved up a category. The trip survived as Air France business, about 50,000 Flying Blue miles, while the room went to cash.", url:"https://www.upnonstop.com/the-lisbon-trip-that-doubled/", photo:"", dest:"Lisbon", cabin:"Business"},
    {id:"pub-amsterdam", title:"The calendar game, Amsterdam", use:"Family, two economy seats to Amsterdam", trade:"cpa", tags:["family","shorthaul"], primary:"family", cash:2578, points:60000, taxes:192, spend:60000, program:"United MileagePlus, Star Alliance saver", play:"Saver economy to Europe leaks at schedule open. Two Portland to Amsterdam seats booked at 30,000 miles each, against $1,289 cash a seat.", url:"https://www.upnonstop.com/the-calendar-game-amsterdam/", photo:"", dest:"Amsterdam", cabin:"Economy"},
    {id:"pub-madrid", title:"A $94 hop to Madrid", use:"Law firm, Iberia business to Madrid", trade:"law", tags:["positioning","business"], primary:"positioning", cash:3214, points:40500, taxes:215, spend:40500, program:"Iberia Avios, fed by Chase Ultimate Rewards", play:"The 40,500 Avios business band flies from JFK, not Raleigh. A $94 positioning hop bought the seat. Cash for the same cabin was $3,214.", url:"https://www.upnonstop.com/the-positioning-play-madrid/", photo:"", dest:"Madrid", cabin:"Business"},
    {id:"pub-family", title:"Five seats, one family", use:"Salon owners, five seats to Orlando", trade:"restaurants", tags:["family","cashportal"], primary:"family", cash:1926, points:192600, taxes:0, spend:192600, program:"Capital One portal, pooled miles", play:"Five saver seats on one flight almost never release together. Two Capital One accounts pooled 192,600 miles and the portal covered $1,926 of cash fares.", url:"https://www.upnonstop.com/five-seats-one-family/", photo:"", dest:"Orlando", cabin:"Economy"},
    {id:"pub-upper", title:"Virgin Upper Class, fees printed", use:"Law firm, two Upper Class seats to London", trade:"law", tags:["business","bonus"], primary:"business", cash:8384, points:73078, taxes:1414, spend:73078, program:"Virgin Atlantic Upper Class, fed by Membership Rewards", play:"The internet quotes 47,500 points and stops. Virgin own-metal carries about $707 in fees a seat. After the 30 percent bonus and the fees, the honest value was 9.5 cents a point.", url:"https://www.upnonstop.com/the-surcharge-truth-upper-class/", photo:"04", dest:"London", cabin:"Business"},
    {id:"pub-split", title:"Points plus cash, the split decision", use:"Medical, three Hyatt nights in Las Vegas", trade:"medical", tags:["hotels"], primary:"hotels", cash:957, points:22500, taxes:270, spend:22500, program:"World of Hyatt, Points plus Cash", play:"Pure points at 15,000 a night would have drained the tank. Pure cash was $319 a night. The split, 7,500 points plus $90, kept $687 and half the balance.", url:"https://www.upnonstop.com/points-plus-cash-split-decision/", photo:"", dest:"Las Vegas", cabin:"Hotel"},
    {id:"pub-stopover", title:"The free city on the way to Cairo", use:"Contractor, Seattle to Cairo with Istanbul", trade:"contractors", tags:["stopover"], primary:"stopover", cash:1529, points:65000, taxes:118, spend:65000, program:"Air Canada Aeroplan stopover", play:"Istanbul was already the connection. A 5,000-point stopover add-on turned a 90-minute layover into four days, on a $1,529 cash route.", url:"https://www.upnonstop.com/the-free-city-stopover/", photo:"", dest:"Cairo", cabin:"Economy"},
    {id:"pub-eva", title:"Last call at the board, EVA to Taipei", use:"Studio owner, EVA business to Taipei", trade:"agencies", tags:["lastminute","bonus","business"], primary:"lastminute", cash:4412, points:82100, taxes:125, spend:82100, program:"EVA Air, fed by Capital One", play:"Criteria were written a week early. At 26 hours left, about 82,100 Capital One miles became 80,000 EVA miles. The one-way cash fare was $4,412.", url:"https://www.upnonstop.com/last-call-at-the-board-eva/", photo:"", dest:"Taipei", cabin:"Business"}
  ]
};
