![Marbles roll past ten numbered steps while pairs of eyes catch mistakes and send them back](media/demo.gif)

# Ten Steps

An AI agent that is right 95% of the time on each step gets only 60 in 100 ten-step jobs right. This marble run shows why, and what checks and retries change.

**[Roll the marbles](https://ishu-dev.github.io/ten-steps/)**

Each marble is one job. It turns red at the first mistake nobody catches. Turn on the checks and eyes appear over every step: they send bad work back, and drop the job in the third jar if it still fails.

## What it shows

Ten steps, each right 95% of the time:

| Setup | Right | Wrong, unnoticed | Stopped to ask |
|---|---|---|---|
| No checks | 60 | 40 | 0 |
| Better model, 98% a step | 82 | 18 | 0 |
| Check each step, stop on a catch | 44 | 5 | 51 |
| Check, then up to 2 more tries | 80 | 13 | 8 |

The third row surprised me. Checking without a retry finishes fewer jobs, but unnoticed mistakes fall from 40 to 5. Which row is best depends on what a silent mistake costs you.

The checks here catch 80% of mistakes, send back 3% of good work, and 30% of mistakes come back however often you retry. Those three numbers are made up, so move the sliders to match your own system.

## The maths

[`docs/odds.js`](docs/odds.js) works out the exact odds and also plays single jobs by chance for the marbles. The tests play 200,000 jobs in each of four setups and compare them with the formula.

```sh
npm test
node tests/browser.mjs    # the page in Chrome, needs playwright-core
```

## Limits

- Steps are treated as separate from each other. In real agents one early mistake often causes the next.
- A wrong step stays wrong. Nothing here repairs it later by luck.
- "Tries" leaves out the cost of the check itself.

The 95% and 60% line came from a [reel by systemdesignacademy](https://www.instagram.com/p/Df8u8D2sIAO/). The model, marble run and code here are my own.

MIT licence. Fonts: Bagel Fat One and Figtree, from Google Fonts.
