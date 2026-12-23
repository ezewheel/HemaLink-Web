// La misma regla que la API para contraseñas nuevas: de 8 a 72 caracteres y como mucho 72 bytes,
// porque BCrypt ignora lo que sigue. Una letra con tilde ocupa 2 bytes; algunos símbolos, más.
export const PASSWORD_HINT = "8 to 72 characters. Accented letters and symbols may count as more than one.";
export const PASSWORD_ERROR = "Password must have 8 to 72 characters (accented letters and symbols may count as more than one).";

export const isValidNewPassword = (password) =>
  password.length >= 8 && new TextEncoder().encode(password).length <= 72;
