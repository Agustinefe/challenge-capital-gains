import { CapitalContext } from "./capital-context";
import { StockMarketOperation } from "../entities/stock-market-operation.entity";

export class CapitalGainsSimulator {
  private capitalContext: CapitalContext

  constructor() {
    this.capitalContext = new CapitalContext()
  }

  processOperation(op: StockMarketOperation): { tax: number } {
    const { tax, updatedContext } = op.operation.executeOperation(this.capitalContext, op)
    this.capitalContext = updatedContext

    return { tax: tax.amount }
  }
}