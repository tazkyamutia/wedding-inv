/**
 * Satu pintu untuk "Pakai template": selalu ke dasbor dengan form buat undangan
 * yang sudah memilih template tersebut. Bila belum masuk, ProtectedRoute
 * mengarahkan ke /masuk lalu kembali ke sini setelah login/daftar.
 */
export const startInvitationPath = (templateSlug: string) => `/app?buat=${encodeURIComponent(templateSlug)}`;
