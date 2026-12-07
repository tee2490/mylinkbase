// ชื่อ cache tag ทั้งหมดสร้างจากไฟล์นี้เท่านั้น (docs/data-fetching.md)

export function publicProfileTag(userId: string) {
  return `public-profile:user:${userId}`;
}

export function publicProfileHandleTag(handle: string) {
  return `public-profile:handle:${handle}`;
}
