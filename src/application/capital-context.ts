import { BuyResult } from "../entities/buy-result.entity";
import { SellResult } from "../entities/sell-result.entity";
import { roundToTwoDecimalPlaces } from "./common/math.utils";

export class CapitalContext {
  MAX_AMOUNT_WITHOUT_TAXES: number = 20000
  TAXES_PERCENTAGE: number = 0.2
  stockQuantity: number
  weightedAveragePrice: number
  accumulatedLoss: number

  constructor(params: {
    stockQuantity: number,
    weightedAveragePrice: number,
    accumulatedLoss: number,
  } = {
      stockQuantity: 0,
      weightedAveragePrice: 0,
      accumulatedLoss: 0,
    }) {
    this.stockQuantity = params.stockQuantity
    this.weightedAveragePrice = params.weightedAveragePrice
    this.accumulatedLoss = params.accumulatedLoss
  }

  private calculateGrossProfit(sellData: { unitCost: number, quantity: number }): number {
    return sellData.quantity * (sellData.unitCost - this.weightedAveragePrice)
  }

  private calculateOperationTotalAmount(sellData: { unitCost: number, quantity: number }): number {
    return sellData.quantity * sellData.unitCost
  }

  private updateAccumulatedLossAndReturnOverallProfit(sellData: { unitCost: number, quantity: number }): { accumulatedLoss?: number, overallProfit: number } {
    const grossProfit = this.calculateGrossProfit(sellData)

    if (grossProfit <= 0 || this.shouldPayTaxes(sellData)) {
      const overallProfit = Math.max(0, grossProfit - this.accumulatedLoss)
      const accumulatedLoss = Math.max(0, this.accumulatedLoss - grossProfit)
      return { overallProfit, accumulatedLoss: roundToTwoDecimalPlaces(accumulatedLoss) }
    }
    return { overallProfit: grossProfit }
  }

  private updateWeightedAveragePrice(buyData: { unitCost: number, quantity: number }): { weightedAveragePrice: number } {
    const weightedAveragePrice = (this.stockQuantity * this.weightedAveragePrice + buyData.quantity * buyData.unitCost) / (this.stockQuantity + buyData.quantity)
    return { weightedAveragePrice: roundToTwoDecimalPlaces(weightedAveragePrice) }
  }

  private shouldPayTaxes(sellData: { unitCost: number, quantity: number }): boolean {
    return this.calculateOperationTotalAmount(sellData) > this.MAX_AMOUNT_WITHOUT_TAXES
  }

  /**
 * Processes the purchase of stock and updates the current state of the capital context.
 * Updates the weighted average price and increments the stock quantity.
 * 
 * @param newStock - An object containing:
 *   - unitCost: number - The price per stock unit being bought.
 *   - quantity: number - The amount of stock units being bought.
 * @returns {BuyResult} An object containing the updated capital context and a tax of 0.
 */
  buyStock(newStock: { unitCost: number, quantity: number }): BuyResult {
    const { weightedAveragePrice } = this.updateWeightedAveragePrice(newStock)
    const stockQuantity = this.stockQuantity + newStock.quantity

    return {
      updatedContext: new CapitalContext({ stockQuantity, weightedAveragePrice, accumulatedLoss: this.accumulatedLoss }),
      tax: { amount: 0 }
    }
  }

  /**
   * Processes the sale of stock and updates the current state of the capital context.
   * Decreases the stock quantity, updates the accumulated loss, and calculates overall profit and tax.
   * 
   * @param selledStock - An object containing:
   *   - unitCost: number - The price per stock unit being sold.
   *   - quantity: number - The amount of stock units being sold.
   * @returns {SellResult} An object containing the updated capital context, overallProfit and taxes for this sale.
   * @throws Error if the quantity to sell exceeds the current stock.
   */
  sellStock(selledStock: { unitCost: number, quantity: number }): SellResult {
    if (selledStock.quantity > this.stockQuantity)
      throw new Error("Current stock cannot handle the incoming sell")

    const stockQuantity = this.stockQuantity - selledStock.quantity

    const { accumulatedLoss, overallProfit } = this.updateAccumulatedLossAndReturnOverallProfit(selledStock)
    const updatedContext = new CapitalContext({
      stockQuantity,
      weightedAveragePrice: this.weightedAveragePrice,
      accumulatedLoss: accumulatedLoss ?? this.accumulatedLoss
    })
    return {
      updatedContext,
      tax: {
        amount: this.shouldPayTaxes(selledStock) ? overallProfit * this.TAXES_PERCENTAGE : 0
      },
      overallProfit
    }
  }

  // Only for testing
  getStockQuantity(): number {
    return this.stockQuantity;
  }
}