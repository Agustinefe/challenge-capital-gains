import { CapitalContext } from "../../capital-context";
import { OperationData } from "../../../entities/operation-data.entity";
import { Operation } from "../../../entities/operation.entity";
import { OperationResult } from "../../../entities/operation-result.entity";

export abstract class OperationBaseStrategy {
  abstract getName(): Operation
  abstract executeOperation(capitalContext: CapitalContext, operationData: OperationData): OperationResult;
}