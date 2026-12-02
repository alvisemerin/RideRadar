export type ModelId = "sedan" | "suv" | "auto" | "bike";

export interface VehicleModel {
  id: ModelId;
  name: string;
  url: string;
  /** real-world length used to scale the normalised model */
  lengthM: number;
  /** rotation (radians) that makes the model's nose point along +X */
  yaw: number;
  category: string;
  typical: string;
  seats: string;
}

export const VEHICLE_MODELS: VehicleModel[] = [
  { id: "sedan", name: "Sedan", url: "/manus-storage/sedan_ae9043e3.glb", lengthM: 3.99, yaw: 0, category: "Mini / Sedan cab", typical: "Uber Go / Premier, Ola Mini / Prime Sedan, Rapido Cab", seats: "4 passengers" },
  { id: "suv", name: "SUV", url: "/manus-storage/suv_93817d9a.glb", lengthM: 4.74, yaw: 0, category: "SUV / XL cab", typical: "UberXL, Ola Prime SUV, Namma Yatri XL Cab", seats: "6 passengers" },
  { id: "auto", name: "Auto-rickshaw", url: "/manus-storage/auto_d3c882f5.glb", lengthM: 2.64, yaw: 0, category: "Three-wheeler", typical: "Uber Auto, Ola Auto, Rapido Auto, Namma Yatri", seats: "3 passengers" },
  { id: "bike", name: "Bike taxi", url: "/manus-storage/bike_84b4a35d.glb", lengthM: 2.0, yaw: Math.PI / 2, category: "Two-wheeler", typical: "Uber Moto, Ola Bike, Rapido Bike", seats: "1 passenger" },
];
