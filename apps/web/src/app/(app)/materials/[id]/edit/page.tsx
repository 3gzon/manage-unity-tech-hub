export const runtime = 'edge';

import { MaterialEditorContent } from '@/components/materials/material-editor-content';

export default function EditMaterialPage() {
  return <MaterialEditorContent mode="edit" />;
}
