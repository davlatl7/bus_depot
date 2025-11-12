/**
 * Отладочные функции для тестирования аутентификации
 * Включите этот файл в index.html для отладки
 */

// Файл для отладки приложения
console.log("Debug script loaded");

// Функция для проверки состояния локального хранилища
window.checkStorage = function() {
  console.log("LocalStorage contents:");
  console.log("Token:", localStorage.getItem("token"));
  console.log("User:", localStorage.getItem("user"));
};

// Функция для очистки локального хранилища
window.clearStorage = function() {
  localStorage.clear();
  console.log("LocalStorage cleared");
  window.location.href = "/login";
};

// Функция для установки тестового пользователя с ролью
window.setTestUser = function(role) {
  const user = {
    id: 1,
    fullName: "Иван Петрович",
    email: "test@example.com",
    role: role,
    status: "active"
  };
  
  localStorage.setItem("token", "test_token_" + Date.now());
  localStorage.setItem("user", JSON.stringify(user));
  console.log(`Установлен тестовый пользователь с ролью: ${role}`);
  window.location.reload();
};

// Отладочные функции для различных ролей
window.setDriver = function() {
  window.setTestUser("driver");
};

window.setDirector = function() {
  window.setTestUser("director");
};

window.setMaster = function() {
  window.setTestUser("mechanic");
};

// Вызываем проверку хранилища при загрузке
window.checkStorage(); 