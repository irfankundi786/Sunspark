import { t } from './i18n.js';

const rs = (n) => t('Rs. {n}', { n: n.toLocaleString('en-US') });
const units = (n) => t('{n} Units', { n: n.toLocaleString('en-US') });

/**
 * The quotation request a customer sends to the team, always in the same order so it is quick to read.
 * `u` is wholeUnits() of the plan and `bills` the rounded amounts on screen, so the message matches the page.
 */
export function quoteMessage({ city, name, phone, offGrid, plan, u, bills, panelWatts, hours, appliances, price }) {
  const line = (icon, label, value) => `${icon} ${label}: ${value}`;
  const contact = [name.trim() && line('👤', t('Name'), name.trim()), phone.trim() && line('📞', t('Contact Number'), phone.trim())].filter(Boolean);
  return [
    '☀️ *SUNSPARK SOLAR SOLUTION*',
    `*${t('New Solar Quotation Request')}*`,
    '',
    t('Dear SunSpark Team,'),
    '',
    t('I would like to receive a quotation for the following solar system:'),
    '',
    `*${t('Customer Requirements')}*`,
    line('📍', t('Location'), city.trim() || t('Not given')),
    line('⚡', t('Monthly Consumption'), units(u.used)),
    line('🔋', t('System Type'), offGrid ? t('Off-grid Solar System') : t('Hybrid Solar System')),
    line('☀️', t('Recommended Solar Capacity'), t('{n} kW', { n: plan.systemKw })),
    line('🔆', t('Solar Panels'), t('{count} × {watts}W', { count: Math.ceil((plan.systemKw * 1000) / panelWatts), watts: panelWatts })),
    line('🔋', t('Recommended Battery'), t('{n} kWh', { n: plan.batteryKwh })),
    line('⏱️', t('Required Backup'), t('{n} Hours', { n: hours })),
    line('🏠', t('Appliances'), t(appliances)),
    ...(plan.backupDaily > plan.daily + 1e-9 ? [line('⚠️', t('Please check'), t('these appliances need more units than the monthly consumption above'))] : []),
    '',
    `*${t('Estimated Solar Performance')}*`,
    line('⚡', t('Monthly Generation'), units(u.made)),
    line('💡', t('Estimated Grid Units Replaced'), units(u.saved)),
    ...(offGrid
      ? [line('💰', t('Estimated WAPDA Cost Avoided'), t('{amount} a month', { amount: rs(bills.before) }))]
      : [line('💰', t('Estimated Monthly Savings'), rs(bills.saving)), line('📅', t('Estimated Annual Savings'), rs(bills.saving * 12))]),
    ...(price ? [line('🧾', t('Price range shown on the website'), price)] : []),
    '',
    t('Please share your latest installation price, available inverter and battery options, and complete quotation.'),
    '',
    t('Thank you!'),
    ...contact,
  ].join('\n');
}
