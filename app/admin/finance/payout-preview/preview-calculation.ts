import { formatMinor, parseMinor, percentageMinor, splitNetPayout } from '../../../../../../../packages/marketing-plan-contract/src/decimal';

export function previewPayout(grossAmount: string) {
  const gross = parseMinor(grossAmount);
  const deduction = percentageMinor(gross, 500);
  if (!deduction.exact) throw new Error('FRACTIONAL_DEDUCTION');
  const transferFee = BigInt(1500);
  const net = gross - deduction.amountMinor - transferFee;
  if (net < BigInt(0)) throw new Error('INSUFFICIENT_GROSS');
  const netAmount = formatMinor(net);
  return {
    grossAmount: formatMinor(gross),
    deduction: formatMinor(deduction.amountMinor),
    transferFee: formatMinor(transferFee),
    netAmount,
    ...splitNetPayout(netAmount),
  };
}
