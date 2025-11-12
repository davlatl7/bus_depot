// Script to selectively clear localStorage
// This script preserves authentication data if the preserveAuth parameter is set
const urlParams = new URLSearchParams(window.location.search);
const preserveAuth = urlParams.get('preserveAuth') === 'true';

if (preserveAuth) {
  // Save authentication data
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  // Clear everything else
  localStorage.clear();
  
  // Restore authentication data
  if (token) localStorage.setItem('token', token);
  if (user) localStorage.setItem('user', user);
  
  console.log('localStorage has been cleared (preserving authentication data)');
} else {
  // Clear everything
  localStorage.clear();
  console.log('localStorage has been completely cleared');
}
