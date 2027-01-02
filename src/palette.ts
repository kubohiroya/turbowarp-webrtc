import type {PaletteSection} from '@kubohiroya/turbowarp-runtime-adapter/palette';

/** What the palette shows, in order. */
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
