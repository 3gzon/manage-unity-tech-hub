export const runtime = 'edge';

import { MaterialEditorContent } from '@/components/materials/material-editor-content';

export default function NewMaterialPage() {
  return <MaterialEditorContent mode="create" />;
}
