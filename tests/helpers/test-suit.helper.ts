import { expect } from '@jest/globals';
import { App } from '../../src/app';
import { OperationMapper } from '../../src/application/mappers/operation.mapper';
import { BuyOperationStrategy } from '../../src/application/strategies/operation/buy.strategy';
import { SellOperationStrategy } from '../../src/application/strategies/operation/sell.strategy';
import { MockReadLiner } from './readliner.mock';
import { RawStockMarketOperation } from '../../src/entities/raw-stock-market-operation.entity';

class TestCase {
  input: RawStockMarketOperation[]
  output: { tax: number }[]
}

export class TestSuit {

  static runCase(cases: TestCase[]) {
    const executeTest = (params: {
      onLine: (line: string) => string | undefined;
    }) => {
      cases.forEach(testCase => {
        const input = JSON.stringify(testCase.input);

        const output = params.onLine(input);
        const result = JSON.parse(output as string);
        expect(result).toEqual(testCase.output);
      })
    }

    const operationMapper = new OperationMapper([new BuyOperationStrategy(), new SellOperationStrategy()])
    const readliner = new MockReadLiner(executeTest)
    const app = new App(operationMapper, readliner);
    app.run()
  }
}