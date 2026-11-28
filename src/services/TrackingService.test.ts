import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TrackingService } from './TrackingService';
import type { TrackingConfig, TrackingEventType } from '@/types/tracking';

describe('TrackingService', () => {
  let service: TrackingService | undefined;
  let fetchSpy: ReturnType<typeof vi.spyOn>;
  const data = { currentTime: 10, duration: 100 };
  function create(overrides: Partial<TrackingConfig> = {}) {
    service = new TrackingService({ enabled: true, endpoint: 'https://example.test/events', batchEvents: false, ...overrides });
    return service;
  }
  const payload = (index = 0) => JSON.parse(fetchSpy.mock.calls[index][1]!.body as string);
  beforeEach(() => { vi.useFakeTimers(); fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response()); });
  afterEach(() => { service?.destroy(); service = undefined; vi.clearAllTimers(); vi.useRealTimers(); vi.restoreAllMocks(); });

  it('waits for actual lifecycle events instead of counting construction as playback', () => {
    create();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it.each(['play', 'pause', 'seek'] as TrackingEventType[])('sends an explicitly requested %s event', type => {
    create().track(type, data);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(payload().events).toHaveLength(1);
    expect(payload().events[0]).toMatchObject({ type, timestamp: Date.now(), data });
    expect(payload().sessionId).toEqual(expect.any(String));
    expect(payload().events[0].data.sessionId).toBe(payload().sessionId);
  });
  it('passes configured request headers without changing the payload', () => {
    create({ headers: { 'X-Integration': 'fixture' } }).track('play', data);
    expect(fetchSpy.mock.calls[0][1]).toMatchObject({ method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Integration': 'fixture' } });
  });
  it('gates disabled tracking and can enable it without fabricating session events', () => {
    const tracker = create({ enabled: false });
    tracker.track('play', data);
    expect(fetchSpy).not.toHaveBeenCalled();
    tracker.setEnabled(true);
    tracker.track('play', data);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
  it('applies configured event filtering including underscore-separated names', () => {
    const tracker = create({ events: { play: true, adStart: true } });
    tracker.track('pause', data);
    tracker.track('play', data);
    tracker.track('ad_start', data);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(payload(1).events[0].type).toBe('ad_start');
  });
  it('does not make requests without an endpoint', () => {
    create({ endpoint: undefined }).track('play', data);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it('lets a transform suppress an event before callbacks or transport', () => {
    const onTrack = vi.fn();
    create({ transformEvent: () => null, onTrack }).track('play', data);
    expect(onTrack).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it('reports transformed events to the callback and transport consistently', () => {
    const onTrack = vi.fn();
    create({ transformEvent: event => ({ ...event, data: { ...event.data, fixture: true } }), onTrack }).track('play', data);
    expect(onTrack).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ fixture: true }) }));
    expect(payload().events[0].data.fixture).toBe(true);
  });
  it('flushes bounded batches and retains the remaining events', async () => {
    const tracker = create({ batchEvents: true, batchSize: 2, batchInterval: 5000 });
    tracker.track('play', data);
    expect(fetchSpy).not.toHaveBeenCalled();
    tracker.track('pause', data);
    expect(payload().events.map((event: { type: string }) => event.type)).toEqual(['play', 'pause']);
    tracker.track('seek', data);
    await tracker.flush();
    expect(payload(1).events).toHaveLength(1);
    expect(payload(1).events[0].type).toBe('seek');
    await tracker.flush();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
  it('flushes on the configured interval and removes its timer on destroy', async () => {
    const tracker = create({ batchEvents: true, batchInterval: 5000 });
    tracker.track('play', data);
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    tracker.destroy();
    await vi.advanceTimersByTimeAsync(10000);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
  it('records each crossed progress milestone once until reset', () => {
    const tracker = create();
    tracker.trackProgress(51, 100);
    tracker.trackProgress(52, 100);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(payload().events[0].data.percentage).toBe(25);
    expect(payload(1).events[0].data.percentage).toBe(50);
    tracker.resetProgress();
    tracker.trackProgress(25, 100);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });
  it('uses custom milestones and ignores zero-length media', () => {
    const tracker = create({ progressIntervals: [30, 60] });
    tracker.trackProgress(100, 0);
    expect(fetchSpy).not.toHaveBeenCalled();
    tracker.trackProgress(40, 100);
    expect(payload().events[0].data.percentage).toBe(30);
  });
  it('uses an explicitly replaced session identifier for later events', () => {
    const tracker = create();
    tracker.setSessionId('fixture-session');
    tracker.track('play', data);
    expect(payload().sessionId).toBe('fixture-session');
    expect(payload().events[0].data.sessionId).toBe('fixture-session');
  });
  it('flushes queued events on teardown without inventing session boundaries', () => {
    const tracker = create({ batchEvents: true });
    tracker.track('play', data);
    tracker.destroy();
    expect(payload().events).toHaveLength(1);
    expect(payload().events[0].type).toBe('play');
  });
  it('handles failed delivery without an unhandled rejection or automatic duplicate', async () => {
    const error = new Error('offline');
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    fetchSpy.mockRejectedValueOnce(error);
    create().track('play', data);
    await Promise.resolve();
    expect(consoleSpy).toHaveBeenCalledWith('Failed to send tracking events:', error);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
