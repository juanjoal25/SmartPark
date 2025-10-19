import { MAP_CONFIG } from './constants';

export const scaleCoordinates = (x, y) => {
  return {
    x: (x / 100) * MAP_CONFIG.WIDTH,
    y: (y / 100) * MAP_CONFIG.HEIGHT
  };
};

export const calculateDistance = (x1, y1, x2, y2) => {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
};

export const findNearestCell = (targetX, targetY, cells) => {
  let nearest = null;
  let minDistance = Infinity;

  Object.entries(cells).forEach(([id, cell]) => {
    const { x, y } = scaleCoordinates(cell.pos_x, cell.pos_y);
    const distance = calculateDistance(targetX, targetY, x, y);
    
    if (distance < minDistance) {
      minDistance = distance;
      nearest = { id, ...cell };
    }
  });

  return nearest;
};

export const getCellsByArea = (cells, startX, startY, endX, endY) => {
  return Object.entries(cells).filter(([_, cell]) => {
    const { x, y } = scaleCoordinates(cell.pos_x, cell.pos_y);
    return x >= startX && x <= endX && y >= startY && y <= endY;
  });
};