export const PARKING_TYPES = {
    REGULAR: 'regular',
    PMR: 'pmr',
    ELECTRIC: 'eléctrico'
  };
  
  export const PARKING_STATUS = {
    FREE: 'libre',
    OCCUPIED: 'ocupado'
  };
  
  export const USER_ROLES = {
    USER: 'user',
    VISITOR: 'visitor',
    ADMIN: 'admin'
  };
  
  export const FLOORS = ['floor_1', 'floor_2', 'floor_3'];
  
  export const FLOOR_NAMES = {
    floor_1: 'Piso 1',
    floor_2: 'Piso 2',
    floor_3: 'Piso 3'
  };
  
  export const CELL_COLORS = {
    regular: {
      available: '#8b5cf6',
      occupied: '#ef4444'
    },
    pmr: {
      available: '#3b82f6',
      occupied: '#ef4444'
    },
    eléctrico: {
      available: '#10b981',
      occupied: '#ef4444'
    }
  };
  
  export const MAP_CONFIG = {
    WIDTH: 1200,
    HEIGHT: 800,
    CELL_SIZE: 30,
    MIN_ZOOM: 0.5,
    MAX_ZOOM: 3,
    DEFAULT_ZOOM: 1
  };