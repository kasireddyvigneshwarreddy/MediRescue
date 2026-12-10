import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isHoneypotTriggered } from '../../backend/utils/spamProtection.js';

describe('contact form honeypot', () => {
  it('accepts an empty or whitespace-only honeypot value', () => {
    assert.equal(isHoneypotTriggered(''), false);
    assert.equal(isHoneypotTriggered('   '), false);
    assert.equal(isHoneypotTriggered(undefined), false);
  });

  it('detects a filled honeypot field', () => {
    assert.equal(isHoneypotTriggered('automated submission'), true);
  });
});
