export interface FinancingInput {
  vehicleValue: number;
  downPayment: number;
  installments: number;
  desiredInstallment?: number;
}

export interface FinancingOutput {
  valid: boolean;
  errorMessage?: string;
  financedAmount: number;
  downPaymentPercent: number;
  estimatedInstallmentMin: number;
  estimatedInstallmentMax: number;
  targetInstallmentFits: boolean | null;
}

/**
 * Simulação estritamente ilustrativa sem vínculo bancário e sem prometer taxa efetiva.
 * Calcula uma faixa estimada de referência para auxiliar o planejamento inicial do cliente.
 */
export function calculateIllustrativeFinancing(input: FinancingInput): FinancingOutput {
  const vehicleValue = Number(input.vehicleValue);
  const downPayment = Number(input.downPayment);
  const installments = Math.round(Number(input.installments));

  if (!Number.isFinite(vehicleValue) || vehicleValue <= 0) {
    return {
      valid: false,
      errorMessage: 'Informe um valor de veículo válido acima de R$ 0.',
      financedAmount: 0,
      downPaymentPercent: 0,
      estimatedInstallmentMin: 0,
      estimatedInstallmentMax: 0,
      targetInstallmentFits: null,
    };
  }

  if (!Number.isFinite(downPayment) || downPayment < 0) {
    return {
      valid: false,
      errorMessage: 'O valor de entrada não pode ser negativo.',
      financedAmount: 0,
      downPaymentPercent: 0,
      estimatedInstallmentMin: 0,
      estimatedInstallmentMax: 0,
      targetInstallmentFits: null,
    };
  }

  if (downPayment >= vehicleValue) {
    return {
      valid: false,
      errorMessage: 'Com entrada igual ou superior ao valor do veículo, não há saldo a financiar.',
      financedAmount: 0,
      downPaymentPercent: 100,
      estimatedInstallmentMin: 0,
      estimatedInstallmentMax: 0,
      targetInstallmentFits: null,
    };
  }

  if (!Number.isFinite(installments) || installments < 6 || installments > 72) {
    return {
      valid: false,
      errorMessage: 'Escolha um prazo ilustrativo entre 6 e 72 parcelas.',
      financedAmount: 0,
      downPaymentPercent: 0,
      estimatedInstallmentMin: 0,
      estimatedInstallmentMax: 0,
      targetInstallmentFits: null,
    };
  }

  const financedAmount = vehicleValue - downPayment;
  const downPaymentPercent = Math.round((downPayment / vehicleValue) * 100);

  // Faixa ilustrativa simples baseada no saldo dividido pelo prazo com fator de referência de mercado
  const basePrincipal = financedAmount / installments;
  const minFactor = 1 + (installments / 12) * 0.09;
  const maxFactor = 1 + (installments / 12) * 0.16;

  const estimatedInstallmentMin = Math.round(basePrincipal * minFactor);
  const estimatedInstallmentMax = Math.round(basePrincipal * maxFactor);

  let targetInstallmentFits: boolean | null = null;
  if (typeof input.desiredInstallment === 'number' && input.desiredInstallment > 0) {
    targetInstallmentFits = input.desiredInstallment >= estimatedInstallmentMin;
  }

  return {
    valid: true,
    financedAmount,
    downPaymentPercent,
    estimatedInstallmentMin,
    estimatedInstallmentMax,
    targetInstallmentFits,
  };
}
