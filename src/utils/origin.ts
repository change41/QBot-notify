const VALID_HOST_PATTERN = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/;

export function resolveBaseOrigin(
  reqUrl: string,
  protoHeader?: string,
  hostHeader?: string
): string {
  try {
    const parsed = new URL(reqUrl);
    const rawProto = (
      protoHeader ? protoHeader.split(',')[0].trim() : parsed.protocol.replace(':', '')
    ).toLowerCase();
    const proto = rawProto === 'http' || rawProto === 'https' ? rawProto : 'https';
    const rawHost = hostHeader ? hostHeader.split(',')[0].trim() : parsed.host;
    const host = VALID_HOST_PATTERN.test(rawHost) ? rawHost : parsed.host;
    return `${proto}://${host}`;
  } catch {
    return 'https://your-worker.workers.dev';
  }
}
