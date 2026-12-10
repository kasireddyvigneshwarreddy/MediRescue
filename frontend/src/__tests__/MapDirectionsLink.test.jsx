import { describe, expect, it } from 'vitest';
import { buildMapsUrl } from '../components/MapDirectionsLink';

describe('buildMapsUrl', () => {
  it('encodes a full hospital address for Google Maps', () => {
    expect(buildMapsUrl('10 Main Road, Bengaluru, Karnataka')).toBe(
      'https://www.google.com/maps/search/?api=1&query=10%20Main%20Road%2C%20Bengaluru%2C%20Karnataka'
    );
  });

  it('returns null for an empty address', () => {
    expect(buildMapsUrl('')).toBeNull();
    expect(buildMapsUrl(null)).toBeNull();
  });
});
