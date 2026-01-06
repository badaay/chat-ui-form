import type { FormConfig } from '../types/form';

// Validation functions
const validateEmail = (email: string): string | null => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Mohon masukkan alamat email yang valid';
  return null;
};

const validatePhone = (phone: string): string | null => {
  if (!phone) return null;
  const re = /^[0-9+\-\s()]*$/;
  if (!re.test(phone)) return 'Format nomor telepon tidak valid';
  return null;
};

const validateRequired = (value: string, fieldName: string): string | null => {
  if (!value.trim()) return `${fieldName} tidak boleh kosong`;
  return null;
};

export const PROFILE_FORM: FormConfig = {
  id: 'profile',
  name: 'Profil Pengguna',
  description: 'Formulir untuk membuat profil pengguna baru',
  completionMessage: 'Terima kasih! Profil Anda telah berhasil dibuat!',
  initialData: {
    fullName: '',
    email: '',
    phone: '',
    birthDate: '',
    address: ''
  },
  steps: [
    {
      field: 'fullName',
      question: 'Siapa nama lengkap Anda?',
      type: 'text',
      required: true,
      validation: (value) => validateRequired(value, 'Nama lengkap')
    },
    {
      field: 'email',
      question: 'Apa alamat email Anda?',
      type: 'email',
      required: true,
      validation: (value) => {
        const requiredError = validateRequired(value, 'Email');
        if (requiredError) return requiredError;
        return validateEmail(value);
      }
    },
    {
      field: 'phone',
      question: 'Berapa nomor telepon Anda? (contoh: +628123456789)',
      type: 'tel',
      required: false,
      validation: validatePhone
    },
    {
      field: 'birthDate',
      question: 'Tanggal berapa tanggal lahir Anda? (format: YYYY-MM-DD)',
      type: 'date',
      required: true,
      validation: (value) => validateRequired(value, 'Tanggal lahir')
    },
    {
      field: 'address',
      question: 'Apa alamat lengkap Anda?',
      type: 'text',
      required: true,
      validation: (value) => validateRequired(value, 'Alamat')
    }
  ]
};

// Customer Feedback Form
export const FEEDBACK_FORM: FormConfig = {
  id: 'feedback',
  name: 'Customer Feedback',
  description: 'Bantu kami meningkatkan layanan dengan memberikan masukan Anda',
  completionMessage: 'Terima kasih atas masukan berharga Anda!',
  initialData: {
    satisfaction: '',
    productUsed: '',
    rating: '',
    improvement: '',
    contactBack: ''
  },
  steps: [
    {
      field: 'satisfaction',
      question: 'Seberapa puas Anda dengan layanan kami?',
      type: 'text',
      required: true,
      validation: (value) => validateRequired(value, 'Tingkat kepuasan')
    },
    {
      field: 'productUsed',
      question: 'Produk atau layanan apa yang Anda gunakan?',
      type: 'text',
      required: true,
      validation: (value) => validateRequired(value, 'Produk atau layanan')
    },
    {
      field: 'rating',
      question: 'Beri nilai dari 1-10 untuk pengalaman Anda:',
      type: 'number',
      required: true,
      validation: (value) => {
        const requiredError = validateRequired(value, 'Rating');
        if (requiredError) return requiredError;
        const num = parseInt(value);
        if (isNaN(num) || num < 1 || num > 10) return 'Mohon beri nilai antara 1 sampai 10';
        return null;
      }
    },
    {
      field: 'improvement',
      question: 'Apa yang bisa kami perbaiki?',
      type: 'text',
      required: false
    },
    {
      field: 'contactBack',
      question: 'Bolehkah kami menghubungi Anda untuk informasi lebih lanjut? (Ya/Tidak)',
      type: 'text',
      required: false,
      validation: (value) => {
        if (value && !/^(ya|tidak|Ya|Tidak|YA|TIDAK)$/i.test(value)) {
          return 'Mohon jawab dengan Ya atau Tidak';
        }
        return null;
      }
    }
  ]
};

// Form configurations
export const FORM_CONFIGS = {
  profile: PROFILE_FORM,
  feedback: FEEDBACK_FORM
};
