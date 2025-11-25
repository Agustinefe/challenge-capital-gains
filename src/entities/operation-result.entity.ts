import { CapitalContext } from "../application/capital-context";
import { Tax } from "./tax.entity";

export class OperationResult {
  updatedContext: CapitalContext
  tax: Tax
}