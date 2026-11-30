# Paytag — on-chain usage report

Stellar testnet · data read on **29 November 2026** · every number below can be
re-derived from the public explorer with the scripts in [`onchain/`](onchain/).

> **Read before 16 December 2026.** The SDF testnet is reset on that date and
> every link below stops resolving. The raw event export
> ([`onchain/escrow-events.json`](onchain/escrow-events.json)) is kept in this
> repository as the permanent record.

---

## 1. Escrow contract at a glance

Contract [`CDN2BQNG…OZ3B`](https://stellar.expert/explorer/testnet/contract/CDN2BQNGHWCC22IXLAKBAVIOL5ID4MTH4FNYISVEARWQ4HZ27ZA7OZ3B)

| | |
| --- | --- |
| Invocations | 46 |
| Events | 49 |
| Failed invocations | **0** |
| First event | 21 August 2026 |
| Last event | **20 September 2026** |

| Event | Count | Volume |
| --- | --- | --- |
| `deposit` | 32 | 2,034.18 XLM · 39.34 USDC · 310.00 legacy test USDC |
| `claim` | 16 | 623.74 XLM · 10.30 USDC · 250.00 legacy test USDC |
| `refund` | 1 | 50.00 legacy test USDC |

USDC is the anchor's testnet USDC (`CBIELTK6…DAMA`). "Legacy test USDC" is the
asset Paytag issued for its own early testing (`CBU7HRUS…UCPKI`).

## 2. What happened to each payment

| Outcome | Payments |
| --- | --- |
| Claimed by the recipient | 16 |
| Refunded to the sender after expiry | 1 |
| Still waiting (neither claimed nor refunded) | 15 |
| **Total** | **32** |

The 15 waiting payments hold 1,410.44 XLM, 29.04 USDC and 10.00 legacy test USDC.

## 3. Who used it

5 distinct addresses sent payments, to 11 distinct handles. 4 distinct
addresses claimed.

| Address | Sent | Claimed | Known as |
| --- | --- | --- | --- |
| `GDIPFN…6LPV` | 9 | 9 | not labelled in the repository |
| `GBJIWT…OEVK` | 9 | 2 | not labelled in the repository |
| `GAIWV5…SLBA` | 9 | 4 | team demo wallet (`docs/evidence/screenshots`) |
| `GAD3LM…CKWG` | 3 | — | `paytag-dev`, contract admin |
| `GB6UDJ…LIDC` | 2 | — | not labelled in the repository |
| `GDMQNC…6WUA` | — | 1 | `paytag-alice`, test recipient |

## 4. Lending versus withdrawing after a claim

Every operation submitted by each claiming address was read from Horizon and
each contract call decoded to its target contract and function.

| Claiming address | Claims | Used lending afterwards |
| --- | --- | --- |
| `GAIWV5…SLBA` | 4 | **Yes** — Blend and XOXNO |
| `GDIPFN…6LPV` | 9 | No |
| `GBJIWT…OEVK` | 2 | No |
| `GDMQNC…6WUA` | 1 | No |

One claiming address in four went on to lend, and it is the team's own demo
wallet.

## 5. Lending transactions (Deliverable 1)

All from `GAIWV5…SLBA`, 19 September 2026.

| Venue | Action | Transaction |
| --- | --- | --- |
| Blend v2 | Supply as collateral | [`d16a5d2c…`](https://stellar.expert/explorer/testnet/tx/d16a5d2cba698aaf2b32e193edbbf99ccda50c7014256e35fd23b440211efd89) |
| XOXNO | Supply | [`f3fafd41…`](https://stellar.expert/explorer/testnet/tx/f3fafd41716137e2ff376cb94a8eaf535306021008a0b98532f476552f0b7034) |
| Blend v2 | Claim BLND rewards | [`de00a776…`](https://stellar.expert/explorer/testnet/tx/de00a776ded59a402492f85632e037bb69549e3da9d83ad631b76e151033f010) |
| Blend v2 | Supply | [`51dafe13…`](https://stellar.expert/explorer/testnet/tx/51dafe137e9112a4709ae099974fc2e55585aa3eba3b4d196171ca06e06392d7) |
| Blend v2 | Claim BLND rewards | [`9a4c8684…`](https://stellar.expert/explorer/testnet/tx/9a4c8684647642842e721e85e5224a5d7855a6fd8b9f5b2b384f56de06e4fa20) |
| Blend v2 | Supply | [`5cc1b537…`](https://stellar.expert/explorer/testnet/tx/5cc1b5374173bf84b41d7ec5a4c49c7aeb3c6ca03da6eff6605fca6b4a8b4dc7) |
| Blend v2 | **Withdraw** | [`35ecd350…`](https://stellar.expert/explorer/testnet/tx/35ecd35038311b82b6d22c351552ecec324b1e7041389fe02d7827fdf7450327) |

There is **no XOXNO withdrawal** on chain yet.

## 6. What this does and does not show

**It shows** that the escrow works on the live network: 49 events across
deposit, claim and refund, with no failed invocation. It also shows the
lending flow, supply, rewards and withdrawal, executing against Blend v2 and
XOXNO for real.

**It does not show outside adoption.** All activity sits between 21 August and
20 September 2026. There is none since, including during this funding period.
Three of the six addresses involved are documented team or test accounts. The
remaining three are not labelled and should be treated as team testing unless
shown otherwise. Hypothesis D (recipients keep part of their balance on
Stellar if it earns interest) is therefore **not yet tested** by real recipients.
The only claimant who lent is the team's demo wallet.

## 7. Reproducing this

The data and the scripts are in [`onchain/`](onchain/). From that folder:

```bash
# all escrow events, raw
curl -s "https://api.stellar.expert/explorer/testnet/contract/CDN2BQNGHWCC22IXLAKBAVIOL5ID4MTH4FNYISVEARWQ4HZ27ZA7OZ3B/events?order=asc&limit=200" > escrow-events.json
python3 decode.py      # decodes every event body (needs the stellar CLI)
python3 lending2.py    # reads each claimant's operations from Horizon
```
