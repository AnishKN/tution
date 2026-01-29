// utils/idGenerator.js

/**
 * Generate unique user ID based on center name
 * @param {String} centerName - Name of the tuition center
 * @returns {String} Generated user ID
 */
const generateUserId = (centerName) => {
  // Remove special characters and spaces
  const cleaned = centerName.toLowerCase().replace(/[^a-z0-9]/g, '');
  
  // Take first 6 characters
  const prefix = cleaned.substring(0, 6);
  
  // Generate 3 random digits
  const suffix = Math.floor(100 + Math.random() * 900);
  
  return `${prefix}${suffix}`;
};

/**
 * Generate secure random password
 * @param {Number} length - Length of password (default: 10)
 * @returns {String} Generated password
 */
const generatePassword = (length = 10) => {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const special = '!@#$%^&*';
  
  const allChars = uppercase + lowercase + numbers + special;
  
  let password = '';
  
  // Ensure at least one of each type
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += special[Math.floor(Math.random() * special.length)];
  
  // Fill remaining length with random characters
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

module.exports = {
  generateUserId,
  generatePassword
};
