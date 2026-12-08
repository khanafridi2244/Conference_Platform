export interface ContactFormFields {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}

export const validateContactFields = (fields: ContactFormFields): string | null => {
  const firstName = fields.firstName.trim();
  const phone = fields.phone.trim();
  const email = fields.email.trim();

  if (firstName.length < 2) {
    return 'Please enter your first name (at least 2 characters).';
  }

  const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
  if (!phone || !phoneRegex.test(phone)) {
    return 'Please enter a valid phone number.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return 'Please enter a valid email address.';
  }

  return null;
};
