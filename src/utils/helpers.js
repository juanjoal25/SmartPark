export const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  export const getAvailabilityPercentage = (available, total) => {
    if (total === 0) return 0;
    return Math.round((available / total) * 100);
  };
  
  export const getCellStatus = (cell) => {
    return cell.estado === 'ocupado' || cell.state === 'occupied' 
      ? 'occupied' 
      : 'available';
  };
  
  export const filterCellsByType = (cells, type) => {
    if (type === 'all') return cells;
    return Object.entries(cells).filter(([_, cell]) => cell.tipo === type);
  };
  
  export const searchCells = (cells, query) => {
    if (!query) return cells;
    
    const lowerQuery = query.toLowerCase();
    return Object.entries(cells).filter(([id, cell]) => 
      id.toLowerCase().includes(lowerQuery) ||
      cell.vehicle?.toLowerCase().includes(lowerQuery)
    );
  };
  
  export const groupCellsByType = (cells) => {
    const grouped = {
      regular: { available: 0, occupied: 0 },
      pmr: { available: 0, occupied: 0 },
      eléctrico: { available: 0, occupied: 0 }
    };
  
    Object.values(cells).forEach(cell => {
      const status = getCellStatus(cell);
      if (grouped[cell.tipo]) {
        grouped[cell.tipo][status]++;
      }
    });
  
    return grouped;
  };