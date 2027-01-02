import {arrangePalette} from '@kubohiroya/turbowarp-runtime-adapter/palette';
import {describe, expect, it, vi} from 'vitest';
import definitions from '../src/block-definitions.json';
import {PALETTE} from '../src/palette.js';

const all = definitions.blocks.map(({opcode}) => opcode).sort();
const host = (
  language = 'en',
  types: Record<string, string> = {LABEL: 'label', BUTTON: 'button'}
) => ({
  BlockType: types,
  translate: Object.assign((text: string) => text, {language})
});
const blocks = (showsMore: boolean, scratch = host()) =>
  arrangePalette(
    scratch,
    PALETTE,
    all.map((opcode) => ({opcode})),
    showsMore
  );
const shown = (list: ReturnType<typeof blocks>) =>
  list.filter((block) => 'opcode' in block && !block.hideFromPalette).map(({opcode}) => opcode);

describe('palette', () => {
  it('puts every block in exactly one section', () => {
    expect(PALETTE.flatMap(({opcodes}) => opcodes).sort()).toEqual(all);
  });

  it('shows the common blocks first and still declares the others for saved projects', () => {
    const list = blocks(false);
    expect(shown(list)).toEqual(PALETTE.filter(({more}) => !more).flatMap(({opcodes}) => opcodes));
    expect(list.flatMap((block) => ('opcode' in block ? [block.opcode] : [])).sort()).toEqual(all);
    expect(list.filter(({blockType}) => blockType === 'label')).toHaveLength(2);
  });

  it('shows all of them under headings after the button is pressed', () => {
    const list = blocks(true);
    expect([...shown(list)].sort()).toEqual(all);
    expect(list.filter(({blockType}) => blockType === 'label')).toHaveLength(PALETTE.length);
  });

  it('shows everything on a host without buttons', () => {
    expect([...shown(blocks(false, host('en', {})))].sort()).toEqual(all);
  });

  it('follows the language of the editor', () => {
    expect(blocks(false, host('ja'))[0]).toEqual({blockType: 'label', text: 'つなぐ'});
    expect(blocks(false)[0]).toEqual({blockType: 'label', text: 'Connect'});
  });

  it('refreshes its own palette when the button is pressed', async () => {
    const refreshBlocks = vi.fn(() => Promise.resolve());
    vi.stubGlobal('Scratch', {
      ...host(),
      ArgumentType: {},
      Cast: {toString: String, toNumber: Number, toBoolean: Boolean},
      vm: {extensionManager: {refreshBlocks}}
    });
    const {WebRtcManualPairingExtension} = await import('../src/extension.js');
    const extension = new WebRtcManualPairingExtension();
    const count = () => shown(extension.getInfo().blocks as ReturnType<typeof blocks>).length;
    expect(count()).toBe(15);
    extension.toggleMoreBlocks();
    expect(refreshBlocks).toHaveBeenCalledWith('kubohiroyawebrtc');
    expect(count()).toBe(all.length);
    vi.unstubAllGlobals();
  });
});
