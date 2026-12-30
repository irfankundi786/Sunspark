import test from 'node:test';
import assert from 'node:assert/strict';
import { whatsappLink } from './contact.js';
import { quoteMessage } from './quote.js';
import { solarPlan, wholeUnits } from './solarBill.js';

const request = (input, extra = {}) => {
  const plan = solarPlan(input);
  return quoteMessage({
    city: 'Dera Ismail Khan', name: 'Test Customer', phone: '0300 0000000', offGrid: Boolean(input.offGrid), plan, u: wholeUnits(plan, input.units),
    bills: { before: 16100, after: 4300, saving: 11800 }, panelWatts: 500, hours: '4', appliances: 'Fans, lights, TV and fridge', price: null, ...extra,
  });
};

test('a quotation request lists every requirement in the agreed order', () => {
  const message = request({ units: 300 });
  const order = ['SUNSPARK SOLAR SOLUTION', '📍 Location: Dera Ismail Khan', '⚡ Monthly Consumption: 300 Units', '🔋 System Type: Hybrid Solar System', '☀️ Recommended Solar Capacity: 3 kW',
    '🔆 Solar Panels: 6 × 500W', '🔋 Recommended Battery: 5 kWh', '⏱️ Required Backup: 4 Hours', '🏠 Appliances: Fans', '⚡ Monthly Generation: 338 Units', '💡 Estimated Grid Units Replaced: ',
    '💰 Estimated Monthly Savings: Rs. 11,800', '📅 Estimated Annual Savings: Rs. 141,600', 'Thank you!', '👤 Name: Test Customer', '📞 Contact Number: 0300 0000000'];
  const places = order.map((text) => message.indexOf(text));
  assert.ok(places.every((place, i) => place >= 0 && (i === 0 || place > places[i - 1])), message);
  assert.doesNotMatch(message, /⚠️|undefined|NaN|\{/);
});

test('missing details, off-grid and doubtful units are shown clearly', () => {
  assert.match(request({ units: 300 }, { city: ' ', name: '', phone: '' }), /Location: Not given[^]*Thank you!$/);
  const offGrid = request({ units: 300, offGrid: true });
  assert.match(offGrid, /Off-grid Solar System[^]*WAPDA Cost Avoided: Rs\. 16,100 a month/);
  assert.doesNotMatch(offGrid, /Monthly Savings/);
  assert.match(request({ units: 100, backupKw: 2.5 }), /⚠️ Please check/);
});

test('the WhatsApp link does not go through wa.me, which breaks emojis', () => {
  const url = new URL(whatsappLink('☀️ 📍 & 50%'));
  assert.equal(url.host, 'api.whatsapp.com');
  assert.equal(url.searchParams.get('phone'), '923442441880');
  assert.equal(url.searchParams.get('text'), '☀️ 📍 & 50%');
});
