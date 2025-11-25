import { CapitalContext } from "../../capital-context";
import { Operation } from "../../../entities/operation.entity";
import { OperationData } from "../../../entities/operation-data.entity";
import { OperationBaseStrategy } from "./base.strategy";
import { OperationResult } from "../../../entities/operation-result.entity";

export class SellOperationStrategy implements OperationBaseStrategy {
  getName() {
    return Operation.SELL
  }

  executeOperation(capitalContext: CapitalContext, operationData: OperationData): OperationResult {
    return capitalContext.sellStock(operationData)
  }
}