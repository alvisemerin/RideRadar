/**
 * Ride apps operating in India, with store ratings, products and coverage verified
 * on 29 Nov 2026 from official store listings and operator/government sources.
 */
import type { Place } from "../lib/api";

export type VehicleClass = "bike" | "auto" | "mini" | "sedan" | "suv";

export const VEHICLE_CLASSES: { id: VehicleClass; label: string; seats: string }[] = [
  { id: "bike", label: "Bike", seats: "1 rider" },
  { id: "auto", label: "Auto", seats: "3 seats" },
  { id: "mini", label: "Mini", seats: "4 seats" },
  { id: "sedan", label: "Sedan", seats: "4 seats" },
  { id: "suv", label: "SUV / XL", seats: "6 seats" },
];

export interface Provider {
  id: string;
  name: string;
  color: string;
  text: string;
  products: Partial<Record<VehicleClass, string>>;
  /** other services listed by the operator */
  more: string;
  play?: { rating?: number; reviews: string; pkg: string };
  appStore?: { rating?: number; ratings: string; id: string };
  website: string;
  model: string;
  /** cities named by the operator; undefined = broad national coverage */
  cities?: string[];
  coverage: string;
  /** whether the operator documents a link that pre-fills pickup and drop */
  prefill: "full" | "partner" | "none";
}

export const PROVIDERS: Provider[] = [
  {
    id: "uber", name: "Uber", color: "#000000", text: "#ffffff",
    products: { bike: "Uber Bike", auto: "Uber Auto", mini: "UberX", sedan: "Premier", suv: "UberXL" },
    more: "Airport rides, Intercity, Rentals, Reserve; exact products vary by city",
    play: { rating: 4.5, reviews: "1.68 crore", pkg: "com.ubercab" }, appStore: { rating: 4.8, ratings: "2.9M", id: "368677368" },
    website: "https://m.uber.com/", model: "Service fee per trip; subscription model for auto drivers",
    coverage: "225 Indian cities", prefill: "full",
  },
  {
    id: "ola", name: "Ola", color: "#9acd32", text: "#111111",
    products: { bike: "Bike Taxi", auto: "Auto", mini: "Mini", sedan: "Prime Sedan", suv: "Prime SUV" },
    more: "Prime Plus, Rentals, Outstation, Parcel",
    play: { rating: 4.2, reviews: "35.6 lakh", pkg: "com.olacabs.customer" }, appStore: { rating: 4.6, ratings: "1.8M", id: "539179365" },
    website: "https://book.olacabs.com/", model: "0% commission; drivers pay a plan fee",
    coverage: "200+ Indian cities", prefill: "partner",
  },
  {
    id: "rapido", name: "Rapido", color: "#f9c80e", text: "#111111",
    products: { bike: "Bike", auto: "Auto", mini: "Cab" },
    more: "Bike Lite, Bike Metro, Auto Share, Auto Pet, Parcel, metro tickets",
    play: { rating: 4.8, reviews: "52.3 lakh", pkg: "com.rapido.passenger" }, appStore: { rating: 4.8, ratings: "3.1M", id: "1198464606" },
    website: "https://www.rapido.bike/", model: "Subscription (SaaS) fee for captains",
    coverage: "500+ Indian cities", prefill: "none",
  },
  {
    id: "nammayatri", name: "Namma Yatri", color: "#16a34a", text: "#ffffff",
    products: { auto: "Auto", mini: "Cab" },
    more: "Auto and cab rentals, metro tickets, intercity bus booking",
    play: { reviews: "4.92 lakh", pkg: "in.juspay.nammayatri" }, appStore: { rating: 4.9, ratings: "199K", id: "1637429831" },
    website: "https://nammayatri.in/", model: "Zero commission; 100% fare to driver",
    cities: ["Bengaluru", "Bangalore", "Delhi", "Chennai", "Hyderabad", "Kochi", "Mysuru", "Mysore", "Tumakuru", "Tumkur"],
    coverage: "Bengaluru, Delhi, Chennai, Hyderabad, Kochi, Mysuru, Tumakuru", prefill: "none",
  },
  {
    id: "indrive", name: "inDrive", color: "#c1f11d", text: "#111111",
    products: { mini: "City ride" },
    more: "Intercity, Courier, Freight; you offer the fare",
    play: { rating: 4.8, reviews: "1.65 crore", pkg: "sinet.startup.inDriver" }, appStore: { ratings: "", id: "780125801" },
    website: "https://indrive.com/", model: "You offer a fare; drivers pay a service fee",
    cities: ["Delhi", "Gurugram", "Gurgaon", "Noida", "Ghaziabad", "Faridabad", "Mumbai", "Thane", "Lucknow", "Kolkata", "Chennai", "Chandigarh", "Pune", "Ahmedabad", "Surat", "Ludhiana", "Jaipur", "Bhopal"],
    coverage: "Delhi NCR, Mumbai, Lucknow, Kolkata, Chennai, Chandigarh, Pune, Ahmedabad, Surat, Ludhiana, Jaipur, Bhopal", prefill: "none",
  },
  {
    id: "bharattaxi", name: "Bharat Taxi", color: "#ea580c", text: "#ffffff",
    products: { bike: "Bike", auto: "Auto", mini: "Cab Mini", sedan: "Cab Sedan", suv: "Cab XL" },
    more: "Auto Priority, Cab Priority, Intercity, Rentals, Metro in select cities",
    play: { rating: 4.7, reviews: "48.7K", pkg: "in.mobility.bharatTaxi" }, appStore: { rating: 4.8, ratings: "21K", id: "6755764004" },
    website: "https://bharattaxiapp.com/", model: "Driver-owned cooperative, zero commission",
    cities: ["Delhi", "Gurugram", "Gurgaon", "Noida", "Ahmedabad", "Rajkot", "Somnath", "Dwarka", "Lucknow", "Chandigarh", "Mumbai", "Jaipur", "Pune"],
    coverage: "Delhi-NCR, Ahmedabad, Rajkot, Somnath, Dwarka; PIB (Aug 2026) also reports rides in Lucknow, Chandigarh, Mumbai, Jaipur and Pune", prefill: "none",
  },
  {
    id: "meru", name: "Meru", color: "#1d4ed8", text: "#ffffff",
    products: { mini: "Hatchback", sedan: "Sedan", suv: "SUV" },
    more: "Airport, Rentals, Outstation",
    play: { rating: 3.9, reviews: "71.2K", pkg: "com.winit.merucab" }, appStore: { rating: 2.5, ratings: "423", id: "673009740" },
    website: "https://www.meru.in/", model: "Taxi operator; airport, local and outstation",
    cities: ["Bengaluru", "Bangalore", "Delhi", "Hyderabad", "Mumbai", "Pune", "Ahmedabad", "Jaipur", "Chennai", "Kolkata"],
    coverage: "Bengaluru, Delhi, Hyderabad, Mumbai, Pune, Ahmedabad, Jaipur, Chennai, Kolkata", prefill: "none",
  },
  {
    id: "yatrisathi", name: "Yatri Sathi", color: "#0369a1", text: "#ffffff",
    products: { bike: "Bike", mini: "Cab" },
    more: "Outstation, hourly rentals, parcels, bus tracking and tickets",
    play: { reviews: "", pkg: "in.juspay.jatrisaathi" }, appStore: { rating: 4.9, ratings: "41K", id: "6451491581" },
    website: "https://yatrisathi.in/", model: "Govt. of West Bengal app; zero commission",
    cities: ["Kolkata", "Siliguri", "Durgapur", "Asansol"],
    coverage: "Kolkata, Siliguri, Durgapur, Asansol", prefill: "none",
  },
];

