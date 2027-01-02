import definitions from './block-definitions.json';

/** What the palette shows, in order. */
export interface PaletteSection {
  label: string;
  labelJa: string;
  opcodes: readonly string[];
  /** Shown after the button for more blocks is pressed. */
  more?: boolean;
}

export const PALETTE: readonly PaletteSection[] = [
  {
    label: 'Connect',
    labelJa: 'つなぐ',
    opcodes: [
      'setIceMode',
      'createOffer',
      'getOffer',
      'acceptOffer',
      'getAnswer',
      'acceptAnswer',
      'connectionState',
      'connectedPeers',
      'closePeer'
    ]
  },
  {
    label: 'Messages',
    labelJa: 'メッセージを送る・受け取る',
    opcodes: [
      'broadcastNetworkMessage',
      'whenReceiveNetworkMessage',
      'networkMessagePayload',
      'networkMessageSender',
      'networkMessagePeer',
      'networkMessageChannel'
    ]
  },
  {
    label: 'Messages kept until read',
    labelJa: '届いたメッセージをためて読む',
    more: true,
    opcodes: [
      'sendEvent',
      'hasMessages',
      'messageCount',
      'nextMessage',
      'lastMessage',
      'clearMessages'
    ]
  },
  {
    label: 'Only the latest value',
    labelJa: '最新の値だけを送る',
    more: true,
    opcodes: [
      'setLatestDataEnabled',
      'configureLatestDataChannel',
      'sendLatestData',
      'latestDataBufferedAmount',
      'latestDataSentCount',
      'latestDataDroppedCount',
      'latestDataChannelState',
      'latestDataDropPolicy'
    ]
  },
  {
    label: 'Match clocks',
    labelJa: '時計を合わせる',
    more: true,
    opcodes: [
      'syncClock',
      'clockOffset',
      'clockRoundTrip',
      'clockUncertainty',
      'peerTime',
      'localTime'
    ]
  },
  {
    label: 'Camera delay',
    labelJa: '映像の遅れを測る',
    more: true,
    opcodes: [
      'frameLatency',
      'recordFrameSyncSample',
      'clearFrameSyncSamples',
      'frameSyncSampleCount',
      'frameSyncSummary',
      'sendFrameSyncReport',
      'frameSyncReport',
      'frameSyncCameras',
      'frameSyncLatencyOfCamera',
      'frameSyncOffsetOfCamera',
      'clearFrameSyncReport'
    ]
  },
  {
    label: 'For other extensions',
    labelJa: 'ほかの拡張との組み合わせ',
    more: true,
    opcodes: ['runtimeCapabilityVersion', 'requireRuntimeCapabilityVersion']
  }
];

type Block = Record<string, unknown>;

interface PaletteHost {
  BlockType: Record<string, string>;
  translate: {(text: string): string; readonly language?: string};
}

/**
 * The blocks under headings, with the less common ones behind a button. A block that is not shown is still
 * declared, as a hidden one, because the VM learns the blocks of saved projects from this list.
 */
export function paletteBlocks(
  scratch: PaletteHost,
  showsMore: boolean,
  make: (opcode: string) => Block
): Block[] {
  const {LABEL, BUTTON} = scratch.BlockType;
  const japanese = /^ja(?:-|$)/iu.test(scratch.translate.language ?? '');
  const text = (en: string, ja: string): string => (japanese ? ja : scratch.translate(en));
  const list = (more: boolean): Block[] =>
    PALETTE.filter((section) => Boolean(section.more) === more).flatMap((section) => [
      ...(LABEL ? [{blockType: LABEL, text: text(section.label, section.labelJa)}] : []),
      ...section.opcodes.map(make)
    ]);
  // A host without buttons could never open the rest, so it shows everything.
  if (!BUTTON) return [...list(false), ...list(true)];
  const button = {
    blockType: BUTTON,
    func: 'toggleMoreBlocks',
    text: showsMore
      ? text('Hide more blocks', '詳しいブロックを隠す')
      : text('Show more blocks', '詳しいブロックを表示')
  };
  if (showsMore) return [...list(false), button, ...list(true)];
  const hidden = PALETTE.filter(({more}) => more).flatMap(({opcodes}) => opcodes);
  return [
    ...list(false),
    button,
    ...definitions.blocks
      .filter(({opcode}) => hidden.includes(opcode))
      .map(({opcode}) => ({...make(opcode), hideFromPalette: true}))
  ];
}
