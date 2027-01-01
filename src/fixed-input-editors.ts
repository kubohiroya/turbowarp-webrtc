import { createFixedInputOwnerEditors } from '@kubohiroya/turbowarp-extension-data-editor';
import schemas from '../schemas/block-editor-fixed-inputs.schema.json' with { type: 'json' };

const editors = createFixedInputOwnerEditors({
  extensionId: 'kubohiroyawebrtc',
  repository: 'turbowarp-webrtc',
  schemas,
  projectChoice(opcode, _argument, value) {
    const mode = value.trim().toLowerCase();
    return opcode === 'setIceMode' && (mode === 'lan' || mode === 'stun') ? mode : value;
  },
});

export const fixedInputEditorOptions = editors.options;
export const registerFixedInputEditors = editors.register;
