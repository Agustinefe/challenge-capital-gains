# Code Challenge: Capital Gains

## What does this app do?

Capital Gains is an Command Line Application (CLI) that calculates how much tax someone has to pay based on the profit or losses of a stock market invesment. 

### Input

The application accepts arrays of Stock Market Operations (one array per line), encoded in JSON. Every line (array of operations) is an independent simulation.

| Field name | Meaning                                                        |
|------------|:--------------------------------------------------------------:|
| operation  | If the operation was a buy or sell                             |
| unit-cost  | The stock's unit cost using a currency with two decimal places |
| quantity   | The quantity of stocks negotiated                              |

Example:

```json
[{"operation":"buy", "unit-cost":10.00, "quantity": 10000}, {"operation":"sell", "unit-cost":20.00, "quantity": 5000}]
[{"operation":"buy", "unit-cost":20.00, "quantity": 10000}, {"operation":"sell", "unit-cost":10.00, "quantity": 5000}]
```

If a blank line is introduced, the program will end.

### Output

For each operation in the simulation, the application will return an array of taxes, describing the amount of money to be paid.

| Field name | Meaning                                                        |
|------------|:--------------------------------------------------------------:|
| tax        | The amount of taxes to be paid based on operation              |

Example:

```json
[{"tax": 0.0}, {"tax": 10000.0}]
[{"tax": 0.0}, {"tax": 0.0}]
```

## Pre-Requisites

- Docker installed without SUDO Permission
- Docker compose installed without SUDO

## How to run the app

```
docker compose run --rm app
```

This will build the app first, if it's not already built.

In case you want to run it with IO redirection:

```
docker compose run --rm app < input.txt > output.txt
```

## How to run the E2E tests

```
docker compose -f docker-compose.test.yaml up --build
```

## Techs

- Node: Node20.18.2
- Docker: To make the project portable.
- Jest/Testing/E2E: Jest is the most used testing framework of JS. Unit testing has been done in the application layer, and E2E testing to test all the example cases.

## Architectural and Technical decisions
The source code is classified in three main modules, inspired in a simplified version of Clean Architecture. In this way, every layer is well defined by concern, improving code scalability, and since Clean Architecture is a common architectural pattern in the industry, the code should be easier to read and understand:

- **Entities**: contains the data types definitions.
- **Application**: stores the core logic of the application with its strategies and common utils.
- **Infrastructure**: stores the source code used to interact with external resources (like STDIN or STDOUT).

### Application

- **CapitalGainsSimulator**: the entrypoint of the application. It's initialized with a capital context with no stock nor loss. Every time an operation is process, it updates its capital context and return the taxes to be paid.
- **CapitalContext**: defines the Stock Market context, with the current stock, the weighted average unit price, and the accumulated loss. It supports two operations: buy and sell. Both operations returns a new and updated CapitalContext, and the taxes that has to be paid after the operation. Returning a new CapitalContext (without altering the original one) promotes inmutability and referential transparency, and makes it easier to reason about, test and optimize.

#### Buy operation flow

![Buy operation flow](./docs/buy.drawio.svg)

#### Sell operation flow

![Sell operation flow](./docs/sell.drawio.svg)

### Operation strategy

The stock market operation handling has been developed by using a strategy patter. In this way, the design follows the Open-Close principle of SOLID, promoting to add new strategies when adding new kinds of operation, instead of modifying existing code to be adapted to new operations. A OperationMapper has been introduced to choose the appropiated operation always in constant time.

### Testing

- **Unit testing**: It has been decided to make tests only for the application layer (this means the infrastructure and entities layers has not been tested due to the lack of core bussiness logic). Inside the application layer, the unique module with unit tests is the CapitalContext. This is because the other modules are just callers (directly, or indirectly) of the capital context class. It's the CapitalContext module the one that accumulates the bussiness logic.
- **E2E testing**: End to end (E2E) tests are designed to test the whole application while executing common use cases. To accomplish this, the IOReadliner has been mocked; in this way, a regulated suit can execute the application, pass input data, and catch output data, without concerning about STDIN or STDOUT.

## Areas to improve

- Error handling could be improved (I.E handle wrong input format)
  - It is assumed that input parsing error will not happen. In case the user introduce something that cannot be parsed to JSON, or that breaks the contract, the application will stop its execution. This could be solved by including an simulation ID in every line, so the simulator can skip the errored simulations and only return the ones that run properly.