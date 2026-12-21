'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
    getBreakPercentage,
    tidyRestMinutes,
    restMinutesFromWork
} = require('../percentage-break');

test('dropdown index maps to the rest ratio', () => {
    assert.equal(getBreakPercentage(0), 0);
    assert.equal(getBreakPercentage(1), 0.05);
    assert.equal(getBreakPercentage(5), 0.2);
    assert.equal(getBreakPercentage(7), 0.3);
    assert.equal(getBreakPercentage('5'), 0.2);
});

test('unknown dropdown values are off', () => {
    assert.equal(getBreakPercentage(undefined), 0);
    assert.equal(getBreakPercentage(null), 0);
    assert.equal(getBreakPercentage(-1), 0);
    assert.equal(getBreakPercentage(8), 0);
    assert.equal(getBreakPercentage('nope'), 0);
});

test('trailing zeros after the decimal are dropped, integer zeros stay', () => {
    assert.equal(tidyRestMinutes(10), 10);
    assert.equal(tidyRestMinutes(10.00), 10);
    assert.equal(tidyRestMinutes(6.5), 6.5);
    assert.equal(tidyRestMinutes(3.50), 3.5);
    assert.equal(tidyRestMinutes(1.75), 1.75);
});

test('rest is work times the percentage, else the stored rest', () => {
    assert.equal(restMinutesFromWork(50, 5, 5), 10);// 20% — issue #158
    assert.equal(restMinutesFromWork(50, 7, 5), 15);// 30%
    assert.equal(restMinutesFromWork(30, 5, 6), 6);
    assert.equal(restMinutesFromWork(25, 0, 5), 5);
    assert.equal(restMinutesFromWork(50, 1, 5), 2.5);// 5%
    assert.equal(restMinutesFromWork(NaN, 5, 5), 5);
});
