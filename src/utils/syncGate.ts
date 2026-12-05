export class SyncGate {
  private generation = 0;
  private user: string | null = null;

  begin(): number {
    this.user = null;
    return ++this.generation;
  }

  isCurrent(generation: number): boolean {
    return this.generation === generation;
  }

  finish(generation: number, user: string): boolean {
    if (!this.isCurrent(generation)) return false;
    this.user = user;
    return true;
  }

  canSync(user: string | undefined, generation = this.generation): boolean {
    return this.isCurrent(generation) && Boolean(user) && this.user === user;
  }

  currentGeneration(): number {
    return this.generation;
  }
}
