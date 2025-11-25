import { OperationMapper } from './application/mappers/operation.mapper';
import { StockMarketOperation } from './entities/stock-market-operation.entity';
import { CapitalGainsSimulator } from './application/capital-gains-simulator';
import { ReadLiner } from './infrastructure/readliner.interface';

export class App {
  private operationMapper: OperationMapper
  private readliner: ReadLiner

  constructor(operationMapper: OperationMapper, readliner: ReadLiner) {
    this.operationMapper = operationMapper
    this.readliner = readliner
  }

  run() {
    const handleNewLine = (input: string): string => {
      const operations: StockMarketOperation[] = JSON.parse(input).map(o => ({
        ...o,
        unitCost: o["unit-cost"],
        operation: this.operationMapper.getStrategy(o.operation)
      }))
      const simulation = new CapitalGainsSimulator()
      const taxes = operations.map(o => simulation.processOperation(o))
      const output = JSON.stringify(taxes)

      return output
    }

    this.readliner.run({ onLine: handleNewLine })
  }
}