/* The 12 job types, example jobs for each, and their drawn illustrations. */
export const CATEGORIES = [
  'Home Services',
  'Repairs',
  'Beauty & Fashion',
  'Cleaning',
  'Transport',
  'Food',
  'Events',
  'Creative',
  'Technology',
  'Education',
  'Care',
  'Other',
]
export const EXAMPLES = {
  'Home Services':
    'Carpentry, plumbing, electrical work, painting, tiling, welding, roofing, gardening, installations, fumigation',
  Repairs:
    'Phone repair, laptop repair, car repair, generator repair, appliance repair, AC repair, furniture repair, shoe repair',
  'Beauty & Fashion':
    'Makeup, hairstyling, wig installation, braiding, nails, lashes, barbing, tailoring, personal shopping, styling',
  Cleaning:
    'House cleaning, office cleaning, laundry, deep cleaning, post-construction cleaning, carpet cleaning, house help',
  Transport:
    'Driving, deliveries, courier services, moving, relocation, airport pickup, errands, market runs, dispatch',
  Food: 'Catering, baking, private chefs, meal prep, small chops, cakes, drinks and cocktails, grilling',
  Events: 'Event planning, photography, videography, decoration, DJs, MCs, live bands, ushering, rentals',
  Creative:
    'Graphic design, illustration, writing, video editing, branding, animation, music production, voice-over',
  Technology:
    'App development, web design, IT support, software development, data work, CCTV and network installation',
  Education:
    'Tutoring, music lessons, language lessons, exam prep, driving lessons, professional training, coaching',
  Care: 'Childcare, elder care, pet care, massage, personal training, nannies, home nursing support',
  Other: 'Anything that does not fit anywhere else',
}
const SVGS = {
  'Home Services':
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F3E7D3"/><rect x="26" y="146" width="148" height="22" rx="3" fill="#E8C9A0" stroke="#1C1C1A" stroke-width="4"/><rect x="96" y="96" width="8" height="52" rx="2" fill="#B04A12"/><rect x="88" y="90" width="24" height="9" rx="2" fill="#B04A12"/><g transform="rotate(-38 118 52)"><rect x="112" y="40" width="12" height="92" rx="4" fill="#E8C9A0" stroke="#1C1C1A" stroke-width="4"/><rect x="82" y="22" width="62" height="26" rx="5" fill="#1C1C1A"/></g></svg>',
  Repairs:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F6E4DA"/><rect x="92" y="70" width="16" height="100" rx="6" fill="#1C1C1A" transform="rotate(35 100 120)"/><circle cx="132" cy="62" r="30" fill="#1C1C1A"/><rect x="120" y="30" width="24" height="30" fill="#F6E4DA" transform="rotate(35 132 62)"/></svg>',
  'Beauty & Fashion':
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F7E3DD"/><rect x="84" y="100" width="32" height="64" rx="4" fill="#1C1C1A"/><rect x="88" y="62" width="24" height="40" fill="#B04A12"/><path d="M88 62 L100 30 L112 62 Z" fill="#B04A12"/></svg>',
  Cleaning:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#ECE9E2"/><path d="M60 90 H140 L130 170 H70 Z" fill="#1C1C1A"/><path d="M60 90 a40 40 0 0 1 80 0" fill="none" stroke="#1C1C1A" stroke-width="7"/><circle cx="62" cy="52" r="12" fill="none" stroke="#B04A12" stroke-width="5"/><circle cx="92" cy="34" r="8" fill="none" stroke="#B04A12" stroke-width="5"/><circle cx="140" cy="50" r="10" fill="none" stroke="#B04A12" stroke-width="5"/></svg>',
  Food: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F6E8D2"/><rect x="46" y="98" width="108" height="62" rx="10" fill="#B04A12"/><rect x="38" y="88" width="124" height="14" rx="6" fill="#1C1C1A"/><rect x="28" y="116" width="18" height="10" rx="4" fill="#1C1C1A"/><rect x="154" y="116" width="18" height="10" rx="4" fill="#1C1C1A"/><path d="M76 74 q-10 -14 0 -26 M104 74 q-10 -14 0 -26 M132 74 q-10 -14 0 -26" fill="none" stroke="#1C1C1A" stroke-width="5" stroke-linecap="round"/></svg>',
  Events:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F1E8DE"/><circle cx="76" cy="76" r="30" fill="#B04A12"/><circle cx="126" cy="64" r="26" fill="#1C1C1A"/><path d="M76 106 q-8 30 8 62 M126 90 q8 36 -6 78" fill="none" stroke="#1C1C1A" stroke-width="4"/><circle cx="160" cy="130" r="5" fill="#B04A12"/><circle cx="36" cy="140" r="5" fill="#1C1C1A"/></svg>',
  Technology:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#E9E6DF"/><rect x="44" y="54" width="112" height="76" rx="8" fill="#1C1C1A"/><rect x="54" y="64" width="92" height="56" rx="3" fill="#FFFFFF"/><path d="M26 140 H174 L164 154 H36 Z" fill="#1C1C1A"/><path d="M70 82 H112 M70 94 H130 M70 106 H98" stroke="#B04A12" stroke-width="5" stroke-linecap="round"/></svg>',
  Education:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F2EADA"/><rect x="40" y="64" width="120" height="86" rx="6" fill="#FFFFFF"/><path d="M100 64 V150" stroke="#1C1C1A" stroke-width="4"/><path d="M54 90 H88 M54 106 H88 M112 90 H146" stroke="#1C1C1A" stroke-width="4"/></svg>',
  Other:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#EDE8DF"/><g transform="translate(-9,-9) scale(1.85)" fill="#1C1C1A"><circle cx="44" cy="48" r="6"/><circle cx="49" cy="37" r="6"/><circle cx="59" cy="31" r="6"/><circle cx="70" cy="34" r="6"/><circle cx="77" cy="43" r="6"/><circle cx="74" cy="54" r="6"/><circle cx="66" cy="62" r="6"/><circle cx="60" cy="72" r="6"/><circle cx="60" cy="92" r="8" fill="#B04A12"/></g></svg>',
  Transport:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#EEE6DA"/><path d="M30 128 V112 Q30 98 44 96 L62 70 Q66 64 74 64 H128 Q136 64 140 70 L158 96 Q172 98 172 112 V128 Z" fill="#B04A12"/><path d="M70 72 H98 V96 H58 Z M106 72 H128 L146 96 H106 Z" fill="#FFFFFF"/><circle cx="64" cy="132" r="15" fill="#1C1C1A" stroke="#FFFFFF" stroke-width="4"/><circle cx="138" cy="132" r="15" fill="#1C1C1A" stroke="#FFFFFF" stroke-width="4"/></svg>',
  Care: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F6E1DD"/><path d="M100 160 C40 118 36 76 62 62 C80 52 94 62 100 74 C106 62 120 52 138 62 C164 76 160 118 100 160 Z" fill="#B04A12"/><path d="M70 92 H92 M92 92 V76 M92 92 V108" stroke="#FFFFFF" stroke-width="0"/><circle cx="100" cy="100" r="16" fill="#FFFFFF"/><path d="M100 90 V110 M90 100 H110" stroke="#1C1C1A" stroke-width="6" stroke-linecap="round"/></svg>',
  Creative:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F4E6DC"/><path d="M100 40 C50 40 30 80 40 118 C48 150 90 164 118 150 C132 142 120 124 132 116 C150 104 170 112 170 90 C170 60 140 40 100 40 Z" fill="#1C1C1A"/><circle cx="74" cy="82" r="10" fill="#B04A12"/><circle cx="104" cy="66" r="10" fill="#FFFFFF"/><circle cx="138" cy="80" r="10" fill="#B04A12"/><circle cx="70" cy="116" r="10" fill="#E8C9A0"/></svg>',
}
export const illustration = (cat) => 'data:image/svg+xml;utf8,' + encodeURIComponent(SVGS[cat] || SVGS.Other)
export const illustrationBg = (cat) =>
  ((SVGS[cat] || SVGS.Other).match(/fill="(#[0-9A-Fa-f]+)"/) || [])[1] || '#EDE8DF'
