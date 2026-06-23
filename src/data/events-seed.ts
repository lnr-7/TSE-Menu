import type { EventRec } from "@/lib/erp-types";

/* eslint-disable */
/* Steam Engine Catering ERP — Pre-loaded Events
 * 6 real events mapped from actual TSE menu data
 * Dish codes reference window.RECIPE_MASTER (data.js)
 */
export const DEMO_EVENTS: EventRec[] = [

  /* ─────────────── EVT-001  Mrs. Shailaja Reddy — Sangeet ─────────────── */
  {
    id: 'EVT-001',
    name: 'Mrs. Shailaja Reddy — Sangeet',
    client: 'Shailaja Reddy',
    date: '2025-02-12',
    venue: 'Momentous Convention, Hyderabad',
    type: 'Sangeet',
    category: 'Premium',
    status: 'Completed',
    driversPax: 35, securityPax: 15,
    tableCount: 60,
    ledger: { labor: 15, logistics: 8, wastage: 6, sellingPricePerPax: 1800 },
    counterSetup: [
      { id:'c1', name:'Welcome Drinks Bar',    type:'Bar',          length:6,  staff:2, items:'Melon Surprise, Coconut Punch, Guava Punch' },
      { id:'c2', name:'NV Starter Counter',    type:'Hot Serving',  length:12, staff:3, items:'Salt & Pepper Prawns, Hariyali Chicken Tikka, Tawa Fish, Haleem Shots' },
      { id:'c3', name:'Veg Starter Counter',   type:'Hot Serving',  length:8,  staff:2, items:'Hara Bhara Tikki, Veg Cigar Rolls, Chilli Paneer' },
      { id:'c4', name:'Biryani Counter',       type:'Hot Serving',  length:8,  staff:2, items:'Mutton Dum Biryani, Raitha, Mirchi Ka Salan' },
      { id:'c5', name:'Live Mongolian',        type:'Live Station', length:10, staff:2, items:'Mongolian Veg/Chicken, Fried Rice, Hakka Noodles' },
      { id:'c6', name:'Main Course Counter',   type:'Hot Serving',  length:14, staff:3, items:'All NV & Veg Mains, Dals, Chutneys' },
      { id:'c7', name:'Dessert Counter',       type:'Display',      length:10, staff:2, items:'Rasmalai, Shibuya Toast, Biscoff Tres Leches, Steamed Rice' },
    ],
    sessions: [
      { id:'sess-1', name:'Cocktail', pax:150, startTime:'20:00', endTime:'21:00',
        selectedDishCodes:['TSE-AP-NVP-3015','TSE-AP-NVP-3001','TSE-AP-NVR-2001','TSE-AP-NVR-2041','TSE-AP-VEG-4001','TSE-AP-VEG-4011','TSE-AP-VEG-4007'],
        consumptionFactors:{} },
      { id:'sess-2', name:'Dinner', pax:600, startTime:'21:00', endTime:'01:00',
        selectedDishCodes:['TSE-BR-1103','TSE-CN-SI-1305','TSE-CN-SI-1311','TSE-CN-SI-1314','TSE-CV-NI-1604','TSE-CV-SI-1707','TSE-CV-SI-1724','TSE-DSR-SI-2119','TSE-DSR-SI-2104','TSE-DSR-SI-2109','TSE-AC-2608','TSE-AC-2607','TSE-CH-2212','TSE-LS-6001','TSE-DS-IND-2303','TSE-DS-CNF-2404','TSE-DS-CNF-2417','TSE-RN-SI-8018'],
        consumptionFactors:{} }
    ],
    wastageLog: {
      locked: true, recordedBy:'Head Controller', recordedAt:'2025-02-13',
      entries: [
        { category:'Mutton Biryani',             section:'Biryanis',       plannedKg:450, wasteKg:32, rate:450 },
        { category:'NV Starters (Prawns, Fish)',  section:'Starters',       plannedKg:90,  wasteKg:9,  rate:520 },
        { category:'Veg Starters',               section:'Starters',       plannedKg:60,  wasteKg:8,  rate:280 },
        { category:'NV Mains (Mutton, Fish, Egg)',section:'Mains NV',      plannedKg:120, wasteKg:11, rate:420 },
        { category:'Veg Mains (Paneer, Vankaya)', section:'Mains Veg',     plannedKg:90,  wasteKg:10, rate:200 },
        { category:'Dal Makhani & Sambhar',       section:'Dals',          plannedKg:80,  wasteKg:7,  rate:150 },
        { category:'Desserts',                   section:'Desserts',       plannedKg:60,  wasteKg:5,  rate:380 },
        { category:'Accompaniments & Chutneys',  section:'Accompaniments', plannedKg:40,  wasteKg:4,  rate:90  },
      ]
    },
    stockStatus: { 'TSE-BR-1103':'received','TSE-CN-SI-1305':'received','TSE-CN-SI-1311':'received','TSE-CN-SI-1314':'received','TSE-CV-NI-1604':'received','TSE-CV-SI-1707':'received','TSE-LS-6001':'received','TSE-DS-IND-2303':'received','TSE-DS-CNF-2417':'received' }
  },

  /* ─────────────── EVT-002  Rohith Kumar — Dhoti Ceremony ─────────────── */
  {
    id: 'EVT-002',
    name: 'Mr. Rohith Kumar — Dhoti Ceremony',
    client: 'Rohith Kumar',
    date: '2025-04-02',
    venue: 'Momentous Convention (Front Hall), Hyderabad',
    type: 'Ceremony',
    category: 'Standard',
    status: 'Completed',
    driversPax: 50, securityPax: 0,
    tableCount: 35,
    ledger: { labor: 14, logistics: 7, wastage: 7, sellingPricePerPax: 1200 },
    counterSetup: [
      { id:'c1', name:'Welcome Drinks',        type:'Bar',          length:5,  staff:1, items:'Banana Muskmelon Smoothie, Watermelon Juice, Minty Cooler' },
      { id:'c2', name:'Live Mongolian',        type:'Live Station', length:8,  staff:2, items:'Mongolian Veg, Rice, Noodles' },
      { id:'c3', name:'Rice & Biryani Counter',type:'Hot Serving',  length:8,  staff:2, items:'Cashew Bagara Rice, Avakaya Muddapappu, Steamed Rice' },
      { id:'c4', name:'Main Course Counter',   type:'Hot Serving',  length:10, staff:3, items:'Paneer Chatpata, Vankaya, Mamidikaya Pappu, Dals, Chutneys' },
      { id:'c5', name:'Dessert Counter',       type:'Display',      length:8,  staff:2, items:'Shibuya Toast, Biscoff Tres Leches, Rasmalai, Dry Fruit Halwa' },
    ],
    sessions: [
      { id:'sess-1', name:'Welcome Drinks', pax:300, startTime:'12:00', endTime:'12:30',
        selectedDishCodes:['TSE-AP-VEG-4001','TSE-AP-VEG-4025','TSE-AP-VEG-4007'],
        consumptionFactors:{} },
      { id:'sess-2', name:'Lunch', pax:300, startTime:'13:00', endTime:'16:00',
        selectedDishCodes:['TSE-RN-NI-7005','TSE-RN-SI-8003','TSE-RN-SI-8018','TSE-CV-NI-1604','TSE-CV-SI-1705','TSE-CV-SI-1726','TSE-DSR-SI-2104','TSE-DSR-SI-2110','TSE-AC-2607','TSE-AC-2608','TSE-CH-2212','TSE-CH-2208','TSE-LS-6001','TSE-DS-IND-2303','TSE-DS-IND-2317','TSE-DS-CNF-2404','TSE-DS-CNF-2417'],
        consumptionFactors:{} }
    ],
    wastageLog: {
      locked: true, recordedBy:'Head Controller', recordedAt:'2025-04-02',
      entries: [
        { category:'Cashew Bagara Rice',   section:'Rice',          plannedKg:150, wasteKg:18, rate:200 },
        { category:'Veg Starters',         section:'Starters',      plannedKg:45,  wasteKg:7,  rate:280 },
        { category:'Veg Mains',            section:'Mains Veg',     plannedKg:90,  wasteKg:14, rate:190 },
        { category:'Dals & Rasam',         section:'Dals',          plannedKg:60,  wasteKg:9,  rate:140 },
        { category:'Desserts',             section:'Desserts',      plannedKg:45,  wasteKg:6,  rate:350 },
        { category:'Accompaniments',       section:'Accompaniments',plannedKg:30,  wasteKg:4,  rate:80  },
      ]
    },
    stockStatus: {}
  },

  /* ─────────────── EVT-003  Rithik Kothwal — Cradle Ceremony ─────────────── */
  {
    id: 'EVT-003',
    name: 'Mr. Rithik Kothwal — Cradle Ceremony',
    client: 'Rithik Kothwal',
    date: '2025-05-08',
    venue: 'IDA Bollaram, Hyderabad',
    type: 'Cradle Ceremony',
    category: 'Premium',
    status: 'Completed',
    driversPax: 0, securityPax: 0,
    tableCount: 10,
    ledger: { labor: 15, logistics: 9, wastage: 5, sellingPricePerPax: 2200 },
    counterSetup: [
      { id:'c1', name:'Cocktail Bar',  type:'Bar',         length:5, staff:1, items:'Welcome Cocktails' },
      { id:'c2', name:'Main Counter', type:'Hot Serving', length:8, staff:2, items:'Soya Cashew Pulao, Paneer Lababdar, Gutti Vankaya, Tomato Pappu' },
      { id:'c3', name:'Dessert',      type:'Display',     length:6, staff:1, items:'Rasmalai, Dry Fruit Halwa, Gulkand Gulab Jamun' },
    ],
    sessions: [
      { id:'sess-1', name:'Cocktail', pax:30, startTime:'11:00', endTime:'12:00',
        selectedDishCodes:['TSE-AP-NVP-3015','TSE-AP-NVP-3001','TSE-AP-VEG-4007'],
        consumptionFactors:{} },
      { id:'sess-2', name:'Lunch', pax:75, startTime:'13:00', endTime:'15:00',
        selectedDishCodes:['TSE-RN-NI-7031','TSE-CV-NI-1640','TSE-CV-SI-1705','TSE-DSR-SI-2102','TSE-AC-2608','TSE-CH-2212','TSE-DS-IND-2303','TSE-DS-IND-2317','TSE-DS-IND-2313'],
        consumptionFactors:{} }
    ],
    wastageLog: {
      locked: false, recordedBy:'', recordedAt:'',
      entries: [
        { category:'Soya Cashew Pulao',section:'Rice',    plannedKg:20, wasteKg:0, rate:250 },
        { category:'NV Starters',      section:'Starters',plannedKg:12, wasteKg:0, rate:500 },
        { category:'Veg Mains',        section:'Mains Veg',plannedKg:10,wasteKg:0, rate:350 },
        { category:'Desserts',         section:'Desserts', plannedKg:8,  wasteKg:0, rate:320 },
      ]
    },
    stockStatus: {}
  },

  /* ─────────────── EVT-004  Corporate May Lunch (Suggestive) ─────────────── */
  {
    id: 'EVT-004',
    name: 'Corporate Lunch — May Suggestive',
    client: 'Corporate Client',
    date: '2025-05-07',
    venue: 'Client Premises, Gachibowli',
    type: 'Corporate',
    category: 'Standard',
    status: 'Draft',
    driversPax: 0, securityPax: 0,
    tableCount: 22,
    ledger: { labor: 12, logistics: 6, wastage: 5, sellingPricePerPax: 950 },
    counterSetup: [
      { id:'c1', name:'Main Buffet',    type:'Hot Serving',  length:10, staff:2, items:'Biryani, Mains, Dals, Rice, Accompaniments' },
      { id:'c2', name:'Live Mongolian', type:'Live Station',  length:8,  staff:2, items:'Mongolian Veg, Rice, Noodles' },
      { id:'c3', name:'Dessert',        type:'Display',       length:6,  staff:1, items:'Shibuya Toast, Biscoff Tres Leches, Rasmalai, Halwa' },
    ],
    sessions: [
      { id:'sess-1', name:'Lunch', pax:200, startTime:'13:00', endTime:'15:00',
        selectedDishCodes:['TSE-BR-1103','TSE-RN-NI-7005','TSE-RN-SI-8003','TSE-RN-SI-8018','TSE-CV-NI-1604','TSE-CV-SI-1707','TSE-DSR-SI-2104','TSE-DSR-SI-2109','TSE-AC-2607','TSE-AC-2608','TSE-CH-2212','TSE-LS-6001','TSE-DS-IND-2303','TSE-DS-IND-2317','TSE-DS-CNF-2404','TSE-DS-CNF-2417'],
        consumptionFactors:{} }
    ],
    wastageLog: {
      locked: false, recordedBy:'', recordedAt:'',
      entries: [
        { category:'Biryani',   section:'Biryanis',      plannedKg:120, wasteKg:0, rate:450 },
        { category:'Veg Mains', section:'Mains Veg',     plannedKg:60,  wasteKg:0, rate:200 },
        { category:'Dals',      section:'Dals',          plannedKg:40,  wasteKg:0, rate:140 },
        { category:'Desserts',  section:'Desserts',      plannedKg:30,  wasteKg:0, rate:300 },
      ]
    },
    stockStatus: {}
  },

  /* ─────────────── EVT-005  Mr. Kiran Kumar — Wedding 900 pax ─────────────── */
  {
    id: 'EVT-005',
    name: 'Mr. Kiran Kumar — Wedding',
    client: 'Kiran Kumar',
    date: '2025-04-23',
    venue: 'Auspacious Convention, Hyderabad',
    type: 'Wedding',
    category: 'Ultra Premium',
    status: 'Confirmed',
    driversPax: 125, securityPax: 20,
    tableCount: 100,
    ledger: { labor: 16, logistics: 9, wastage: 5, sellingPricePerPax: 2500 },
    counterSetup: [
      { id:'c1', name:'Welcome Drinks Bar',      type:'Bar',          length:8,  staff:2, items:'Banana Muskmelon Smoothie, Shirley Temple, Watermelon Juice, Guava Punch' },
      { id:'c2', name:'NV Starter Counter',      type:'Hot Serving',  length:14, staff:4, items:'Thai Basil Prawns, Haleem Shots, Cumin Chilli Chicken, Kheema Balls, Tawa Fish' },
      { id:'c3', name:'Veg Starter Counter',     type:'Hot Serving',  length:10, staff:3, items:'Hara Bhara Tikki, Chilli Paneer, Veg Cigar Rolls, Telangana Mokkajonna' },
      { id:'c4', name:'Biryani Counter',         type:'Hot Serving',  length:12, staff:3, items:'Mutton Dum Biryani, Chittimutyala Chicken Pulao, Raitha, Mirchi Ka Salan' },
      { id:'c5', name:'Live Mongolian',          type:'Live Station', length:12, staff:3, items:'Mongolian Veg/Chicken, Fried Rice, Hakka Noodles, Thai Rice Noodles' },
      { id:'c6', name:'Main Course Counter',     type:'Hot Serving',  length:16, staff:4, items:'Paneer Lababdar, Gutti Vankaya, Vankaya Fry, Mutton Dalcha, Fish, Egg Curry, Sambhar, Rasam' },
      { id:'c7', name:'Dessert Counter',         type:'Display',      length:14, staff:3, items:'Rasmalai, Gulkand Gulab Jamun, Chakkara Pongali, Shibuya Toast, Biscoff Tres Leches, Dry Fruit Halwa, Ice Cream' },
      { id:'c8', name:'Salad Bar',               type:'Cold Display', length:8,  staff:2, items:'Green Salad, Waldorf Salad, Hummus with Pita, Corn Pimento' },
    ],
    sessions: [
      { id:'sess-1', name:'Hi-Tea', pax:100, startTime:'09:00', endTime:'11:00',
        selectedDishCodes:['TSE-AP-VEG-4001','TSE-AP-VEG-4007','TSE-AP-NVR-2001','TSE-AP-NVP-3015','TSE-DS-IND-2317','TSE-DS-CNF-2417'],
        consumptionFactors:{} },
      { id:'sess-2', name:'Lunch', pax:900, startTime:'13:00', endTime:'17:00',
        selectedDishCodes:['TSE-BR-1103','TSE-RN-SI-8019','TSE-RN-SI-8018','TSE-CN-SI-1311','TSE-CN-SI-1314','TSE-CN-AS-1405','TSE-CN-AS-1412','TSE-CV-NI-1640','TSE-CV-SI-1705','TSE-CV-SI-1707','TSE-CV-SI-1724','TSE-DSR-SI-2119','TSE-DSR-SI-2124','TSE-DSR-SI-2104','TSE-DSR-SI-2109','TSE-DSR-SI-2110','TSE-AC-2607','TSE-AC-2608','TSE-CH-2212','TSE-CH-2208','TSE-LS-6001','TSE-AP-NVP-3001','TSE-AP-NVP-3002','TSE-AP-NVR-2015','TSE-AP-NVR-2041','TSE-AP-VEG-4001','TSE-AP-VEG-4011','TSE-AP-VEG-4025','TSE-DS-IND-2303','TSE-DS-IND-2317','TSE-DS-IND-2313','TSE-DS-IND-2324','TSE-DS-CNF-2404','TSE-DS-CNF-2417'],
        consumptionFactors:{} }
    ],
    wastageLog: {
      locked: false, recordedBy:'', recordedAt:'',
      entries: [
        { category:'Biryani & Pulao',     section:'Biryanis',      plannedKg:0, wasteKg:0, rate:450 },
        { category:'NV Starters',         section:'Starters',      plannedKg:0, wasteKg:0, rate:500 },
        { category:'Veg Starters',        section:'Starters',      plannedKg:0, wasteKg:0, rate:270 },
        { category:'NV Mains',            section:'Mains NV',      plannedKg:0, wasteKg:0, rate:400 },
        { category:'Veg Mains',           section:'Mains Veg',     plannedKg:0, wasteKg:0, rate:200 },
        { category:'Dals & Rasam',        section:'Dals',          plannedKg:0, wasteKg:0, rate:140 },
        { category:'Desserts',            section:'Desserts',      plannedKg:0, wasteKg:0, rate:350 },
        { category:'Accompaniments',      section:'Accompaniments',plannedKg:0, wasteKg:0, rate:90  },
      ]
    },
    stockStatus: {}
  },

  /* ─────────────── EVT-006  Corporate Hi-Tea ─────────────── */
  {
    id: 'EVT-006',
    name: 'Corporate Hi-Tea — TechCorp',
    client: 'TechCorp Solutions',
    date: '2025-06-20',
    venue: 'HICC Convention, Madhapur',
    type: 'Corporate',
    category: 'Standard',
    status: 'Draft',
    driversPax: 0, securityPax: 0,
    tableCount: 18,
    ledger: { labor: 12, logistics: 6, wastage: 5, sellingPricePerPax: 750 },
    counterSetup: [
      { id:'c1', name:'Snack Counter', type:'Hot Serving', length:8, staff:2, items:'All starters and snacks' },
      { id:'c2', name:'Beverages',     type:'Bar',         length:5, staff:1, items:'Tea, Coffee, Fresh Juices' },
    ],
    sessions: [
      { id:'sess-1', name:'Hi-Tea', pax:150, startTime:'16:00', endTime:'18:00',
        selectedDishCodes:['TSE-AP-VEG-4001','TSE-AP-VEG-4011','TSE-AP-VEG-4007','TSE-AP-NVR-2041','TSE-AP-NVP-3015','TSE-DS-IND-2317','TSE-DS-CNF-2417'],
        consumptionFactors:{} }
    ],
    wastageLog: {
      locked: false, recordedBy:'', recordedAt:'',
      entries: [
        { category:'Starters', section:'Starters', plannedKg:0, wasteKg:0, rate:350 },
        { category:'Desserts', section:'Desserts', plannedKg:0, wasteKg:0, rate:300 },
      ]
    },
    stockStatus: {}
  }

]; // end DEMO_EVENTS
