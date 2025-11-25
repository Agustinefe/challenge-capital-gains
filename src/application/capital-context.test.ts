import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { CapitalContext } from './capital-context';

describe('Capital Context', () => {

  let context: CapitalContext

  beforeEach(() => {
    context = new CapitalContext()
  })

  it('should return a tax of zero when buying stock', () => {
    const { tax } = context.buyStock({ unitCost: 10, quantity: 100 })
    expect(tax.amount).toBe(0)
  });

  it('should not alter the original context when executing an operation', () => {
    const { updatedContext } = context.buyStock({ unitCost: 10, quantity: 100 })

    expect(updatedContext.stockQuantity).toBe(100)
    expect(updatedContext.weightedAveragePrice).toBe(10)
    expect(updatedContext.accumulatedLoss).toBe(0)

    expect(context.stockQuantity).toBe(0)
    expect(context.weightedAveragePrice).toBe(0)
    expect(context.accumulatedLoss).toBe(0)

  });

  it('should increment the stockQuantity despite the unit cost when buying stock', () => {
    context = context.buyStock({ unitCost: 10, quantity: 100 }).updatedContext
    expect(context.stockQuantity).toBe(100)

    context = context.buyStock({ unitCost: 40, quantity: 20 }).updatedContext
    expect(context.stockQuantity).toBe(120)
  });

  it('should update the weighted average price with every buy', () => {
    context = context.buyStock({ unitCost: 10, quantity: 100 }).updatedContext
    expect(context.weightedAveragePrice).toBe(10)

    context = context.buyStock({ unitCost: 40, quantity: 20 }).updatedContext
    expect(context.weightedAveragePrice).toBe(15)

    context = context.buyStock({ unitCost: 40, quantity: 20 }).updatedContext
    expect(context.weightedAveragePrice).toBe(18.57)
  });


  it('should throw error when selling stock greater than the current one', () => {
    context = context.buyStock({ unitCost: 10, quantity: 100 }).updatedContext

    expect(() => context.sellStock({ unitCost: 10, quantity: 200 })).toThrow()
  });

  it('should decrement the stock and return no taxes when selling stock with an operation total amount below 20000', () => {
    context = context.buyStock({ unitCost: 10, quantity: 100 }).updatedContext
    expect(context.weightedAveragePrice).toBe(10)

    const { updatedContext, tax, overallProfit } = context.sellStock({ unitCost: 20, quantity: 20 })
    expect(tax.amount).toBe(0)
    expect(updatedContext.stockQuantity).toBe(80)
    expect(overallProfit).toBe(200)

  });

  it('should decrement the stock and return taxes when selling stock with an operation total amount above 20000', () => {
    const sellResult = context
      .buyStock({ unitCost: 10, quantity: 10000 }).updatedContext
      .sellStock({ unitCost: 20, quantity: 5000 })

    expect(sellResult.overallProfit).toBe(50000)
    expect(sellResult.tax.amount).toBe(10000)
  });

  it('should not return taxes when there are losses', () => {
    const sellResult = context
      .buyStock({ unitCost: 10, quantity: 10000 }).updatedContext
      .sellStock({ unitCost: 5, quantity: 5000 })

    expect(sellResult.tax.amount).toBe(0)
    expect(sellResult.updatedContext.accumulatedLoss).toBe(25000)
    expect(sellResult.overallProfit).toBe(0)
  });

  it('should reduce the tax amount when deducting the accumulated loss', () => {
    const sellResult = context
      .buyStock({ unitCost: 10, quantity: 10000 }).updatedContext
      .sellStock({ unitCost: 5, quantity: 5000 }).updatedContext
      .sellStock({ unitCost: 20, quantity: 3000 })

    expect(sellResult.tax.amount).toBe(1000)
    expect(sellResult.updatedContext.accumulatedLoss).toBe(0)
    expect(sellResult.overallProfit).toBe(5000)
  });

  it('should return a tax amount, even if the overall profit is not greater than 20000 due to accumulated loss', () => {

    let sellResult = context
      .buyStock({ unitCost: 10, quantity: 10000 }).updatedContext
      .sellStock({ unitCost: 5, quantity: 2000 })

    expect(sellResult.updatedContext.accumulatedLoss).toBe(10000)

    sellResult = sellResult.updatedContext
      .sellStock({ unitCost: 25, quantity: 1000 })

    expect(sellResult.overallProfit).toBe(5000)
    expect(sellResult.tax.amount).toBe(1000)
  });

  it('should return a tax that is a fixed percentage of the overall profit', () => {
    const sellResult = context
      .buyStock({ unitCost: 10, quantity: 10000 }).updatedContext
      .sellStock({ unitCost: 20, quantity: 5000 })

    expect(sellResult.overallProfit).toBe(50000)
    expect(sellResult.tax.amount).toBe(sellResult.overallProfit * sellResult.updatedContext.TAXES_PERCENTAGE)
  });
});


