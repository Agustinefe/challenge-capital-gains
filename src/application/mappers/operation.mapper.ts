import { OperationBaseStrategy } from "../strategies/operation/base.strategy";

export class OperationMapper {
  private strategies: Map<string, OperationBaseStrategy> = new Map();

  constructor(strategies: OperationBaseStrategy[]) {
    strategies.forEach((s) => this.strategies.set(s.getName(), s));
  }

  getStrategy(name: string): OperationBaseStrategy {
    const strategy = this.strategies.get(name);
    if (!strategy) {
      throw new Error(`Operation strategy "${name}" not found`);
    }
    return strategy;
  }
}
