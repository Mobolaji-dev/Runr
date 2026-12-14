function deadlineAt(daysFromToday, hour, minute = 0) {
  const date = new Date()
  date.setDate(date.getDate() + daysFromToday)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

/** Local design-preview data. No API request or payment behavior is attached. */
export const DEMO_ERRANDS = [
  {
    id: 'errand-open-1',
    title: 'Collect a parcel',
    category: 'PICKUP_DELIVERY',
    price_kobo: 200000,
    deadline: deadlineAt(0, 16),
    meeting_point: 'Campus mailroom',
    dropoff_point: 'Hall B reception',
    description:
      'Collect one small parcel from the mailroom and leave it with the attendant at Hall B reception.',
    status: 'OPEN',
    poster: { id: 'poster-1', full_name: 'Ayo A.', is_verified_student: true },
  },
  {
    id: 'errand-open-2',
    title: 'Buy snacks at the tuck shop',
    category: 'SHOPPING',
    price_kobo: 150000,
    deadline: deadlineAt(0, 18),
    meeting_point: 'New Hall',
    dropoff_point: 'Block C common room',
    description: 'Pick up the snacks from the tuck shop and bring them to the common room.',
    status: 'OPEN',
    poster: { id: 'poster-2', full_name: 'Chidi K.', is_verified_student: true },
  },
  {
    id: 'errand-open-3',
    title: 'Pick up a laundry bag',
    category: 'PICKUP_DELIVERY',
    price_kobo: 180000,
    deadline: deadlineAt(0, 19),
    meeting_point: 'Laundry room',
    dropoff_point: 'Moremi Hall, room 14',
    description: 'Collect the labelled laundry bag and bring it to Moremi Hall.',
    status: 'OPEN',
    poster: { id: 'poster-3', full_name: 'Kemi O.', is_verified_student: true },
  },
  {
    id: 'errand-open-4',
    title: 'Collect a charger',
    category: 'PICKUP_DELIVERY',
    price_kobo: 120000,
    deadline: deadlineAt(0, 20),
    meeting_point: 'Main gate',
    dropoff_point: 'Jaja Hall',
    description: 'Pick up a phone charger from the gate desk.',
    status: 'OPEN',
    poster: { id: 'poster-4', full_name: 'Seyi B.', is_verified_student: true },
  },
  {
    id: 'errand-open-5',
    title: 'Print lecture notes',
    category: 'PRINTING',
    price_kobo: 100000,
    deadline: deadlineAt(1, 10),
    meeting_point: 'Sub printing hub',
    dropoff_point: 'Faculty of Science',
    description: 'Print the lecture notes and bring them to the Faculty of Science.',
    status: 'OPEN',
    poster: { id: 'poster-5', full_name: 'Damilola F.', is_verified_student: true },
  },
  {
    id: 'errand-open-6',
    title: 'Buy stationery',
    category: 'SHOPPING',
    price_kobo: 170000,
    deadline: deadlineAt(1, 12),
    meeting_point: 'Campus bookshop',
    dropoff_point: 'Moremi Hall',
    description: 'Pick up the requested stationery from the campus bookshop.',
    status: 'OPEN',
    poster: { id: 'poster-6', full_name: 'Ibrahim S.', is_verified_student: false },
  },
]

export const DEMO_OFFERS = [
  { id: 'tobi', name: 'Tobi', price_kobo: 250000, kind: 'counteroffer', verified: true },
  { id: 'amara', name: 'Amara', price_kobo: 200000, kind: 'accepted', verified: true },
]

export function findDemoErrand(id) {
  return DEMO_ERRANDS.find((errand) => String(errand.id) === String(id)) || DEMO_ERRANDS[0]
}
