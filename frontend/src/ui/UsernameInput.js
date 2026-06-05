export function initUsernameInput(progress) {
  const input = document.getElementById('username-input');
  if (!input) return;

  // Load saved username
  if (progress.username && progress.username !== 'New_Instance') {
    input.value = progress.username;
  }

  // Save on change
  input.addEventListener('input', () => {
    progress.username = input.value.trim() || 'New_Instance';
  });

  // Blinking cursor toggle with input focus
  const cursor = document.querySelector('.input-cursor');
  if (cursor) {
    input.addEventListener('focus', () => { cursor.style.display = 'none'; });
    input.addEventListener('blur', () => { cursor.style.display = ''; });
  }
}

export function getUsername(progress) {
  return progress.username || 'New_Instance';
}