/** Apps whose named coverage includes this place (national apps always included). */
export function providersFor(p: Place): Provider[] {
  const hay = `${p.locality ?? ""} ${p.district ?? ""} ${p.address}`.toLowerCase();
  return PROVIDERS.filter((x) => !x.cities || x.cities.some((c) => hay.includes(c.toLowerCase())));
}

export const playUrl = (p: Provider) => (p.play ? `https://play.google.com/store/apps/details?id=${p.play.pkg}` : p.website);
export const appStoreUrl = (p: Provider) => (p.appStore ? `https://apps.apple.com/in/app/id${p.appStore.id}` : p.website);

export const DRIVER_PHRASES: Record<string, { en: string; local: string }[]> = {
  hi: [{ en: "Please use the meter", local: "कृपया मीटर से चलिए" }, { en: "Please stop here", local: "यहीं रोक दीजिए" }, { en: "How much to this place?", local: "यहाँ तक कितना लगेगा?" }],
  mr: [{ en: "Please use the meter", local: "कृपया मीटरने चला" }, { en: "Please stop here", local: "इथे थांबवा" }, { en: "How much to this place?", local: "इथपर्यंत किती होतील?" }],
  kn: [{ en: "Please use the meter", local: "ದಯವಿಟ್ಟು ಮೀಟರ್ ಹಾಕಿ" }, { en: "Please stop here", local: "ಇಲ್ಲಿ ನಿಲ್ಲಿಸಿ" }, { en: "How much to this place?", local: "ಇಲ್ಲಿಗೆ ಎಷ್ಟು ಆಗುತ್ತೆ?" }],
  ta: [{ en: "Please use the meter", local: "தயவுசெய்து மீட்டர் போடுங்கள்" }, { en: "Please stop here", local: "இங்கே நிறுத்துங்கள்" }, { en: "How much to this place?", local: "இங்கே போக எவ்வளவு?" }],
  te: [{ en: "Please use the meter", local: "దయచేసి మీటర్ వేయండి" }, { en: "Please stop here", local: "ఇక్కడ ఆపండి" }, { en: "How much to this place?", local: "ఇక్కడికి ఎంత అవుతుంది?" }],
  bn: [{ en: "Please use the meter", local: "দয়া করে মিটারে চলুন" }, { en: "Please stop here", local: "এখানে থামান" }, { en: "How much to this place?", local: "এখানে যেতে কত লাগবে?" }],
  ml: [{ en: "Please use the meter", local: "ദയവായി മീറ്റർ ഇടൂ" }, { en: "Please stop here", local: "ഇവിടെ നിർത്തൂ" }, { en: "How much to this place?", local: "ഇവിടേക്ക് എത്ര ആകും?" }],
  gu: [{ en: "Please use the meter", local: "કૃપા કરીને મીટર ચાલુ કરો" }, { en: "Please stop here", local: "અહીં ઊભી રાખો" }, { en: "How much to this place?", local: "અહીં સુધી કેટલા થશે?" }],
};
