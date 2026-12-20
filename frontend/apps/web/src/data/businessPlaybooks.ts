import type { BusinessCategory } from './schemas'

export interface BusinessPlaybook {
  intro: string
  startWindow: string
  licenses: string[]
  skills: string[]
  dayOneKit: string[]
  customers: string[]
  setupSteps: string[]
  growth: { phase: string; title: string; detail: string }[]
  risks: { risk: string; fix: string }[]
  weeklyRoutine: string[]
  successSignals: string[]
  workingCapitalNote: string
}

export const businessPlaybooks: Record<BusinessCategory, BusinessPlaybook> = {
  local: {
    intro:
      'Neighbourhood businesses win on trust, location and repeat visits. Start tiny, serve your own street first, and let word of mouth do the marketing before you spend on rent or stock.',
    startWindow: '1–3 weeks to start; first customers in the same week.',
    licenses: [
      'Udyam (MSME) registration — free and online',
      'Municipal trade licence / shop establishment registration for a rented premises',
      'GST registration once turnover crosses the threshold or you sell on marketplaces',
      'FSSAI basic registration if you sell any food or beverage',
    ],
    skills: [
      'Basic record keeping — daily sales, stock and udhaar in one notebook or app',
      'Customer conversation and follow-up on WhatsApp',
      'One core craft skill (repair, stitching, styling) or trusted staff who have it',
    ],
    dayOneKit: [
      'A small counter, cart or home corner — avoid big rent in month one',
      'UPI QR stand, a phone number listed on Google Business Profile',
      'Fast-moving stock or tools for only the top 3 services',
      'A simple rate card printed and posted on the wall',
    ],
    customers: [
      'Families and students within a 1–2 km radius',
      'Nearby shops, offices and institutions that need the service weekly',
      'Passing footfall from a bus stop, school gate or market lane',
    ],
    setupSteps: [
      'Pick one high-footfall micro-location and confirm permission or lease terms in writing',
      'List the 3–5 services or products you will start with and fix a simple rate card',
      'Arrange the day-one kit, set up UPI and a WhatsApp Business number',
      'Register Udyam, then add trade licence / GST as the checklist links suggest',
      'Do a soft launch for neighbours and contacts at a small introductory offer',
      'Collect 10 WhatsApp reviews and photos; ask every happy customer for one referral',
      'Track daily sales and stock for 2 weeks, then drop slow items and double down on fast ones',
    ],
    growth: [
      {
        phase: 'Month 1–2',
        title: 'Proof on one street',
        detail:
          'Run lean from the smallest setup, collect reviews and learn which 3 things people actually buy. Target consistent daily sales before adding stock.',
      },
      {
        phase: 'Month 3–6',
        title: 'Add repeat services',
        detail:
          'Introduce monthly plans, pickup/drop or a second service line. Put every customer number into a WhatsApp list and post offers or reminders weekly.',
      },
      {
        phase: 'Month 7+',
        title: 'Second chair, second counter or a helper',
        detail:
          'Add a helper or a second bay only when existing demand is turning customers away. Then consider a better location or a small franchise-style second unit.',
      },
    ],
    risks: [
      {
        risk: 'Picking a shop with high rent before demand is proven',
        fix: 'Start from home, a cart or a shared counter for 60–90 days before signing a lease.',
      },
      {
        risk: 'Cash getting stuck in slow-moving stock',
        fix: 'Keep stock in 2 fast replenishments per week instead of one big purchase; track what sells out.',
      },
      {
        risk: 'Reputation damage from one bad repair or service job',
        fix: 'Redo any failed job free, keep a simple warranty note and reply to every review the same day.',
      },
    ],
    weeklyRoutine: [
      'Morning: count cash float, check stock or appointments for the day',
      'Evening: record sales, restock fast movers and send reminder messages to 5 regulars',
      'Sunday: review the week — best seller, slowest item, one thing to improve',
    ],
    successSignals: [
      'At least 5 repeat customers or monthly pass holders in the first month',
      'Daily sales above your daily cost line for 2 consecutive weeks',
      'Enough referrals that you stop paying for local ads',
    ],
    workingCapitalNote:
      'Keep one month of rent and bills aside. Reorder stock only from daily collections and avoid long credit to new customers.',
  },

  food: {
    intro:
      'Food sells every day, but freshness and hygiene decide whether customers return. Start with a small menu or single product, get the FSSAI basics right and scale only when the same 2–3 items sell out.',
    startWindow: '2–4 weeks including FSSAI registration; first orders within days.',
    licenses: [
      'FSSAI basic registration (or state licence for larger sales / cloud kitchen)',
      'Udyam (MSME) registration',
      'GST registration if you sell on apps, marketplaces or wholesale',
      'Trade licence and health certificate from the local municipality',
    ],
    skills: [
      'Consistent taste — standardising recipes in grams and litres',
      'Basic hygiene and kitchen safety (gloves, storage, labelling)',
      'Portion costing so every plate or pack makes a clear margin',
      'Order taking and delivery follow-up on WhatsApp or an app',
    ],
    dayOneKit: [
      'A clean preparation space, gas stove and a mixer or fryer as needed',
      'Food-grade packing, labels with date and FSSAI number, weighing scale',
      'FSSAI registration, UPI QR and a printed menu with only 4–8 items',
      'A tiffin or takeaway rota — one battery of orders per batch',
    ],
    customers: [
      'Students, bachelors and working couples nearby',
      'Small offices, shops and institutions wanting tea/snacks or lunch',
      'Restaurants, cafes and kirana shops for wholesale packs',
      'Festival and weekend bulk orders through WhatsApp status and referrals',
    ],
    setupSteps: [
      'Pick one product or a tight 5-item menu and write exact recipes with costs',
      'Do a trial batch for 10–15 neighbours and collect honest taste feedback',
      'Apply for FSSAI basic registration and set up a hygienic packing station',
      'Fix a price list with portion sizes and open WhatsApp orders/pre-bookings',
      'Serve your first 20 paying customers and photograph every product',
      'List on a delivery app or local groups once you can handle 15+ orders a day',
      'Review wastage and margins weekly; keep only the best-selling items',
    ],
    growth: [
      {
        phase: 'Month 1–2',
        title: 'One product done right',
        detail:
          'Keep the menu small, get repeat weekly orders and lock your food cost below 40% of sales. Collect photos and 10 reviews.',
      },
      {
        phase: 'Month 3–6',
        title: 'Subscriptions and bulk orders',
        detail:
          'Add weekly tiffin plans, office snack packs or party trays. Pre-orders smooth out daily prep and reduce wastage.',
      },
      {
        phase: 'Month 7+',
        title: 'Branded packs or a second kitchen',
        detail:
          'Register a trademark, print labelled packs for shops and marketplaces, or add a second cooking location once one unit is profitable.',
      },
    ],
    risks: [
      {
        risk: 'Wastage from cooking too much before demand is known',
        fix: 'Cook against pre-orders in the first month and keep the menu to best-sellers only.',
      },
      {
        risk: 'Food safety complaint or licence issue',
        fix: 'Get FSSAI before selling, label every pack with a date, and keep the kitchen visibly clean.',
      },
      {
        risk: 'Rising ingredient prices eating the margin',
        fix: 'Re-cost recipes every month, buy staples in weekly bulk and adjust portion prices rather than shrinking quality.',
      },
    ],
    weeklyRoutine: [
      'Morning: buy fresh stock for the day, check orders and prep batches',
      'After service: pack leftovers safely, record sales and wastage',
      'Weekly: deep-clean, re-cost 3 top recipes, ask 5 regulars for a review or referral',
    ],
    successSignals: [
      'Repeat weekly orders above 40% of total sales',
      'Selling out of your top item before closing time',
      'Food cost kept around 30–40% with a positive daily cash margin',
    ],
    workingCapitalNote:
      'Food is a cash business — keep a separate UPI/bank balance for ingredient purchases and never mix it with household money.',
  },

  agriculture: {
    intro:
      'Farm and agri-input businesses follow seasons and cycles. Start on leased land, a small shed or a buy-and-sell route, prove the buyer demand first, and use subsidy schemes to reduce capital cost.',
    startWindow: '2–8 weeks (season dependent); first harvest or sales in the same season.',
    licenses: [
      'Udyam (MSME) registration and farmer producer group membership where relevant',
      'FSSAI basic registration for any processed, packed or dairy food product',
      'Seed / fertiliser / pesticide dealer licence for agri-input shops',
      'GST registration for wholesale trading and packs sold online',
    ],
    skills: [
      'Basic crop or livestock husbandry, or the advice of a local vet / agri officer',
      'Costing per acre or per animal so you know your true break-even',
      'Water, feed and waste management basics',
      'Selling directly — mandi rates, local buyers and WhatsApp groups',
    ],
    dayOneKit: [
      'Leased plot, shed or pond — start small instead of buying land',
      'Certified seed / healthy stock from a govt nursery, hatchery or trusted vet',
      'Basic tools, storage crates and a weighing scale',
      'A pre-agreed buyer or first route to market before harvest',
    ],
    customers: [
      'Local mandi traders, fruit/vegetable vendors and kirana shops',
      'Restaurants, hotels, dairies and cafes for produce and dairy',
      'Neighbouring farmers for inputs, feed and equipment hire',
      'Direct-to-home subscription baskets and festival buyers',
    ],
    setupSteps: [
      'Choose one crop, animal or agri-service with a proven local buyer and short cycle',
      'Test soil/water or arrange a vet check; start with a small plot, shed or pond',
      'Arrange inputs — saplings/chicks/stock, feed and power or irrigation',
      'Pre-agree rates and pickup with at least 2 buyers before harvest or production starts',
      'Register on Udyam and apply for relevant subsidy or FPO support',
      'Track daily feed, labour and water costs; keep a simple weekly yield log',
      'Reinvest first profits into the next cycle or a second small unit',
    ],
    growth: [
      {
        phase: 'First cycle',
        title: 'Prove yield and a buyer',
        detail:
          'Aim for one successful harvest, hatch or batch and one reliable buyer. Small scale limits risk while you learn the pattern.',
      },
      {
        phase: '3–6 months',
        title: 'Add value or a second unit',
        detail:
          'Pack, grade or process the produce (powder, paneer, pickles, graded boxes) or add a second small unit on the same setup.',
      },
      {
        phase: 'Year 2',
        title: 'Contracts and branding',
        detail:
          'Sign seasonal supply contracts with city buyers or stores, use cold storage or subsidy schemes, and register a local brand and trademark.',
      },
    ],
    risks: [
      {
        risk: 'Weather, disease or price crash at harvest',
        fix: 'Grow small batches on different dates, use insurance or FPO support, and pre-book at least half the produce.',
      },
      {
        risk: 'Mortality or low yield in livestock',
        fix: 'Buy vaccinated stock, follow the vet schedule and keep feed/store hygienic; avoid overstocking.',
      },
      {
        risk: 'Buyer refusing payment or delaying pickup',
        fix: 'Take an advance on custom/contract orders and keep at least two alternate buyers active.',
      },
    ],
    weeklyRoutine: [
      'Daily: check water, feed, health and any urgent harvest or sales',
      'Weekly: count stock/yield, update costs and confirm next week\u2019s buyer orders',
      'Monthly: review margin per acre/animal and plan the next cycle',
    ],
    successSignals: [
      'First successful cycle with a repeat buyer',
      'Costs and yield documented so you know your margin per unit',
      'Demand from at least 2 buyers higher than your current supply',
    ],
    workingCapitalNote:
      'Set aside money for the next cycle\u2019s seed, feed or stock before spending profits. Subsidy claims often arrive late, so fund the start yourself.',
  },

  'supply-chain': {
    intro:
      'Supply-chain businesses earn by moving, storing or stocking what others sell. Margins are thin per unit, so route density, reliable delivery and accurate stock records matter more than big premises.',
    startWindow: '1–4 weeks; first route or order within the first week.',
    licenses: [
      'Udyam (MSME) registration',
      'GST registration for wholesale trading and B2B invoices',
      'FSSAI / trade licence where food, dairy or ice is handled',
      'Transport or shop licence and waste-authorisation papers for recycling units',
    ],
    skills: [
      'Route planning and punctuality — buyers drop unreliable suppliers fast',
      'Stock rotation, weights and basic quality checks',
      'Simple billing and credit tracking per shop',
      'Negotiating with wholesalers, transporters and workers',
    ],
    dayOneKit: [
      'A cycle, scooter, tempo or shared vehicle for the first route',
      '5–10 anchor customers with confirmed weekly order sizes',
      'Weighing scale, crates and basic packing material',
      'One wholesale supplier or brand with clear credit terms',
    ],
    customers: [
      'Kirana shops, stalls, cafes and bakeries on a fixed route',
      'Online sellers needing packing, storage, pickup or returns help',
      'Dairies, farmers and mandi traders needing crates, feed or cold movement',
      'Local builders, factories and offices for regular supplies',
    ],
    setupSteps: [
      'Pick one product or service line and map a compact route of 10–15 likely buyers',
      'Sign an anchor customer or two and confirm their weekly order volume',
      'Tie up supplier/wholesaler and vehicle or storage space on low fixed cost',
      'Set clear rates, minimum order size and payment terms (advance or 7 days)',
      'Register for GST/Udyam and put a simple invoice book or app in place',
      'Run the route for 2 weeks and record every shop’s actual demand',
      'Add a second product only where the existing route already visits',
    ],
    growth: [
      {
        phase: 'Month 1–2',
        title: 'One dense route',
        detail:
          'Serve 10–15 shops on one route with 100% delivery reliability. Collect payments weekly and know your per-delivery cost.',
      },
      {
        phase: 'Month 3–6',
        title: 'More products on the same route',
        detail:
          'Add complementary SKUs or services (packing, returns, crates) so the same visit earns more without extra travel.',
      },
      {
        phase: 'Month 7+',
        title: 'Second route or a small godown',
        detail:
          'Add a helper or second vehicle, then a small storage space to buy in bulk and improve margin.',
      },
    ],
    risks: [
      {
        risk: 'Bad debt from shops that delay payment',
        fix: 'Start on advance or 7-day terms, keep a credit limit per shop and pause supply after 2 missed promises.',
      },
      {
        risk: 'Stockouts or expiry on fast-moving goods',
        fix: 'Keep a 3-day minimum buffer, rotate batches FIFO and reorder twice a week instead of once a month.',
      },
      {
        risk: 'Fuel and delivery cost eating the margin',
        fix: 'Add shops only on the existing route line, fix a minimum order value and review cost per delivery monthly.',
      },
    ],
    weeklyRoutine: [
      'Evening: collect WhatsApp orders for next morning and prepare the loading list',
      'Morning: load, deliver on route order, collect cash/UPI and record stock',
      'Weekly: reconcile payments, check per-shop margin and add or drop slow accounts',
    ],
    successSignals: [
      'Every shop on the route ordered again in week 2',
      'Delivery cost is known and under 10% of sales',
      'Orders coming from referrals on the same streets',
    ],
    workingCapitalNote:
      'Never fund credit from supplier credit. Keep a cash buffer for one full stock cycle and buy only what the route sold last week.',
  },

  'import-export': {
    intro:
      'Import-export looks complex, but first-time traders start with one product, one reliable supplier or artisan cluster and one buyer. Paperwork and payment terms are the real product — learn them well.',
    startWindow: '3–8 weeks (IEC, registrations, samples); first order in 1–3 months.',
    licenses: [
      'IEC (Import Export Code) from DGFT — mandatory for cross-border trade',
      'GST registration and current account in the business name',
      'APEDA / FSSAI / Spices Board registration for food exports',
      'AD Code registration with the bank and customs documentation through a CHA',
    ],
    skills: [
      'Understanding HS codes, Incoterms and shipping documents',
      'Product sourcing, quality checking and sample presentation',
      'Basic costing in dollars — product + freight + duty + margin',
      'English email/WhatsApp selling and follow-up with overseas buyers',
    ],
    dayOneKit: [
      'One product range and 3–5 verified local suppliers or artisans',
      'IEC code, business bank account and a CHA (customs broker) contact',
      'Sample kit, catalogue and professional photos',
      'A listing on a B2B marketplace or an outreach list of 20 buyers',
    ],
    customers: [
      'Overseas grocers, boutiques and gifting stores serving Indian diaspora',
      'B2B importers on marketplaces like Alibaba or IndiaMART',
      'Global e-commerce buyers on Amazon Global / Etsy',
      'Local exporters needing sourcing, documentation or consolidation support',
    ],
    setupSteps: [
      'Pick one product with a clear export advantage (craft, spice, textile, millet, eco goods)',
      'Register IEC, open a current account and get GST; add APEDA/FSSAI if food',
      'Tie up one packer or artisan cluster and produce a small, quality sample set',
      'Build a one-page catalogue with FOB prices and list on B2B marketplaces',
      'Run export docs with one shipment — shipping bill, invoice, packing list, COO',
      'Take an advance (30–50%) on your first orders and insure payments where possible',
      'Reinvest in repeat buyers before adding new products or importing anything yourself',
    ],
    growth: [
      {
        phase: 'First shipment',
        title: 'One buyer, one product',
        detail:
          'Complete one clean consignment, learn documentation and get a testimonial. Keep the first order small.',
      },
      {
        phase: '3–6 months',
        title: 'Repeat orders and a catalogue',
        detail:
          'Convert the first buyer into a monthly or seasonal order, add 3 related SKUs and list on marketplaces.',
      },
      {
        phase: 'Year 2',
        title: 'Own brand or buying house',
        detail:
          'Trademark your label, negotiate better freight rates, or become a sourcing agent for several overseas buyers.',
      },
    ],
    risks: [
      {
        risk: 'Overseas buyer not paying after shipment',
        fix: 'Take 30–50% advance, use LC or digital escrow for large orders, and start with small consignments.',
      },
      {
        risk: 'Customs hold or wrong HS code / documents',
        fix: 'Work with a licensed CHA, verify HS codes and send samples ahead of the first shipment.',
      },
      {
        risk: 'Quality reject at the buyer end',
        fix: 'Agree a written spec, do third-party or video inspection before packing, and keep a 5% spare in each lot.',
      },
    ],
    weeklyRoutine: [
      'Follow up with every sample sent 3–5 days after delivery',
      'Check stock with supplier and confirm packing/quality photos before dispatch',
      'Weekly review of shipment costs, payments due and buyer pipeline',
    ],
    successSignals: [
      'One completed shipment with positive margin and no documentation issues',
      'First repeat buyer or referral from an existing buyer',
      'Repeatable landed cost sheet so you can quote confidently',
    ],
    workingCapitalNote:
      'Use buyer advances to fund production; keep 2 months of costs for a shipment in reserve since payment can arrive after dispatch.',
  },

  digital: {
    intro:
      'Digital service businesses need almost no capital — a laptop, a phone and one skill you can sell. The key is packaging your work as a clear monthly service and serving local businesses who know you.',
    startWindow: '3–10 days; first client within 2 weeks.',
    licenses: [
      'Udyam (MSME) registration and a current account',
      'GST registration once services cross the threshold or you work with companies',
      'Proprietorship is fine to start; move to LLP / Pvt Ltd for agency or hiring plans',
      'Trademark registration once you launch your own product, course or brand',
    ],
    skills: [
      'One sellable craft — design, video, writing, websites, ads or bookkeeping',
      'Client communication: scopes, timelines and polite follow-ups',
      'Reporting results so clients see value every month',
      'Basic tool stack: Google Workspace, Canva/Figma, AI tools and a payment link',
    ],
    dayOneKit: [
      'A laptop or smartphone and stable internet',
      'A portfolio of 3 sample projects or mockups',
      'A one-page service menu with clear monthly packages (no hourly pricing)',
      'Razorpay/UPI payment link and a simple service agreement template',
    ],
    customers: [
      'Local shops, clinics, salons, tuition centres and restaurants',
      'Online sellers and small D2C brands needing content or listings',
      'Agencies and creators outsourcing design, editing or follow-ups',
      'Students and professionals for tutoring, resume or exam services',
    ],
    setupSteps: [
      'Pick one service and one customer type; build 3 sample pieces that look professional',
      'Package it as a fixed monthly offer with deliverables and a clear payment date',
      'List your Google Business Profile and post samples on Instagram/LinkedIn',
      'Sign your first 2–3 clients at a starter rate for reviews and testimonials',
      'Set up templates, checklists and a simple client tracker',
      'Collect testimonials and ask each happy client for 1 referral',
      'Raise prices gradually as testimonials grow and define a written scope per package',
    ],
    growth: [
      {
        phase: 'Month 1–2',
        title: 'Three happy clients',
        detail:
          'Do the work yourself, deliver slightly more than promised and document results. Get a video or written testimonial from each.',
      },
      {
        phase: 'Month 3–6',
        title: 'Productised retainers',
        detail:
          'Turn one-off work into monthly packages, raise rates for new clients and add a second related service.',
      },
      {
        phase: 'Month 7+',
        title: 'Small team or own product',
        detail:
          'Bring a freelancer for delivery, register an LLP/Pvt Ltd if needed, or launch a course/template product for passive income.',
      },
    ],
    risks: [
      {
        risk: 'Scope creep from unpaid extra requests',
        fix: 'Send a written scope and revision limit with every quote; add extra work only as a paid add-on.',
      },
      {
        risk: 'Client not paying on time',
        fix: 'Take 50% advance for projects and monthly advance for retainers; pause work after an agreed grace date.',
      },
      {
        risk: 'Platform or AI changing your service',
        fix: 'Serve clients across 2 channels and focus on outcomes (leads, sales, bookings) rather than one tool.',
      },
    ],
    weeklyRoutine: [
      'Monday: plan deliverables for each client and send a short status note',
      'Midweek: do outreach to 10 new local businesses',
      'Friday: deliver, collect feedback and post one new sample of your work',
    ],
    successSignals: [
      'At least 2 clients on a monthly retainer',
      'Referrals or repeat work making up half of new enquiries',
      'A repeatable delivery process that takes less time each month',
    ],
    workingCapitalNote:
      'Overheads are tiny — reinvest in a better laptop, tools and ads before hiring. Keep a 3-month personal buffer as income can be lumpy.',
  },
}
