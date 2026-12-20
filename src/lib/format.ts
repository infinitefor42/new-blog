/**
 * 日期格式化工具。
 *
 * 直接用字符串切分，不走 Date + toLocaleDateString：
 * 1. `new Date("2026-12-10")` 按 UTC 解析，在负时区会退回到前一天；
 * 2. Node 与浏览器的 ICU 数据可能不同，客户端格式化会导致水合文本不一致。
 * 因此这里的输出在任何环境、任何时区都完全一致，服务端与客户端都可以安全调用。
 */

/** 把 "2026-12-10" 格式化为「2026年12月10日」 */
export function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date;
  return `${year}年${Number(month)}月${Number(day)}日`;
}

/** 只保留月日，如「12月10日」（归档页按年分组后使用） */
export function formatMonthDay(date: string): string {
  const [, month, day] = date.split("-");
  if (!month || !day) return date;
  return `${Number(month)}月${Number(day)}日`;
}
