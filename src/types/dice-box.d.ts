declare module "@3d-dice/dice-box" {
  export default class DiceBox {
    constructor(config: Record<string, unknown>);
    init(): Promise<void>;
    roll(notation: string | string[]): Promise<unknown[]>;
    clear(): void;
  }
}
