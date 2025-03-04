import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// src/lib/utils.ts

/**
 * 检查字符串是否有效
 * @param value - 需要检查的字符串
 * @param minLength - 字符串的最小长度（可选，默认为 1）
 * @param maxLength - 字符串的最大长度（可选）
 * @returns 如果字符串有效，返回 true；否则返回 false
 */
export function isStringValid(
  value: string | null | undefined,
  minLength: number = 1,
  maxLength?: number
): boolean {
  // 检查是否为 null 或 undefined
  if (value == null) {
    return false;
  }

  // 检查是否为字符串类型
  if (typeof value !== "string") {
    return false;
  }

  // 检查是否为空字符串
  if (value.trim().length < minLength) {
    return false;
  }

  // 检查是否超过最大长度
  if (maxLength !== undefined && value.length > maxLength) {
    return false;
  }

  return true;
}