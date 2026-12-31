export function isOneActionCastingTime(time: string): boolean { return /^(?:1\s+)?(?:akció|action)(?:\s*\(1\s+(?:akció|action)\))?$/i.test(time.trim()); }
