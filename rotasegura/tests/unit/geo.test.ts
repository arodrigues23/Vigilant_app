import { describe, expect, it } from 'vitest';
import { distancePointToSegmentM, formatDistance, haversineM, isWithinBounds, midpoint, pathLengthM } from '../../src/services/geo';

describe('geo', () => {
  it('calcula ~111 km por grau de latitude (Haversine)', () => {
    const d = haversineM({ lat: 0, lng: 0 }, { lat: 1, lng: 0 });
    expect(d).toBeGreaterThan(110_000);
    expect(d).toBeLessThan(112_000);
  });

  it('distância de um ponto a ele mesmo é zero', () => {
    expect(haversineM({ lat: -15.8, lng: -47.9 }, { lat: -15.8, lng: -47.9 })).toBe(0);
  });

  it('distância ponto-segmento: ponto sobre o segmento ≈ 0 e projeção perpendicular correta', () => {
    const a = { lat: -15.8, lng: -47.9 };
    const b = { lat: -15.8, lng: -47.88 };
    expect(distancePointToSegmentM(midpoint(a, b), a, b)).toBeLessThan(1);
    const above = { lat: -15.8 + 0.009, lng: -47.89 }; // ~1 km ao norte
    expect(distancePointToSegmentM(above, a, b)).toBeGreaterThan(990);
    expect(distancePointToSegmentM(above, a, b)).toBeLessThan(1010);
  });

  it('distância ponto-segmento usa a extremidade quando a projeção cai fora', () => {
    const a = { lat: 0, lng: 0 };
    const b = { lat: 0, lng: 0.01 };
    const p = { lat: 0, lng: -0.01 };
    expect(distancePointToSegmentM(p, a, b)).toBeCloseTo(haversineM(p, a), -1);
  });

  it('segmento degenerado (a = b) retorna distância ao ponto', () => {
    const a = { lat: 0, lng: 0 };
    expect(distancePointToSegmentM({ lat: 0.001, lng: 0 }, a, a)).toBeCloseTo(111, 0);
  });

  it('pathLengthM soma os trechos', () => {
    const pts = [
      { lat: 0, lng: 0 },
      { lat: 0, lng: 0.01 },
      { lat: 0, lng: 0.02 },
    ];
    expect(pathLengthM(pts)).toBeCloseTo(haversineM(pts[0]!, pts[2]!), 0);
    expect(pathLengthM([])).toBe(0);
  });

  it('isWithinBounds e formatDistance', () => {
    const b = { south: -1, west: -1, north: 1, east: 1 };
    expect(isWithinBounds({ lat: 0, lng: 0 }, b)).toBe(true);
    expect(isWithinBounds({ lat: 2, lng: 0 }, b)).toBe(false);
    expect(formatDistance(250.4)).toBe('250m');
    expect(formatDistance(1530)).toBe('1.5km');
  });
});
