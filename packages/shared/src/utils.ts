// =============================================================================
// StelaTour ERP - Formatters & Validators
// =============================================================================

import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';
import relativeTimePlugin from 'dayjs/plugin/relativeTime';
import { z } from 'zod';

dayjs.locale('pt-br');
dayjs.extend(relativeTimePlugin);

// ---------- Formatters ----------

export function formatCurrency(value: number, currency = 'BRL'): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
  }).format(value);
}

export function parseCurrency(value: string): number {
  const cleaned = value.replace(/[^\d,-]/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
}

export function formatDate(date: Date | string | null | undefined, format = 'DD/MM/YYYY'): string {
  if (!date) return '';
  return dayjs(date).format(format);
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return '';
  return dayjs(date).format('DD/MM/YYYY HH:mm');
}

export function formatTime(date: Date | string | null | undefined): string {
  if (!date) return '';
  return dayjs(date).format('HH:mm');
}

export function formatDateForInput(date: Date | string | null | undefined): string {
  if (!date) return '';
  return dayjs(date).format('YYYY-MM-DD');
}

export function formatCPF(cpf: string): string {
  const cleaned = cpf.replace(/\D/g, '').slice(0, 11);
  return cleaned
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function formatCNPJ(cnpj: string): string {
  const cleaned = cnpj.replace(/\D/g, '').slice(0, 14);
  return cleaned
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '').slice(0, 11);
  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  }
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }
  return phone;
}

export function formatCEP(cep: string): string {
  const cleaned = cep.replace(/\D/g, '').slice(0, 8);
  return cleaned.replace(/(\d{5})(\d)/, '$1-$2');
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

// ---------- Validators ----------

export const loginSchema = z.object({
  username: z.string().min(1, 'Usuário é obrigatório'),
  password: z.string().min(1, 'Senha é obrigatória'),
  remember: z.boolean().optional(),
});

export const userSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('E-mail inválido'),
  username: z.string().min(3, 'Usuário deve ter pelo menos 3 caracteres'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres').optional(),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const clientSchema = z.object({
  name: z.string().min(2, 'Nome é obrigatório'),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  cpf: z.string().optional(),
  birthDate: z.string().optional(),
});

export const companySchema = z.object({
  name: z.string().min(2, 'Nome da empresa é obrigatório'),
  cnpj: z.string().min(14, 'CNPJ inválido'),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
});

// ---------- CPF / CNPJ validation ----------

export function validateCPF(cpf: string): boolean {
  const cleaned = cpf.replace(/\D/g, '');
  if (cleaned.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cleaned)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(cleaned[i]) * (10 - i);
  let digit = 11 - (sum % 11);
  if (digit > 9) digit = 0;
  if (digit !== parseInt(cleaned[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(cleaned[i]) * (11 - i);
  digit = 11 - (sum % 11);
  if (digit > 9) digit = 0;
  return digit === parseInt(cleaned[10]);
}

export function validateCNPJ(cnpj: string): boolean {
  const cleaned = cnpj.replace(/\D/g, '');
  if (cleaned.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(cleaned)) return false;

  const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  let sum = 0;
  for (let i = 0; i < 12; i++) sum += parseInt(cleaned[i]) * weights1[i];
  let digit = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (digit !== parseInt(cleaned[12])) return false;

  sum = 0;
  for (let i = 0; i < 13; i++) sum += parseInt(cleaned[i]) * weights2[i];
  digit = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  return digit === parseInt(cleaned[13]);
}

// ---------- String helpers ----------

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length - 3) + '...';
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ---------- Date helpers ----------

export function isOverdue(dueDate: Date | string): boolean {
  return dayjs(dueDate).isBefore(dayjs(), 'day');
}

export function daysUntil(date: Date | string): number {
  return dayjs(date).diff(dayjs(), 'day');
}

export function startOfMonth(date?: Date | string): Date {
  return dayjs(date).startOf('month').toDate();
}

export function endOfMonth(date?: Date | string): Date {
  return dayjs(date).endOf('month').toDate();
}

export function startOfDay(date?: Date | string): Date {
  return dayjs(date).startOf('day').toDate();
}

export function endOfDay(date?: Date | string): Date {
  return dayjs(date).endOf('day').toDate();
}

export function relativeTime(date: Date | string): string {
  return dayjs(date).fromNow();
}
