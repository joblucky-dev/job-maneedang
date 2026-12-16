/** Nest's Express adapter sends an empty body when a controller returns null. */
export async function readOptionalSellerApplication<T>(response: Response): Promise<T | null> {
  if (!response.ok) throw new Error('Seller application request failed');
  const body = await response.text();
  if (!body.trim()) return null;
  return JSON.parse(body) as T | null;
}

/** A permission failure or API failure must never be presented as a missing login. */
export function sellerApplicationResponseState(status:number):'ready'|'anonymous'|'error'{
  return status===401?'anonymous':status>=200&&status<300?'ready':'error';
}
