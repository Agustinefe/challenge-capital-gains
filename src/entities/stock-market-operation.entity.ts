import { OperationBaseStrategy } from "../application/strategies/operation/base.strategy";
import { OperationData } from "./operation-data.entity";

export class StockMarketOperation extends OperationData {
  operation: OperationBaseStrategy;
}