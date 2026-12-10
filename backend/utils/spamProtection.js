export function isHoneypotTriggered(value) {
  return typeof value === 'string' && value.trim().length > 0;
}
