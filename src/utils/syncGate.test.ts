import { describe, expect, it, vi } from 'vitest';
import { SyncGate } from './syncGate';

describe('account download gate', () => {
  it('blocks auto-sync until the download finishes and rejects stale sessions', async () => {
    const gate = new SyncGate();
    const upload = vi.fn();
    const first = gate.begin();
    let finishDownload!: () => void;
    const download = new Promise<void>((resolve) => { finishDownload = resolve; });
    const login = download.then(() => gate.finish(first, 'account-a'));
    if (gate.canSync('account-a')) upload();
    expect(upload).not.toHaveBeenCalled();
    finishDownload();
    expect(await login).toBe(true);
    if (gate.canSync('account-a')) upload();
    expect(upload).toHaveBeenCalledTimes(1);

    const inFlight = gate.currentGeneration();
    const next = gate.begin();
    expect(gate.canSync('account-a', inFlight)).toBe(false);
    expect(gate.finish(first, 'account-a')).toBe(false);
    expect(gate.canSync('account-b')).toBe(false);
    expect(gate.finish(next, 'account-b')).toBe(true);
    expect(gate.canSync('account-b')).toBe(true);
  });
});
