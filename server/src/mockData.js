// Mock data for development and testing

export const MOCK_HOSPITALS = [
  {
    id: 1,
    name: "City General Hospital",
    latitude: 28.6139,
    longitude: 77.2090,
    address: "New Delhi, Delhi 110001",
    phone: "+91-11-23456789",
    emergency: true,
    rating: 4.2
  },
  {
    id: 2,
    name: "Apollo Hospital",
    latitude: 28.5520,
    longitude: 77.2689,
    address: "Noida, Uttar Pradesh 201301",
    phone: "+91-120-2345678",
    emergency: true,
    rating: 4.5
  }
];

export const MOCK_AMBULANCES = [
  {
    id: 1,
    driverName: "Raj Kumar",
    vehicleNumber: "DL-01-AB-1234",
    phone: "+91-9876543210",
    location: { latitude: 28.6139, longitude: 77.2090 },
    status: "available"
  },
  {
    id: 2,
    driverName: "Amit Singh",
    vehicleNumber: "UP-16-CD-5678",
    phone: "+91-9876543211",
    location: { latitude: 28.5520, longitude: 77.2689 },
    status: "busy"
  }
];
