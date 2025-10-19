export const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };
  
  export const validatePassword = (password) => {
    return password.length >= 6;
  };
  
  export const validateUpbId = (id) => {
    return /^\d{6,8}$/.test(id);
  };
  
  export const validateVehiclePlate = (plate) => {
    // Formato colombiano: ABC123 o ABC12D
    return /^[A-Z]{3}\d{2}[A-Z\d]$/.test(plate.toUpperCase());
  };
  
  export const validateForm = (data, rules) => {
    const errors = {};
    
    Object.keys(rules).forEach(field => {
      const rule = rules[field];
      const value = data[field];
      
      if (rule.required && !value) {
        errors[field] = `${field} es requerido`;
      }
      
      if (rule.minLength && value && value.length < rule.minLength) {
        errors[field] = `Mínimo ${rule.minLength} caracteres`;
      }
      
      if (rule.maxLength && value && value.length > rule.maxLength) {
        errors[field] = `Máximo ${rule.maxLength} caracteres`;
      }
      
      if (rule.pattern && value && !rule.pattern.test(value)) {
        errors[field] = rule.message || 'Formato inválido';
      }
      
      if (rule.custom && value) {
        const customError = rule.custom(value);
        if (customError) {
          errors[field] = customError;
        }
      }
    });
    
    return errors;
  };