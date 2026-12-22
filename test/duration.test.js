'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const shi = require('node-shi');
const { normalizeDurationText, parseLoopInput } = require('../duration');

// the home fields read durations as minutes, like index.html does
const minutes = (raw) => shi.humanTimeParser(normalizeDurationText(raw), { as: 'm', to: 'm', ignoreError: true });

test('a decimal comma is a decimal point, not a thousands separator', () => {
    assert.equal(minutes('1,5 h'), 90);// node-shi alone reads 15 hours
    assert.equal(minutes('1,5'), 1.5);
    assert.equal(minutes('0,5 h'), 30);
    assert.equal(minutes('2,5 min'), 2.5);
    assert.equal(normalizeDurationText('1,5'), '1.5');
});

test('other input reads as before', () => {
    assert.equal(minutes('1.5 h'), 90);
    assert.equal(minutes('25'), 25);
    assert.equal(minutes('1 h 30 min'), 90);
    assert.equal(minutes('30 s'), 0.5);
    assert.equal(normalizeDurationText('1, 5'), '1, 5');// not between two digits
    assert.equal(normalizeDurationText(undefined), undefined);
    assert.equal(normalizeDurationText(null), null);
});

test('a bare number after hours is minutes', () => {
    assert.equal(minutes('1h30'), 90);// node-shi alone reads 60
    assert.equal(minutes('1 h 30'), 90);
    assert.equal(minutes('2hr15'), 135);
    assert.equal(minutes('1,5h'), 90);
    assert.equal(minutes('1小时30'), 90);
    assert.equal(minutes('1小時30'), 90);
    assert.equal(minutes('1h 30 min'), 90);// already has a unit
    assert.equal(minutes('1h 30s'), 60.5);
    assert.equal(minutes('30'), 30);
});

test('Traditional Chinese hours read as hours', () => {
    assert.equal(minutes('1小時'), 60);
    assert.equal(minutes('1鐘頭'), 60);
});

test('every shipped duration hint gives three working examples', () => {
    for (const locale of require('../language').LANGUAGE_CODES) {
        const hint = require('../locales/' + locale + '.json')['what-can-be-here-index'];
        const examples = Array.from(hint.matchAll(/["“«]([^"”»]+)["”»]/g), m => m[1]);
        const expected = locale.startsWith('zh') ? [60, 30, 0.2] : [60, 2, 0.5];
        assert.deepEqual(examples.map(minutes), expected, locale);
    }
});

test('Portuguese and Spanish durations support full units and compounds', () => {
    assert.equal(minutes('1,5 horas'), 90);
    assert.equal(minutes('2 HORAS'), 120);
    assert.equal(minutes('1 minuto e 30 segundos'), 1.5);
    assert.equal(minutes('1 hora y 30 minutos'), 90);
    assert.equal(minutes('1 hora e 30 minutos'), 90);
    assert.equal(minutes('1 hora 30'), 90);
    assert.equal(minutes('1 segundo'), 1 / 60);
    assert.equal(normalizeDurationText('1 horario'), '1 horario');
});

test('loop input accepts plain counts and older localized fields', () => {
    for (const locale of require('../language').LANGUAGE_CODES) {
        const unit = require('../locales/' + locale + '.json').times;
        assert.equal(parseLoopInput('1', unit), 1);
        assert.equal(parseLoopInput('4 ' + unit, unit), 4);
        assert.equal(parseLoopInput('1 ' + unit.replace(/s$/, ''), unit), 1);
    }
    assert.equal(parseLoopInput('1 repetição', 'repetições'), 1);
    assert.equal(parseLoopInput('2 \u2068تكرارات\u2069', '\u2068تكرارات\u2069'), 2);
    for (const raw of ['', '1.5', '-1', '1 2', '1loop2', '2 hours'])
        assert.ok(Number.isNaN(parseLoopInput(raw, 'loops')), raw);
});
