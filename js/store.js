/**
 * Shared Data Store for "PG for Gents · Bagalur Cross"
 * Uses localStorage with default seed data so both index.html and admin.html
 * stay synchronized across page loads and browser tabs.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'bagalur_gents_pg_data_v1';
  const AUTH_KEY = 'bagalur_gents_pg_admin_session_v1';

  const DEFAULT_DATA = {
    settings: {
      pgName: 'PG for Gents · Bagalur Cross',
      brandShort: 'Bagalur Cross Gents PG',
      tagline: 'Clean, Safe & Homely Paying Guest Accommodation for Students and Working Men',
      address: '19, 3rd Main Rd, Udayanagar, BSF Campus, Laf Post, Bagalur Cross, Bengaluru, Karnataka 560064',
      landmark: 'Near Bagalur Cross Bus Stop & BSF Campus, Yelahanka / IAF Post',
      phone: '+91 98450 64019',
      whatsapp: '919845064019',
      email: 'stay@bagalurcrossgentspg.in',
      wardenName: 'Ramesh Gowda',
      visitingHours: '8:00 AM – 8:30 PM (All Days)',
      mapQuery: '19, 3rd Main Rd, Udayanagar, BSF Campus, Bagalur Cross, Bengaluru, Karnataka 560064',
      adminUser: 'admin',
      adminPass: 'admin123'
    },
    rooms: [
      {
        id: 'rm-101',
        roomNumber: '101 & 102',
        floor: '1st Floor',
        sharingType: 'Single Sharing',
        sharingCode: 1,
        rent: 11500,
        deposit: 10000,
        totalBeds: 4,
        occupiedBeds: 3,
        attachedBath: true,
        features: ['Single Cot & Mattress', 'Personal Study Table', 'Wardrobe & Locker', 'Attached Bathroom', 'High-Speed Wi-Fi'],
        image: 'assets/images/room-single.svg',
        description: 'Private single-occupancy rooms ideal for working professionals and focused students seeking quiet comfort.'
      },
      {
        id: 'rm-201',
        roomNumber: '201 – 206',
        floor: '2nd Floor',
        sharingType: '2 Sharing',
        sharingCode: 2,
        rent: 7800,
        deposit: 7000,
        totalBeds: 12,
        occupiedBeds: 9,
        attachedBath: true,
        features: ['2 Separate Beds', 'Individual Wardrobes', 'Study Desk & Chair', 'Attached Bathroom', 'Balcony Ventilation'],
        image: 'assets/images/room-double.svg',
        description: 'Spacious, airy two-sharing rooms with abundant natural daylight, individual storage, and attached bathrooms.'
      },
      {
        id: 'rm-301',
        roomNumber: '301 – 306',
        floor: '3rd Floor',
        sharingType: '3 Sharing',
        sharingCode: 3,
        rent: 6500,
        deposit: 6000,
        totalBeds: 18,
        occupiedBeds: 15,
        attachedBath: true,
        features: ['3 Comfortable Beds', 'Lockable Cupboards', 'Reading Lights', 'RO Water Access', 'Daily Housekeeping'],
        image: 'assets/images/room-triple.svg',
        description: 'Most popular budget-friendly 3-sharing accommodation near Bagalur Cross with homely food included.'
      },
      {
        id: 'rm-401',
        roomNumber: '401 – 403',
        floor: '4th Floor',
        sharingType: '4 Sharing',
        sharingCode: 4,
        rent: 5800,
        deposit: 5000,
        totalBeds: 12,
        occupiedBeds: 10,
        attachedBath: false,
        features: ['4 Neat Beds', 'Personal Lockers', 'Common Washrooms', 'Terrace Breeze', '3-Time Meals Included'],
        image: 'assets/images/room-triple.svg',
        description: 'Economical four-sharing rooms on the breezy top floor with full access to mess, Wi-Fi, and laundry.'
      }
    ],
    gallery: [
      {
        id: 'gal-1',
        title: 'PG Building Exterior — Udayanagar, Bagalur Cross',
        category: 'Exterior',
        url: 'assets/images/hero-building.jpg',
        caption: '4-story residential gents PG with covered two-wheeler parking & CCTV entrance'
      },
      {
        id: 'gal-2',
        title: 'Single Sharing Private Room',
        category: 'Rooms',
        url: 'assets/images/room-single.svg',
        caption: 'Dedicated study desk, wardrobe, and comfortable single bed'
      },
      {
        id: 'gal-3',
        title: 'Two Sharing Deluxe Room',
        category: 'Rooms',
        url: 'assets/images/room-double.svg',
        caption: 'Spacious twin beds with bright windows and individual lockers'
      },
      {
        id: 'gal-4',
        title: 'Three Sharing Value Room',
        category: 'Rooms',
        url: 'assets/images/room-triple.svg',
        caption: 'Clean, well-ventilated 3-sharing accommodation with daily cleaning'
      },
      {
        id: 'gal-5',
        title: 'Hygienic Dining Hall & Mess',
        category: 'Dining',
        url: 'assets/images/dining-mess.svg',
        caption: 'Freshly prepared South & North Indian breakfast, lunch, and dinner'
      },
      {
        id: 'gal-6',
        title: 'Wi-Fi Study Lounge & Common Area',
        category: 'Amenities',
        url: 'assets/images/lounge-amenities.svg',
        caption: '100 Mbps dual-band fiber Wi-Fi workspace and washing machine area'
      }
    ],
    residents: [
      {
        id: 'res-1',
        name: 'Karthik Reddy',
        phone: '+91 99001 23456',
        roomNumber: '101',
        sharingType: 'Single Sharing',
        rent: 11500,
        joinDate: '2026-06-15',
        occupation: 'IT Engineer (Manyata Tech Park)',
        rentStatus: 'Paid',
        notes: 'Ground parking slot #4'
      },
      {
        id: 'res-2',
        name: 'Arjun Nair',
        phone: '+91 98451 87654',
        roomNumber: '201',
        sharingType: '2 Sharing',
        rent: 7800,
        joinDate: '2026-08-01',
        occupation: 'B.Tech Student (Reva University)',
        rentStatus: 'Paid',
        notes: 'Vegetarian meals'
      },
      {
        id: 'res-3',
        name: 'Siddharth Sharma',
        phone: '+91 97390 11223',
        roomNumber: '202',
        sharingType: '2 Sharing',
        rent: 7800,
        joinDate: '2026-09-10',
        occupation: 'Aviation Trainee (IAF / Airport Rd)',
        rentStatus: 'Pending',
        notes: 'Due on 5th of month'
      },
      {
        id: 'res-4',
        name: 'Manoj Kumar B',
        phone: '+91 96112 44556',
        roomNumber: '302',
        sharingType: '3 Sharing',
        rent: 6500,
        joinDate: '2026-07-04',
        occupation: 'Software Developer',
        rentStatus: 'Paid',
        notes: 'Night shift dinner box'
      },
      {
        id: 'res-5',
        name: 'Praveen Joshi',
        phone: '+91 94480 33219',
        roomNumber: '304',
        sharingType: '3 Sharing',
        rent: 6500,
        joinDate: '2026-10-12',
        occupation: 'MBA Student',
        rentStatus: 'Overdue',
        notes: 'Follow up for current month'
      },
      {
        id: 'res-6',
        name: 'Vikram Singh',
        phone: '+91 98862 90871',
        roomNumber: '401',
        sharingType: '4 Sharing',
        rent: 5800,
        joinDate: '2026-11-01',
        occupation: 'Logistics Coordinator (KIAL)',
        rentStatus: 'Paid',
        notes: 'Airport shuttle commuter'
      }
    ],
    inquiries: [
      {
        id: 'inq-1',
        name: 'Rohan Deshmukh',
        phone: '+91 98230 55412',
        sharingType: '2 Sharing',
        moveInDate: '2026-12-08',
        occupation: 'Working Professional',
        message: 'Looking for 2-sharing room with two-wheeler parking near Bagalur Cross.',
        status: 'Visit Scheduled',
        createdAt: '2026-12-01T14:20:00'
      },
      {
        id: 'inq-2',
        name: 'Harsha Vardhan',
        phone: '+91 91487 62310',
        sharingType: '3 Sharing',
        moveInDate: '2026-12-10',
        occupation: 'Student',
        message: 'Joining semester nearby. Is lunch box packing available in the morning?',
        status: 'New',
        createdAt: '2026-12-02T09:15:00'
      }
    ],
    notices: [
      {
        id: 'not-1',
        title: 'Admissions Open for December 2026 Batch',
        message: 'Limited beds open in Single, 2-Sharing & 3-Sharing rooms. Zero brokerage — direct owner booking!',
        active: true,
        date: '2026-12-01'
      },
      {
        id: 'not-2',
        title: 'Sunday Special Homely Feast',
        message: 'Hyderabadi Chicken Biryani / Paneer Pulao with Raita & Sweet served every Sunday afternoon.',
        active: true,
        date: '2026-11-28'
      }
    ],
    menu: [
      { day: 'Monday', breakfast: 'Idli, Vada & Sambar Chutney', lunch: 'Rice, Rasam, Aloo Fry, Curd', dinner: 'Chapati, Dal Tadka, Rice & Curry' },
      { day: 'Tuesday', breakfast: 'Masala Dosa & Coconut Chutney', lunch: 'Bisi Bele Bath, Boondi, Papad', dinner: 'Phulka, Mix Veg Kurma, Rice' },
      { day: 'Wednesday', breakfast: 'Aloo Paratha & Curd', lunch: 'Rice, Sambar, Beans Poriyal', dinner: 'Chapati, Egg Curry / Paneer Masala' },
      { day: 'Thursday', breakfast: 'Poha, Boiled Egg / Banana, Tea', lunch: 'Lemon Rice, Curd Rice, Pickle', dinner: 'Roti, Chana Masala, Jeera Rice' },
      { day: 'Friday', breakfast: 'Set Dosa & Vegetable Kurma', lunch: 'Rice, Dal Palak, Bhindi Fry', dinner: 'Chapati, Rajma Masala, Steamed Rice' },
      { day: 'Saturday', breakfast: 'Poori & Potato Bhaji', lunch: 'Veg Pulao, Raita, Dal', dinner: 'Chapati, Gobi Manchurian / Dal, Rice' },
      { day: 'Sunday', breakfast: 'Onion Uttapam & Sambar', lunch: 'Chicken Biryani / Veg Paneer Biryani', dinner: 'Light Rice, Rasam & Sabji' }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = clone(DEFAULT_DATA);
        save(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return {
        settings: Object.assign({}, DEFAULT_DATA.settings, parsed.settings || {}),
        rooms: Array.isArray(parsed.rooms) ? parsed.rooms : clone(DEFAULT_DATA.rooms),
        gallery: Array.isArray(parsed.gallery) ? parsed.gallery : clone(DEFAULT_DATA.gallery),
        residents: Array.isArray(parsed.residents) ? parsed.residents : clone(DEFAULT_DATA.residents),
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : clone(DEFAULT_DATA.inquiries),
        notices: Array.isArray(parsed.notices) ? parsed.notices : clone(DEFAULT_DATA.notices),
        menu: Array.isArray(parsed.menu) ? parsed.menu : clone(DEFAULT_DATA.menu)
      };
    } catch (err) {
      console.warn('Failed to load PG store, using defaults:', err);
      return clone(DEFAULT_DATA);
    }
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent('pgstore:updated', { detail: data }));
    return data;
  }

  function reset() {
    const seeded = clone(DEFAULT_DATA);
    save(seeded);
    return seeded;
  }

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function formatINR(amount) {
    const n = Number(amount) || 0;
    return '₹' + n.toLocaleString('en-IN');
  }

  function isAdminLoggedIn() {
    return sessionStorage.getItem(AUTH_KEY) === '1' || localStorage.getItem(AUTH_KEY) === '1';
  }

  function setAdminLoggedIn(flag, remember) {
    if (flag) {
      sessionStorage.setItem(AUTH_KEY, '1');
      if (remember) localStorage.setItem(AUTH_KEY, '1');
    } else {
      sessionStorage.removeItem(AUTH_KEY);
      localStorage.removeItem(AUTH_KEY);
    }
  }

  global.PGStore = {
    STORAGE_KEY,
    DEFAULT_DATA,
    load,
    save,
    reset,
    uid,
    formatINR,
    isAdminLoggedIn,
    setAdminLoggedIn
  };
})(window);
