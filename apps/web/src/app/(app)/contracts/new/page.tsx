export const runtime = 'edge';

import { ContractFormContent } from '@/components/contracts/contract-form-content';

export default function NewContractPage() {
  return <ContractFormContent mode="create" />;
}
