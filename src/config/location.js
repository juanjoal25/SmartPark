// COORDENADAS REALES - UNIVERSIDAD UPB MEDELLÍN - BLOQUE 18

// Ubicación exacta del Bloque 18 - Universidad Pontificia Bolivariana
export const PARKING_LOCATION = {
  lat: 6.243024,  // Latitud real del Bloque 18 UPB
  lng: -75.590553, // Longitud real del Bloque 18 UPB
  name: "Parqueadero Bloque 18 - UPB",
  address: "Circular 1 #70-01, Medellín, Antioquia, Colombia",
  campus: "Universidad Pontificia Bolivariana",
  block: "Bloque 18"
};

// Radio del geofence (en metros) - 100 metros alrededor del bloque
export const GEOFENCE_RADIUS = 100;

// Calcular distancia entre dos puntos usando fórmula de Haversine
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Radio de la tierra en metros
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c; // Distancia en metros
};

// Formatear distancia para mostrar
export const formatDistance = (meters) => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
};

// Estimar tiempo de viaje (promedio 30 km/h en Medellín considerando tráfico)
export const estimateTravelTime = (meters) => {
  const kmPerHour = 30; // Velocidad promedio en Medellín
  const hours = (meters / 1000) / kmPerHour;
  return Math.ceil(hours * 60); // Retorna minutos
};

// Verificar si está dentro del geofence
export const isInGeofence = (userLat, userLng) => {
  const distance = calculateDistance(
    userLat,
    userLng,
    PARKING_LOCATION.lat,
    PARKING_LOCATION.lng
  );
  return distance <= GEOFENCE_RADIUS;
};

// Generar URL para Google Maps con destino al Bloque 18 UPB
export const getGoogleMapsUrl = () => {
  return `https://www.google.com/maps/dir/?api=1&destination=${PARKING_LOCATION.lat},${PARKING_LOCATION.lng}&destination_place_id=ChIJK7_vWLmBRo4RuTqOkLqC0wI`;
};

// Generar URL para Waze
export const getWazeUrl = () => {
  return `https://waze.com/ul?ll=${PARKING_LOCATION.lat},${PARKING_LOCATION.lng}&navigate=yes&zoom=17`;
};

// Generar URL para Apple Maps
export const getAppleMapsUrl = () => {
  return `https://maps.apple.com/?daddr=${PARKING_LOCATION.lat},${PARKING_LOCATION.lng}&dirflg=d&t=m`;
};

// Información adicional del campus
export const CAMPUS_INFO = {
  name: "Universidad Pontificia Bolivariana",
  shortName: "UPB Medellín",
  city: "Medellín",
  department: "Antioquia",
  country: "Colombia",
  blocks: [
    {
      id: "block_18",
      name: "Bloque 18",
      description: "Edificio de aulas y oficinas",
      floors: 1,
      parkingSpaces: 70,
      lat: 6.243024,
      lng: -75.590553
    }
  ]
};

// Puntos de interés cercanos al Bloque 18
export const NEARBY_LANDMARKS = [
  {
    name: "Entrada Principal UPB",
    lat: 6.243500,
    lng: -75.590000,
    distance: "~100m"
  },
  {
    name: "Biblioteca Central",
    lat: 6.242800,
    lng: -75.590800,
    distance: "~150m"
  },
  {
    name: "Cafetería Central",
    lat: 6.243200,
    lng: -75.590300,
    distance: "~80m"
  }
];