import { App } from "./app";
import { OperationMapper } from "./application/mappers/operation.mapper";
import { BuyOperationStrategy } from "./application/strategies/operation/buy.strategy";
import { SellOperationStrategy } from "./application/strategies/operation/sell.strategy";
import { IOReadliner } from "./infrastructure/io-readliner";

const operationMapper = new OperationMapper([new BuyOperationStrategy(), new SellOperationStrategy()])
const readliner = new IOReadliner()
const app = new App(operationMapper, readliner)

app.run()